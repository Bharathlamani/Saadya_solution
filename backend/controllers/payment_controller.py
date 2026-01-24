"""Payment controller."""

import uuid
import logging
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, Request

from models.orm import Inquiry, PaymentTransaction
from models.schemas import PaymentCheckoutRequest
from config import DEPOSIT_AMOUNT, DEPOSIT_CURRENCY

logger = logging.getLogger(__name__)


async def create_checkout_session(
    payment_request: PaymentCheckoutRequest,
    request: Request,
    db: AsyncSession,
) -> dict:
    """Create a Stripe checkout session.
    
    Args:
        payment_request: Payment checkout request data
        request: HTTP request
        db: Database session
        
    Returns:
        Dictionary containing checkout URL and session ID
        
    Raises:
        HTTPException: If inquiry not found or checkout fails
    """
    try:
        result = await db.execute(
            select(Inquiry).where(Inquiry.id == payment_request.inquiry_id)
        )
        inquiry = result.scalar_one_or_none()

        if not inquiry:
            raise HTTPException(status_code=404, detail="Inquiry not found")

        # Mock Stripe checkout session
        session_id = str(uuid.uuid4())
        checkout_url = f"https://checkout.stripe.com/pay/mock_{session_id}"

        payment_transaction = PaymentTransaction(
            id=str(uuid.uuid4()),
            inquiry_id=payment_request.inquiry_id,
            session_id=session_id,
            amount=DEPOSIT_AMOUNT,
            currency=DEPOSIT_CURRENCY,
            payment_status="pending",
            status="initiated",
            transaction_metadata={"inquiry_id": payment_request.inquiry_id},
        )
        db.add(payment_transaction)

        await db.execute(
            update(Inquiry)
            .where(Inquiry.id == payment_request.inquiry_id)
            .values(
                payment_session_id=session_id,
                payment_status="pending"
            )
        )

        await db.commit()

        return {
            "url": checkout_url,
            "session_id": session_id,
            "message": "Mock checkout session created",
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Checkout error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def check_payment_status(
    session_id: str,
    request: Request,
    db: AsyncSession,
) -> dict:
    """Check payment status for a session.
    
    Args:
        session_id: Payment session ID
        request: HTTP request
        db: Database session
        
    Returns:
        Dictionary containing payment status
        
    Raises:
        HTTPException: If transaction not found or status check fails
    """
    try:
        result = await db.execute(
            select(PaymentTransaction).where(
                PaymentTransaction.session_id == session_id
            )
        )
        transaction = result.scalar_one_or_none()

        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")

        # Mock payment status
        return {
            "status": "open",
            "payment_status": transaction.payment_status,
            "amount": transaction.amount,
            "currency": transaction.currency,
            "message": "Mock payment status check",
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Status check error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


async def handle_stripe_webhook(
    request: Request,
    db: AsyncSession,
) -> dict:
    """Handle Stripe webhook events.
    
    Args:
        request: HTTP request
        db: Database session
        
    Returns:
        Dictionary containing webhook response
    """
    try:
        # Mock webhook handler
        return {
            "status": "success",
            "message": "Mock webhook handler",
        }

    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        return {"status": "error", "message": str(e)}
