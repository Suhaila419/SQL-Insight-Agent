
from app.services.decomposition import decompose_sql_question
from app.database.connection import get_database_schema


schema = get_database_schema()

questions = [
    "Show total spending by each customer.",

    "Show the top 5 customers by total spending "
    "and find the city with the highest transaction count.",

    "Show the number of transactions and total transaction "
    "amount for each month."
]

for question in questions:
    result = decompose_sql_question(
        question=question,
        schema=schema
    )

    print("\nOriginal Question:", question)
    print("Needs Decomposition:", result.needs_decomposition)

    for index, sub_question in enumerate(
        result.sub_questions,
        start=1
    ):
        print(f"{index}. {sub_question}")
