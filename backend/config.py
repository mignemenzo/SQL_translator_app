import os
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:3000")
PORT = int(os.getenv("PORT", 5000))
FLASK_DEBUG = os.getenv("FLASK_DEBUG", "0") == "1"

SUPPORTED_DB_TYPES = ["postgresql", "mysql", "sqlite", "mssql"]

CLAUDE_MODEL = "claude-sonnet-4-6"
MAX_TOKENS = 1024
