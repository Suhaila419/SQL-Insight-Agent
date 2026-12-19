import logging

from langchain_core.messages import HumanMessage

from decimal import Decimal
from datetime import date, datetime, time
from typing import Any

from app.schemas.state import TransactionRAGState
from app.database.connection import (
    get_database_schema,
    get_db_connection
)
from app.services.llm import llm
from app.services.decomposition import decompose_sql_question
from app.core.config import MAX_RETRIES
from app.services.visualization import build_visualization

logger = logging.getLogger(__name__)


# --------------------------------------------------
# 1. Schema Lookup
# --------------------------------------------------

def schema_lookup_node(state: TransactionRAGState) -> dict:
    """Retrieve the database schema."""

    schema = get_database_schema()

    return {
        "schema": schema,
        "attempts": 0,
        "error": "",
        "rows": [],
        "columns": [],
        "row_count": 0,
        "query_results": [],
        "sub_questions": [],
        "needs_decomposition": False,
        "visualization": {}
    }


# --------------------------------------------------
# 2. Query Decomposition
# --------------------------------------------------

def decompose_question_node(
    state: TransactionRAGState
) -> dict:
    """Split independent analytical tasks when needed."""

    question = state["question"]
    schema = state["schema"]

    try:
        result = decompose_sql_question(
            question=question,
            schema=schema
        )

        return {
            "needs_decomposition": result.needs_decomposition,
            "sub_questions": result.sub_questions
        }

    except Exception:
        logger.exception("Query decomposition failed.")

        # Safe fallback: execute the original question.
        return {
            "needs_decomposition": False,
            "sub_questions": [question]
        }


# --------------------------------------------------
# 3. SQL Generation Helper
# --------------------------------------------------

def generate_sql(
    question: str,
    schema: str,
    previous_sql: str = "",
    previous_error: str = ""
) -> str:
    """Generate or repair a SQL Server query using Groq."""

    repair_block = ""

    if previous_error:
        repair_block = f"""
Previous SQL Query:
{previous_sql}

SQL Server Error:
{previous_error}

Fix the query based on the error message.
"""

    prompt = f"""
You are an expert SQL Server developer.

Generate a valid read-only T-SQL query using only the provided schema.

Database Schema:
{schema}

{repair_block}

User Question:
{question}

Rules:
- Use T-SQL syntax.
- Do not use TOP unless the user explicitly requests a limit.
- Return all matching rows by default.
- Never add an arbitrary row limit such as TOP 1000.
- Use ORDER BY only to sort the results, not to limit them.
- Use only existing tables and columns.
- Generate only one SELECT or WITH statement.
- Do not include markdown fences or explanations.
- Never generate INSERT, UPDATE, DELETE, DROP or DDL statements.
"""

    response = llm.invoke([
        HumanMessage(content=prompt)
    ])

    sql = (
        response.content
        .strip()
        .replace("```sql", "")
        .replace("```", "")
        .strip()
    )

    return sql


def generate_sql_node(state: TransactionRAGState) -> dict:
    """Generate or repair SQL for the original question."""

    attempt = state.get("attempts", 0) + 1

    sql = generate_sql(
        question=state["question"],
        schema=state["schema"],
        previous_sql=state.get("sql_query", ""),
        previous_error=state.get("error", "")
    )

    return {
        "sql_query": sql,
        "attempts": attempt,
        "error": ""
    }


# --------------------------------------------------
# 4. SQL Validation and Execution Helpers
# --------------------------------------------------

def serialize_value(value: Any) -> Any:
    """Convert database values into JSON-safe values."""

    if isinstance(value, Decimal):
        return str(value)

    if isinstance(value, (datetime, date, time)):
        return value.isoformat()

    if isinstance(value, bytes):
        return value.hex()

    return value


def validate_sql(sql: str) -> None:
    """Apply the existing basic read-only SQL checks."""

    sql = sql.strip()
    upper_sql = sql.upper()

    if not upper_sql.startswith(("SELECT", "WITH")):
        raise ValueError(
            "Only SELECT or WITH queries are permitted."
        )

    forbidden = (
        "INSERT ", "UPDATE ", "DELETE ", "DROP ",
        "ALTER ", "TRUNCATE ", "EXEC ", "MERGE "
    )

    if any(word in upper_sql for word in forbidden):
        raise ValueError(
            "Write or DDL statements are not permitted."
        )


def execute_sql_query(sql: str) -> dict:
    """Validate and execute one SQL query, retaining its rows."""

    validate_sql(sql)

    conn = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(sql)

        if not cursor.description:
            raise ValueError(
                "The SQL query did not return tabular results."
            )

        columns = [
            description[0]
            for description in cursor.description
        ]

        rows = []
        row_count = 0
        batch_size = 500

        while True:
            batch = cursor.fetchmany(batch_size)

            if not batch:
                break

            for row in batch:
                record = {
                    column: serialize_value(value)
                    for column, value in zip(columns, row)
                }

                rows.append(record)

            row_count += len(batch)

            logger.info(
                "Fetched %s rows so far.",
                row_count
            )

        return {
            "columns": columns,
            "rows": rows,
            "row_count": row_count
        }

    finally:
        if conn is not None:
            conn.close()


