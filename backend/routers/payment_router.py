"""Payment router."""

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from security import verify_token
from models.schemas import PaymentCheckoutRequest
from controllers.payment_controller import (
    create_checkout_session,
    check_payment_status,
    handle_stripe_webhook,
)

router = APIRouter(prefix="/payment", tags=["payment"])


@router.post("/checkout")
async def checkout(
    payment_request: PaymentCheckoutRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Create a checkout session.
    
    Args:
        payment_request: Payment checkout request data
        request: HTTP request
        db: Database session
        
    Returns:
        Dictionary containing checkout URL and session ID
    """
    return await create_checkout_session(payment_request, request, db)


@router.get("/status/{session_id}")
async def payment_status(
    session_id: str,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Check payment status.
    
    Args:
        session_id: Payment session ID
        request: HTTP request
        db: Database session
        
    Returns:
        Dictionary containing payment status
    """
    return await check_payment_status(session_id, request, db)


@router.post("/webhook/stripe")
async def stripe_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Handle Stripe webhook events.
    
    Args:
        request: HTTP request
        db: Database session
        
    Returns:
        Dictionary containing webhook response
    """
    return await handle_stripe_webhook(request, db)
