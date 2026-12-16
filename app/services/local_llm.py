
from langchain_ollama import ChatOllama
local_llm = ChatOllama(
    model="gemma3:4b",
    temperature=0
)
