
from app.services.local_llm import local_llm


def summarize_batch(question, columns, rows, batch_number):
    """Map: summarize one batch of SQL rows."""

    prompt = f"""
You are a data analysis assistant.

Analyze this batch of SQL query results.

User question:
{question}

Columns:
{columns}

Batch number:
{batch_number}

Rows:
{rows}

Instructions:
- Summarize the information relevant to the user's question.
- Preserve exact numerical values.
- Mention important patterns and observations.
- Do not invent information.
- Do not assume this batch represents the entire dataset.
- Return a concise summary.
"""

    response = local_llm.invoke(prompt)

    return response.content.strip()



def reduce_summaries(question, summaries):
    """Hierarchical reduction to avoid oversized prompts."""

    current_summaries = summaries

    # Reduce summaries in groups until only a few remain
    while len(current_summaries) > 5:
        next_level = []

        for i in range(0, len(current_summaries), 5):
            group = current_summaries[i:i + 5]

            prompt = f"""
You are analyzing partial summaries of SQL results.

Question:
{question}

Partial summaries:
{group}

Combine these findings into one concise summary.
Preserve important numerical values.
Do not invent totals or statistics.
"""

            response = local_llm.invoke(prompt)
            next_level.append(response.content.strip())

        current_summaries = next_level

    # Final reduction
    final_prompt = f"""
Answer this question using all the following summaries:

Question:
{question}

Summaries:
{current_summaries}

Give a clear, concise answer.
Do not invent information or unsupported numerical values.
"""

    return local_llm.invoke(final_prompt).content.strip()
