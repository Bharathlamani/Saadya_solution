"""Inquiry router."""

from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from security import verify_token
from models.orm import Inquiry
from models.schemas import InquiryCreate, InquiryResponse
from controllers.inquiry_controller import (
    create_new_inquiry,
    get_all_inquiries,
    update_inquiry_status_controller,
)

router = APIRouter(prefix="/inquiries", tags=["inquiries"])


@router.post("", response_model=InquiryResponse)
async def create_inquiry(
    inquiry: InquiryCreate,
    db: AsyncSession = Depends(get_db),
) -> Inquiry:
    """Create a new inquiry.
    
    Args:
        inquiry: Inquiry creation data
        db: Database session
        
    Returns:
        Created inquiry
    """
    return await create_new_inquiry(inquiry, db)


@router.get("", response_model=List[InquiryResponse])
async def list_inquiries(
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> List[Inquiry]:
    """Get all inquiries (admin only).
    
    Args:
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        List of inquiries
    """
    return await get_all_inquiries(db)


@router.put("/{inquiry_id}/status")
async def update_inquiry_status(
    inquiry_id: str,
    status: str,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Update inquiry status (admin only).
    
    Args:
        inquiry_id: Inquiry ID
        status: New status
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Success message
    """
    return await update_inquiry_status_controller(inquiry_id, status, db)
