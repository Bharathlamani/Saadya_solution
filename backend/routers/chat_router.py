"""Chat router."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models.schemas import ChatRequest
from controllers.chat_controller import chat_controller

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("")
async def chat(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Send a message to the chatbot.
    
    Args:
        request: Chat request containing message and session ID
        db: Database session
        
    Returns:
        Dictionary containing chatbot response
    """
    return await chat_controller(request, db)
