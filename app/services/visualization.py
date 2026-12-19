
import re
from decimal import Decimal, InvalidOperation
from datetime import date, datetime


MAX_CHART_ROWS = 50
MAX_PIE_CATEGORIES = 8


def is_identifier_column(column: str) -> bool:
    """Identify ID columns that should be treated as categories."""
    name = column.lower().strip()
    return (
        name == "id"
        or name.endswith("_id")
        or name.endswith("id")
    )


def is_date_column(column: str, rows: list) -> bool:
    """Detect date/time columns using their names and values."""
    name = column.lower()

    date_keywords = (
        "date", "time", "month", "year",
        "day", "timestamp"
    )

    if any(keyword in name for keyword in date_keywords):
        return True

    for row in rows[:5]:
        value = row.get(column)

        if isinstance(value, (date, datetime)):
            return True

        if isinstance(value, str):
            try:
                datetime.fromisoformat(value.replace("Z", "+00:00"))
                return True
            except ValueError:
                pass

    return False


def is_numeric_value(value) -> bool:
    """Check whether a value can be interpreted as a number."""
    if value is None or isinstance(value, bool):
        return False

    try:
        Decimal(str(value).replace(",", "").strip())
        return True
    except (InvalidOperation, ValueError, TypeError):
        return False


def is_numeric_column(column: str, rows: list) -> bool:
    """Check whether a column contains numeric values."""
    values = [
        row.get(column)
        for row in rows
        if row.get(column) is not None
    ]

    if not values:
        return False

    return all(is_numeric_value(value) for value in values)


def build_visualization(
    question: str,
    columns: list[str],
    rows: list[dict]
) -> dict:
    """
    Generate visualization metadata from SQL results.

    The frontend is responsible for rendering the chart.
    """

    disabled = {
        "enabled": False,
        "chart_type": "table",
        "title": "Query Results",
        "x_axis": None,
        "y_axis": None,
        "series": [],
        "reason": "The result is better displayed as a table."
    }

    if not rows or not columns:
        return {
            **disabled,
            "reason": "No data available for visualization."
        }

    # Detect date and numeric columns.
    date_columns = [
        col for col in columns
        if is_date_column(col, rows)
    ]

    numeric_columns = [
        col for col in columns
        if not is_identifier_column(col)
        and col not in date_columns
        and is_numeric_column(col, rows)
    ]

    # Identifier columns are categorical even if their values are numeric.
    category_columns = [
        col for col in columns
        if col not in numeric_columns
        and col not in date_columns
    ]

    question_lower = question.lower()

    # A single row with a numeric value is better displayed as a KPI.
    if len(rows) == 1 and numeric_columns:
        return {
            "enabled": True,
            "chart_type": "kpi",
            "title": "Key Result",
            "x_axis": None,
            "y_axis": numeric_columns[0],
            "series": numeric_columns,
            "reason": "A single numeric result is best displayed as a KPI."
        }

    # Prefer a date axis for time-based analysis.
    if date_columns and numeric_columns:
        x_axis = date_columns[0]

        return {
            "enabled": True,
            "chart_type": "line",
            "title": "Trend Analysis",
            "x_axis": x_axis,
            "y_axis": numeric_columns[0],
            "series": numeric_columns,
            "reason": "The result contains a date/time dimension and numeric measures."
        }

    if not category_columns or not numeric_columns:
        return disabled

    x_axis = category_columns[0]

    # Pie charts are suitable for small positive distributions.
    distribution_keywords = (
        "percentage", "percent", "contribution",
        "share", "distribution", "proportion"
    )

    wants_distribution = any(
        keyword in question_lower
        for keyword in distribution_keywords
    )

    if (
        wants_distribution
        and len(rows) <= MAX_PIE_CATEGORIES
        and all(
            is_numeric_value(row.get(numeric_columns[0]))
            and Decimal(str(row[numeric_columns[0]])) >= 0
            for row in rows
        )
    ):
        return {
            "enabled": True,
            "chart_type": "pie",
            "title": "Distribution Analysis",
            "x_axis": x_axis,
            "y_axis": numeric_columns[0],
            "series": [numeric_columns[0]],
            "reason": "The question asks for a distribution or percentage breakdown."
        }

    return {
        "enabled": True,
        "chart_type": "bar",
        "title": "Comparison Analysis",
        "x_axis": x_axis,
        "y_axis": numeric_columns[0],
        "series": numeric_columns,
        "reason": "Categorical data with numeric measures is suitable for comparison."
    }
