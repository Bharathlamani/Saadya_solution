"""Inquiry controller."""

import uuid
from typing import List
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from models.orm import Inquiry
from models.schemas import InquiryCreate


async def create_new_inquiry(
    inquiry: InquiryCreate,
    db: AsyncSession,
) -> Inquiry:
    """Create a new inquiry.
    
    Args:
        inquiry: Inquiry creation data
        db: Database session
        
    Returns:
        Created inquiry
    """
    payment_status = "pending" if inquiry.wants_to_pay_deposit else "not_paid"

    new_inquiry = Inquiry(
        id=str(uuid.uuid4()),
        name=inquiry.name,
        email=inquiry.email,
        phone=inquiry.phone,
        property_type=inquiry.property_type,
        project_timeline=inquiry.project_timeline,
        budget_range=inquiry.budget_range,
        message=inquiry.message,
        payment_status=payment_status,
    )
    db.add(new_inquiry)
    await db.commit()
    await db.refresh(new_inquiry)
    return new_inquiry


async def get_all_inquiries(db: AsyncSession) -> List[Inquiry]:
    """Get all inquiries ordered by creation date.
    
    Args:
        db: Database session
        
    Returns:
        List of inquiries
    """
    result = await db.execute(
        select(Inquiry).order_by(Inquiry.created_at.desc())
    )
    return result.scalars().all()


async def update_inquiry_status_controller(
    inquiry_id: str,
    status: str,
    db: AsyncSession,
) -> dict:
    """Update inquiry status.
    
    Args:
        inquiry_id: Inquiry ID
        status: New status
        db: Database session
        
    Returns:
        Success message
    """
    await db.execute(
        update(Inquiry).where(Inquiry.id == inquiry_id).values(status=status)
    )
    await db.commit()
    return {"message": "Inquiry status updated successfully"}
