
from langgraph.graph import StateGraph, START, END

from app.schemas.state import TransactionRAGState

from app.graph.nodes import (
    schema_lookup_node,
    generate_sql_node,
    validate_and_execute_node,
    summarize_answer_node,
    fail_node
)

from app.graph.routing import route_after_execution


def build_transaction_pipeline():

    builder = StateGraph(TransactionRAGState)

    # Register all nodes
    builder.add_node("schema_lookup", schema_lookup_node)
    builder.add_node("generate_sql", generate_sql_node)
    builder.add_node("validate_and_execute", validate_and_execute_node)
    builder.add_node("summarize_answer", summarize_answer_node)
    builder.add_node("fail", fail_node)

    # Define the workflow
    builder.add_edge(START, "schema_lookup")

    builder.add_edge(
        "schema_lookup",
        "generate_sql"
    )

    builder.add_edge(
        "generate_sql",
        "validate_and_execute"
    )

    # Conditional routing
    builder.add_conditional_edges(
        "validate_and_execute",
        route_after_execution,
        {
            "summarize": "summarize_answer",
            "retry": "generate_sql",
            "fail": "fail"
        }
    )

    builder.add_edge("summarize_answer", END)
    builder.add_edge("fail", END)

    return builder.compile()


# Build the graph once
transaction_pipeline = build_transaction_pipeline()
