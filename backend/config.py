"""Configuration settings for the Saadya Solution API."""

import os
from pathlib import Path

from dotenv import load_dotenv

# Load environment variables from .env file in the backend directory
BACKEND_DIR = Path(__file__).parent
ENV_FILE = BACKEND_DIR / ".env"

# Try to load from backend directory first, then parent
if ENV_FILE.exists():
    load_dotenv(ENV_FILE)
else:
    # Try loading from parent directory
    parent_env = BACKEND_DIR.parent / ".env"
    if parent_env.exists():
        load_dotenv(parent_env)

# Database configuration
DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError(
        f"DATABASE_URL environment variable is not set. "
        f"Please check the .env file at {ENV_FILE}"
    )

# JWT configuration
JWT_SECRET = os.environ.get("JWT_SECRET", "secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_DAYS = 7

# Stripe configuration
STRIPE_API_KEY = os.environ.get("STRIPE_API_KEY")

# CORS configuration
CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*").split(",")

# API configuration
API_PREFIX = "/api"
APP_NAME = "Saadya Solution API"
APP_VERSION = "1.0.0"

# Logging configuration
LOG_LEVEL = os.environ.get("LOG_LEVEL", "INFO")
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

# Payment configuration
DEPOSIT_AMOUNT = 100.00
DEPOSIT_CURRENCY = "gbp"
