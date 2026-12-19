from dotenv import load_dotenv

# Load environment variables before importing application modules
load_dotenv()

from fastapi import FastAPI

from app.api.routes import router
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(
    title="Transaction SQL Agent API",
    description="Natural Language to SQL Server using Groq and LangGraph",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8443",
        "http://127.0.0.1:8443",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

