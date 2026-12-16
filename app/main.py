
from fastapi import FastAPI

from app.api.routes import router


app = FastAPI(
    title="Transaction SQL Agent API",
    description="Natural Language to SQL Server using Groq and LangGraph",
    version="1.0.0"
)

app.include_router(router)
