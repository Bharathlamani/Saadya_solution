"""Main FastAPI application entry point."""

import logging

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from config import (
    API_PREFIX,
    APP_NAME,
    APP_VERSION,
    CORS_ORIGINS,
    LOG_FORMAT,
    LOG_LEVEL,
)
from database import init_db
from routers import (
    auth_router,
    chat_router,
    inquiry_router,
    payment_router,
    product_router,
    project_router,
    service_router,
    upload_router,
)

# Configure logging
logging.basicConfig(
    level=LOG_LEVEL,
    format=LOG_FORMAT,
)
logger = logging.getLogger(__name__)

# Create FastAPI application
app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(product_router, prefix=API_PREFIX)
app.include_router(service_router, prefix=API_PREFIX)
app.include_router(inquiry_router, prefix=API_PREFIX)
app.include_router(chat_router, prefix=API_PREFIX)
app.include_router(payment_router, prefix=API_PREFIX)
app.include_router(upload_router, prefix=API_PREFIX)
app.include_router(project_router, prefix=API_PREFIX)


@app.on_event("startup")
async def startup_event() -> None:
    """Initialize database on startup."""
    await init_db()

    # Add 2FA columns if they don't exist
    from migrate_2fa import add_2fa_columns
    try:
        await add_2fa_columns()
    except Exception as e:
        logger.warning(
            f"2FA columns may already exist: {str(e)}"
        )

    logger.info("Database initialized")
    logger.info(f"{APP_NAME} started successfully")


@app.get("/")
async def root() -> dict:
    """Root endpoint returning API information."""
    return {
        "message": "Saadya Solution API",
        "version": APP_VERSION,
        "docs": "/docs",
    }


@app.get("/health")
async def health() -> dict:
    """Health check endpoint."""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
