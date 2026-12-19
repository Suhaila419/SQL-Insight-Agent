from app.core.config import MAX_RETRIES
from app.schemas.state import TransactionRAGState


def route_after_decomposition(
    state: TransactionRAGState
) -> str:
    """Choose single-query or multi-query execution."""

    if state.get("needs_decomposition", False):
        return "multiple"

    return "single"


def route_after_execution(
    state: TransactionRAGState
) -> str:
    """Decide the next step based on SQL execution result."""

    if not state.get("error"):
        return "summarize"

    if state.get("attempts", 0) < MAX_RETRIES:
        return "retry"

    return "fail"