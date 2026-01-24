"""Routers package."""

from .auth_router import router as auth_router
from .product_router import router as product_router
from .service_router import router as service_router
from .inquiry_router import router as inquiry_router
from .chat_router import router as chat_router
from .payment_router import router as payment_router
from .upload_router import router as upload_router
from .project_router import router as project_router

__all__ = [
    "auth_router",
    "product_router",
    "service_router",
    "inquiry_router",
    "chat_router",
    "payment_router",
    "upload_router",
    "project_router",
]
