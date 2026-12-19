# SQL Insight Agent

An AI-powered SQL analysis agent that converts natural language questions into SQL queries, executes them against a SQL Server database, and generates clear business insights from the results.

Built with **FastAPI, LangGraph, Groq, and Microsoft SQL Server**, the system supports complex analytical questions through query decomposition, SQL generation, execution, error handling, and AI-powered result summarization.

## Key Features

- **Natural Language to SQL:** Convert business questions into executable SQL queries.
- **Query Decomposition:** Break complex questions into smaller, independent sub-queries.
- **SQL Generation:** Generate SQL Server-compatible queries based on the database schema.
- **Query Execution:** Execute generated SQL queries against Microsoft SQL Server.
- **Error Handling & Retry Mechanism:** Detect execution errors and retry failed queries.
- **Result Processing:** Fetch and process query results in batches.
- **AI-Powered Summarization:** Combine query results into comprehensive business insights.
- **Observability:** Trace and monitor agent execution using LangSmith.

## Architecture

The application uses a LangGraph workflow to coordinate the different stages of SQL analysis.

```mermaid
flowchart TD
    A[User Question] --> B[Schema Lookup]
    B --> C[Query Decomposition]
    C --> D{Multiple Sub-queries?}

    D -->|No| E[Generate SQL]
    E --> F[Validate & Execute SQL]
    F --> G{Execution Successful?}
    G -->|No| H[Retry / Error Handling]
    H --> E
    G -->|Yes| I[Summarize Results]

    D -->|Yes| J[Execute Independent Sub-queries]
    J --> K[Generate SQL for Each Sub-query]
    K --> L[Validate & Execute]
    L --> M[Collect Query Results]
    M --> I

    I --> N[Final Business Insights]
```

### Workflow Overview

1. **Schema Lookup:** Retrieves the database schema to provide the LLM with relevant table and column information.
2. **Query Decomposition:** Determines whether the user's question contains multiple independent analytical tasks.
3. **SQL Generation:** Generates SQL queries based on the user's question and database schema.
4. **Validation & Execution:** Executes generated SQL queries and handles execution errors.
5. **Retry Mechanism:** Attempts to correct and regenerate failed queries.
6. **Result Aggregation:** Collects the results of independent sub-queries.
7. **Summarization:** Uses the LLM to generate a comprehensive answer based on the retrieved data.

## Technology Stack

| Category | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Agent Orchestration | LangGraph |
| LLM | Groq API – GPT-OSS-120B |
| Database | Microsoft SQL Server |
| Database Connectivity | pyodbc |
| LLM Framework | LangChain |
| Observability | LangSmith |
| API Documentation | Swagger UI |

## Project Structure

```text
SQL Insight Agent/
│
├── app/
│   ├── api/
│   │   └── routes.py
│   │
│   ├── core/
│   │   └── config.py
│   │
│   ├── database/
│   │   └── connection.py
│   │
│   ├── graph/
│   │   ├── nodes.py
│   │   ├── routing.py
│   │   └── workflow.py
│   │
│   ├── schemas/
│   │   └── state.py
│   │
│   ├── services/
│   │   ├── llm.py
│   │   └── decomposition.py
│   │
│   └── main.py
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10+
- Microsoft SQL Server
- Microsoft ODBC Driver 17 for SQL Server (or a compatible configured driver)
- Groq API Key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/SQL-Insight-Agent.git
cd SQL-Insight-Agent
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your_langsmith_api_key
LANGSMITH_PROJECT=sql-insight-agent
```

Configure your SQL Server connection settings according to your local database setup.

**Important:** Never commit your `.env` file or expose API keys in your repository.

### 5. Run the Application

```bash
uvicorn app.main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API availability |
| GET | `/schema` | Retrieve database schema |
| POST | `/ask` | Submit a natural language question |

### Example Request

**POST `/ask`**

```json
{
  "question": "Find the top 5 customers by total spending."
}
```

*The request body should match the Pydantic schema defined by the application.*

## Example Use Cases

### 1. Single Analytical Question

**Question:**
> Find the top 5 customers by total spending.

The agent generates and executes a SQL query and returns the results with a natural language explanation.

### 2. Complex Multi-Query Analysis

**Question:**

> Analyze the transaction database:
> 1. Find the top 5 customers by total spending.
> 2. Calculate the average transaction amount for each transaction type.
> 3. Identify the top 5 merchants by transaction count.
> 4. Calculate the total transaction amount for each month.
> 5. Identify customers who made more than 10 transactions.
>
> Summarize all findings in one business report.

The agent decomposes the request into independent sub-queries, executes them, collects their results, and produces a combined report.

## Monitoring with LangSmith

LangSmith is used to trace and inspect the LangGraph execution workflow.

It helps monitor:

- Individual node execution.
- LLM calls and latency.
- SQL generation and execution stages.
- Query decomposition decisions.
- Retry attempts and errors.
- Overall workflow execution.

## Future Improvements

- Support dependent sub-query execution and execution planning.
- Improve SQL validation and query safety.
- Add automated evaluation using a golden question-and-answer dataset.
- Support more advanced analytical queries.
- Add streaming responses for large result sets.
- Enhance query result visualization.
- Improve performance monitoring and evaluation metrics.

## Disclaimer

This project is intended for controlled database analysis and development environments. Database access should follow least-privilege principles, and generated SQL must be validated before execution.

---

**Built with Python, LangGraph, FastAPI, Groq, and SQL Server.**
