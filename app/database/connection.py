
import pyodbc
from app.core.config import CONNECTION_STRING

def get_db_connection():
    """Create a connection to SQL Server."""
    return pyodbc.connect(CONNECTION_STRING)


def get_database_schema() -> str:
    """Retrieve the schema of the required database tables."""

    conn = get_db_connection()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = 'dbo'
              AND TABLE_NAME IN (
                  'transactions_data',
                  'cards_data',
                  'users_data'
              )
            ORDER BY TABLE_NAME, ORDINAL_POSITION
        """)

        rows = cursor.fetchall()

    finally:
        conn.close()

    tables = {}

    for table_name, col_name, data_type in rows:
        tables.setdefault(table_name, []).append(
            f"{col_name} ({data_type})"
        )

    schema_lines = []

    for table_name, columns in tables.items():
        schema_lines.append(
            f"Table dbo.{table_name}: " + ", ".join(columns)
        )

    schema_lines.append(
        "Relationships: transactions_data.client_id -> users_data.id, "
        "transactions_data.card_id -> cards_data.id, "
        "cards_data.client_id -> users_data.id."
    )

    return "\n".join(schema_lines)