# --------------------------------------------------
# 5. Single Query Execution
# --------------------------------------------------

def validate_and_execute_node(
    state: TransactionRAGState
) -> dict:
    """Execute the original single-query workflow."""

    try:
        result = execute_sql_query(
            state["sql_query"]
        )

        return {
            **result,
            "chunk_summaries": [],
            "error": ""
        }

    except Exception as e:
        logger.exception("SQL execution failed.")

        return {
            "error": str(e),
            "rows": [],
            "columns": [],
            "row_count": 0
        }


# --------------------------------------------------
# 6. Multiple Independent Query Execution
# --------------------------------------------------

def execute_decomposed_queries_node(
    state: TransactionRAGState
) -> dict:
    """
    Generate and execute each independent sub-question
    separately, with an independent retry counter.
    """

    query_results = []
    total_attempts = 0
    total_rows = 0

    for index, sub_question in enumerate(
        state["sub_questions"],
        start=1
    ):

        logger.info(
            "Executing sub-question %s/%s: %s",
            index,
            len(state["sub_questions"]),
            sub_question
        )

        previous_sql = ""
        last_error = ""
        query_result = None
        attempts_used = 0

        for attempt in range(1, MAX_RETRIES + 1):

            attempts_used = attempt
            total_attempts += 1

            try:
                sql = generate_sql(
                    question=sub_question,
                    schema=state["schema"],
                    previous_sql=previous_sql,
                    previous_error=last_error
                )

                previous_sql = sql

                execution = execute_sql_query(sql)

                query_result = {
                    "sub_question": sub_question,
                    "status": "completed",
                    "sql_query": sql,
                    "attempts": attempts_used,
                    "columns": execution["columns"],
                    "rows": execution["rows"],
                    "row_count": execution["row_count"],
                    "error": ""
                }

                break

            except Exception as e:
                last_error = str(e)

                logger.exception(
                    "Sub-question %s failed on attempt %s.",
                    index,
                    attempt
                )

        if query_result is None:
            query_result = {
                "sub_question": sub_question,
                "status": "failed",
                "sql_query": previous_sql,
                "attempts": attempts_used,
                "columns": [],
                "rows": [],
                "row_count": 0,
                "error": last_error
            }

        total_rows += query_result["row_count"]
        query_results.append(query_result)

    return {
        "query_results": query_results,
        "attempts": total_attempts,
        "sql_query": "",
        "columns": [],
        "rows": [],
        "row_count": total_rows,
        "error": ""
    }


# --------------------------------------------------
# 7. Final Answer
# --------------------------------------------------


def summarize_answer_node(
    state: TransactionRAGState
) -> dict:
    """Create execution summary and visualization metadata."""

    # Multiple independent queries
    if state.get("needs_decomposition", False):

        results = state.get("query_results", [])

        successful = sum(
            1 for result in results
            if result["status"] == "completed"
        )

        failed = len(results) - successful

        # Generate visualization metadata for each result separately.
        for result in results:
            if result["status"] == "completed":
                result["visualization"] = build_visualization(
                    question=result["sub_question"],
                    columns=result["columns"],
                    rows=result["rows"]
                )
            else:
                result["visualization"] = {
                    "enabled": False,
                    "chart_type": "table",
                    "title": "Query Results",
                    "x_axis": None,
                    "y_axis": None,
                    "series": [],
                    "reason": "Query execution failed."
                }

        if failed == 0:
            status = "completed"
            answer = (
                f"All {successful} independent queries "
                "were executed successfully."
            )

        elif successful > 0:
            status = "partial"
            answer = (
                f"{successful} queries completed successfully, "
                f"while {failed} queries failed. "
                "Check query_results for individual results."
            )

        else:
            status = "failed"
            answer = (
                "All independent queries failed. "
                "Check query_results for error details."
            )

        return {
            "query_results": results,
            "visualization": {
                "enabled": False,
                "chart_type": "table",
                "title": "Multiple Query Results",
                "x_axis": None,
                "y_axis": None,
                "series": [],
                "reason": "Each independent query has its own visualization."
            },
            "final_answer": answer,
            "status": status
        }

    # Single query
    row_count = state.get("row_count", 0)

    visualization = build_visualization(
        question=state["question"],
        columns=state.get("columns", []),
        rows=state.get("rows", [])
    )

    if row_count == 0:
        answer = (
            "The query executed successfully, "
            "but no matching records were found."
        )
    else:
        answer = (
            f"The query executed successfully and returned "
            f"{row_count} rows. "
            "See the rows field for the exact results."
        )

    return {
        "visualization": visualization,
        "final_answer": answer,
        "status": "completed"
    }


# --------------------------------------------------
# 8. Failure
# --------------------------------------------------

def fail_node(state: TransactionRAGState) -> dict:
    """Handle failure after exhausting all retry attempts."""

    return {
        "final_answer": (
            f"Unable to complete the request after "
            f"{state['attempts']} attempts.\n"
            f"Last executed SQL query: {state['sql_query']}\n"
            f"Last error: {state['error']}"
        ),
        "status": "failed"
    }