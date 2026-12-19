
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate

from app.services.llm import llm


class DecompositionOutput(BaseModel):
    needs_decomposition: bool = Field(
        description="Whether the question contains independent analytical tasks."
    )

    sub_questions: list[str] = Field(
        description=(
            "Independent analytical questions. "
            "If decomposition is not needed, return the original question "
            "as the only item."
        )
    )


decomposition_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
You are a SQL analytics query decomposition assistant.

Your task is to analyze natural-language questions that will
eventually be converted into SQL Server queries.

Determine whether the user's question contains multiple
independent analytical tasks.

IMPORTANT RULES:

1. Preserve the original meaning and all requested conditions.
2. Do not add columns, filters, metrics, groupings, or assumptions.
3. Do not generate SQL. Generate questions only.
4. Do not split a question just because it contains "and".
5. Keep related operations together when one SQL query can
   answer them naturally.
6. Split only when the question contains distinct analytical
   tasks that can be answered independently.
7. Preserve shared filters, date ranges, and conditions
   in every relevant sub-question.
8. Preserve requested grouping, sorting, and limits.
9. Do not turn one task into multiple redundant questions.
10. If the question is simple or can be answered by one SQL
    query, set needs_decomposition to false and return the
    original question as the only sub-question.
11. If decomposition is needed, each sub-question must be
    independently understandable and executable against
    the database schema.

Examples:

Question:
"Show total spending by each customer."

Output:
needs_decomposition = false
sub_questions = [
    "Show total spending by each customer."
]

Question:
"Show the top 5 customers by total spending and
find the city with the highest transaction count."

Output:
needs_decomposition = true
sub_questions = [
    "Show the top 5 customers by total spending.",
    "Find the city with the highest transaction count."
]

Question:
"Show the number of transactions and total transaction
amount for each month."

Output:
needs_decomposition = false
sub_questions = [
    "Show the number of transactions and total transaction
     amount for each month."
]
"""
    ),
    (
        "human",
        """
Database Schema:
{schema}

User Question:
{question}
"""
    )
])


decomposition_llm = llm.with_structured_output(
    DecompositionOutput
)

decomposition_chain = (
    decomposition_prompt | decomposition_llm
)


def decompose_sql_question(
    question: str,
    schema: str
) -> DecompositionOutput:

    result = decomposition_chain.invoke({
        "question": question,
        "schema": schema
    })

    if not result.needs_decomposition:
        return DecompositionOutput(
            needs_decomposition=False,
            sub_questions=[question]
        )

    cleaned_questions = []
    seen = set()

    for sub_question in result.sub_questions:
        cleaned = sub_question.strip()

        if not cleaned:
            continue

        normalized = cleaned.casefold()

        if normalized not in seen:
            seen.add(normalized)
            cleaned_questions.append(cleaned)

    if len(cleaned_questions) < 2:
        return DecompositionOutput(
            needs_decomposition=False,
            sub_questions=[question]
        )

    return DecompositionOutput(
        needs_decomposition=True,
        sub_questions=cleaned_questions
    )