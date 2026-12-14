"""Shared configuration for backend.py and the tools package."""
import os
from pathlib import Path
from urllib.parse import parse_qsl, urlsplit, urlunsplit

import certifi
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

# Respect custom CA bundles already configured by the deployment.
os.environ.setdefault("SSL_CERT_FILE", certifi.where())
os.environ.setdefault("REQUESTS_CA_BUNDLE", certifi.where())


def get_required_env(key: str) -> str:
    value = os.getenv(key, "").strip()
    if not value:
        raise ValueError(f"{key} is missing in environment variables")
    return value


def get_database_url() -> str:
    url = get_required_env("DATABASE_URL")
    parts = urlsplit(url)
    if parts.scheme not in {"postgresql", "postgres"}:
        raise ValueError("DATABASE_URL must be a PostgreSQL URL")
    if any(k == "sslmode" for k, _ in parse_qsl(parts.query, keep_blank_values=True)):
        return url
    query = parts.query + ("&" if parts.query else "") + "sslmode=require"
    return urlunsplit(parts._replace(query=query))


DATABASE_URL = get_database_url()
DEFAULT_ORIGIN = os.getenv("DEFAULT_ORIGIN", "").strip() or "SRI LANKA"
AVIATIONSTACK_API_KEY = get_required_env("AVIATIONSTACK_API_KEY")
AVIATIONSTACK_BASE_URL = "https://api.aviationstack.com/v1/flights"
TAVILY_API_KEY = get_required_env("TAVILY_API_KEY")
GROQ_API_KEY = get_required_env("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "").strip() or "openai/gpt-oss-120b"
if "prompt-guard" in GROQ_MODEL.lower():
    raise ValueError("Use a text generation model for GROQ_MODEL.")

# Preserve the optional model setting for a separate guard node.
GUARD_MODEL = os.getenv("GUARD_MODEL", "meta-llama/llama-prompt-guard-2-22m")

# LangSmith Tracing Configuration

TRAVEL_TRACING = os.getenv(
    "TRAVEL_TRACING", "false"
).strip().lower() == "true"

LANGSMITH_TRACING = os.getenv(
    "LANGSMITH_TRACING", "false"
).strip().lower() == "true"

LANGSMITH_ENDPOINT = os.getenv("LANGSMITH_ENDPOINT")
LANGSMITH_AGENT_ID = os.getenv("LANGSMITH_AGENT_ID")
LANGSMITH_AGENT_ENVIRONMENT = os.getenv("LANGSMITH_AGENT_ENVIRONMENT")
LANGSMITH_API_KEY = os.getenv("LANGSMITH_API_KEY")

if TRAVEL_TRACING or LANGSMITH_TRACING:
    LANGSMITH_API_KEY = get_required_env("LANGSMITH_API_KEY")
    LANGSMITH_AGENT_ID = get_required_env("LANGSMITH_AGENT_ID")
    LANGSMITH_AGENT_ENVIRONMENT = get_required_env(
        "LANGSMITH_AGENT_ENVIRONMENT"
    )

    os.environ["LANGSMITH_TRACING"] = "true"