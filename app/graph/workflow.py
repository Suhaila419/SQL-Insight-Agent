from langgraph.graph import StateGraph, START, END

from app.schemas.state import TransactionRAGState

from app.graph.nodes import (
    schema_lookup_node,
    decompose_question_node,
    generate_sql_node,
    validate_and_execute_node,
    execute_decomposed_queries_node,
    summarize_answer_node,
    fail_node
)

from app.graph.routing import (
    route_after_decomposition,
    route_after_execution
)


def build_transaction_pipeline():

    builder = StateGraph(TransactionRAGState)

    # Register nodes
    builder.add_node(
        "schema_lookup",
        schema_lookup_node
    )

    builder.add_node(
        "decompose_question",
        decompose_question_node
    )

    builder.add_node(
        "generate_sql",
        generate_sql_node
    )

    builder.add_node(
        "validate_and_execute",
        validate_and_execute_node
    )

    builder.add_node(
        "execute_decomposed_queries",
        execute_decomposed_queries_node
    )

    builder.add_node(
        "summarize_answer",
        summarize_answer_node
    )

    builder.add_node(
        "fail",
        fail_node
    )

    # Main flow
    builder.add_edge(START, "schema_lookup")

    builder.add_edge(
        "schema_lookup",
        "decompose_question"
    )

    # Choose execution path
    builder.add_conditional_edges(
        "decompose_question",
        route_after_decomposition,
        {
            "single": "generate_sql",
            "multiple": "execute_decomposed_queries"
        }
    )

    # Single-query execution
    builder.add_edge(
        "generate_sql",
        "validate_and_execute"
    )

    builder.add_conditional_edges(
        "validate_and_execute",
        route_after_execution,
        {
            "summarize": "summarize_answer",
            "retry": "generate_sql",
            "fail": "fail"
        }
    )

    # Multi-query execution
    builder.add_edge(
        "execute_decomposed_queries",
        "summarize_answer"
    )

    # End nodes
    builder.add_edge(
        "summarize_answer",
        END
    )

    builder.add_edge(
        "fail",
        END
    )

    return builder.compile()


# Build graph once
transaction_pipeline = build_transaction_pipeline()