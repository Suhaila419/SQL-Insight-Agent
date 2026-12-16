
from typing import TypedDict, List, Any


class TransactionRAGState(TypedDict):
    question: str
    schema: str
    sql_query: str
    error: str
    attempts: int
    columns: List[str]
    rows: List[Any]
    final_answer: str
    status: str
    chunk_summaries: list[str]
    row_count: int
