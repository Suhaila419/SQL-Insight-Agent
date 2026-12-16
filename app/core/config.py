import os
from dotenv import load_dotenv

load_dotenv()

# Groq configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv(
    "GROQ_MODEL",
    "openai/gpt-oss-120b"
)

# SQL Server configuration
CONNECTION_STRING = os.getenv("CONNECTION_STRING")

# Pipeline configuration
MAX_RETRIES = int(os.getenv("MAX_RETRIES", "3"))

# نتأكد إن المتغيرات الأساسية موجودة
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing from .env")

if not CONNECTION_STRING:
    raise ValueError("CONNECTION_STRING is missing from .env")
