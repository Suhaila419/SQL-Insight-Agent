
from typing import TypedDict, List, Any, Dict


class TransactionRAGState(TypedDict):
    question: str
    schema: str
    sql_query: str
    error: str
    attempts: int
    columns: List[str]
    rows: List[Dict[str, Any]]
    final_answer: str
    status: str

    # Result processing
    row_count: int
    chunk_summaries: List[str]

    # Query decomposition
    needs_decomposition: bool
    sub_questions: List[str]
    query_results: List[Dict[str, Any]]
    
    # Automatic visualization
    visualization: Dict[str, Any]
    