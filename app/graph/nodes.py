
from langchain_core.messages import HumanMessage
import pyodbc

from app.schemas.state import TransactionRAGState
from app.database.connection import get_database_schema, get_db_connection
from app.services.llm import llm
from app.services.local_llm import local_llm
from app.services.summarization import (
    summarize_batch,
    reduce_summaries
)

def schema_lookup_node(state: TransactionRAGState) -> dict:
    """Retrieve the database schema."""

    schema = get_database_schema()

    return {
        "schema": schema,
        "attempts": 0,
        "error": "",
        "rows": [],
        "columns": []
    }


def generate_sql_node(state: TransactionRAGState) -> dict:
    """Generate or repair a SQL Server query using Groq."""

    attempt = state.get("attempts", 0) + 1

    repair_block = ""

    if state.get("error"):
        repair_block = f"""
Previous SQL Query:
{state['sql_query']}

SQL Server Error:
{state['error']}

Fix the query based on the error message.
"""


    prompt = f"""
You are an expert SQL Server developer.

Generate a valid read-only T-SQL query using only the provided schema.

Database Schema:
{state['schema']}

{repair_block}

User Question:
{state['question']}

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

    return {
        "sql_query": sql,
        "attempts": attempt,
        "error": ""
    }



def validate_and_execute_node(
    state: TransactionRAGState
) -> dict:
    """Validate SQL, execute it, and stream results into Map summaries."""

    sql = state["sql_query"].strip()
    upper_sql = sql.upper()

    if not upper_sql.startswith(("SELECT", "WITH")):
        return {
            "error": "Only SELECT or WITH queries are permitted.",
            "rows": [],
            "columns": [],
            "chunk_summaries": [],
            "row_count": 0
        }

    forbidden = (
        "INSERT ", "UPDATE ", "DELETE ", "DROP ",
        "ALTER ", "TRUNCATE ", "EXEC ", "MERGE "
    )

    if any(word in upper_sql for word in forbidden):
        return {
            "error": "Write or DDL statements are not permitted.",
            "rows": [],
            "columns": [],
            "chunk_summaries": [],
            "row_count": 0
        }

    conn = get_db_connection()

    try:
        cursor = conn.cursor()
        cursor.execute(sql)

        columns = [
            description[0]
            for description in cursor.description
        ] if cursor.description else []

        if not columns:
            return {
                "error": "The SQL query did not return tabular results.",
                "rows": [],
                "columns": [],
                "chunk_summaries": [],
                "row_count": 0
            }

        batch_size = 100
        batch_number = 0
        row_count = 0
        chunk_summaries = []

        while True:
            batch = cursor.fetchmany(batch_size)

            if not batch:
                break

            batch_number += 1
            row_count += len(batch)

            batch_rows = [
                tuple(row)
                for row in batch
            ]

            summary = summarize_batch(
                question=state["question"],
                columns=columns,
                rows=batch_rows,
                batch_number=batch_number
            )

            chunk_summaries.append(summary)

            print(
                f"Processed batch {batch_number} "
                f"| Rows processed: {row_count}"
            )

        return {
            "columns": columns,
            "rows": [],
            "chunk_summaries": chunk_summaries,
            "row_count": row_count,
            "error": ""
        }

    except Exception as e:
        return {
            "error": str(e),
            "rows": [],
            "columns": [],
            "chunk_summaries": [],
            "row_count": 0
        }

    finally:
        conn.close()





def summarize_answer_node(
    state: TransactionRAGState
) -> dict:
    """Reduce all batch summaries into a final answer."""

    summaries = state.get("chunk_summaries", [])

    if not summaries:
        answer = "No matching records were found."

    else:
        answer = reduce_summaries(
            question=state["question"],
            summaries=summaries
        )

    return {
        "final_answer": answer,
        "status": "completed"
    }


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
