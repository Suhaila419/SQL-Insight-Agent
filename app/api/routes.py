
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from fastapi.encoders import jsonable_encoder

from app.graph.workflow import transaction_pipeline
from app.database.connection import get_database_schema
import logging

router = APIRouter()

logger = logging.getLogger(__name__)
class QuestionRequest(BaseModel):

    question: str = Field(
        ...,
        min_length=3,
        description="Ask a question about transaction data"
    )


@router.get("/")
def home():

    return {
        "message": "Transaction SQL Agent API is running",
        "status": "healthy"
    }


@router.get("/schema")
def get_schema():
   
    try:
        schema = get_database_schema()

        return {
            "schema": schema
        }

    except Exception:
        logger.exception("Pipeline execution failed")

        raise HTTPException(
            status_code=500,
            detail="Pipeline execution failed."
        )


@router.post("/ask")
def ask_question(request: QuestionRequest):
    initial_state = {
        "question": request.question,
        "schema": "",
        "sql_query": "",
        "error": "",
        "attempts": 0,
        "columns": [],
        "rows": [],
        "final_answer": "",
        "status": "running",
        "chunk_summaries": [],
        "row_count": 0
    }

    try:

        result = transaction_pipeline.invoke(initial_state)

        response = {
            "status": result["status"],
            "question": request.question,
            "sql_query": result["sql_query"],
            "attempts": result["attempts"],
            "columns": result["columns"],
            "rows": result["rows"],
            "row_count": result.get("row_count", 0),
            "final_answer": result["final_answer"]
        }

        return jsonable_encoder(response)

    except Exception:
        logger.exception("Error while executing transaction pipeline")
        raise HTTPException(
            status_code=500,
            detail="Pipeline execution failed."
        )
