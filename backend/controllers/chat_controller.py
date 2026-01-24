"""Chat controller."""

import uuid
import logging
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from models.orm import ChatMessage
from models.schemas import ChatRequest
from utils import generate_chatbot_response

logger = logging.getLogger(__name__)


async def chat_controller(
    request: ChatRequest,
    db: AsyncSession,
) -> dict:
    """Handle chat request and generate response.
    
    Args:
        request: Chat request containing message and session ID
        db: Database session
        
    Returns:
        Dictionary containing chatbot response
        
    Raises:
        HTTPException: If chat service encounters error
    """
    try:
        # Save user message
        user_message = ChatMessage(
            id=str(uuid.uuid4()),
            session_id=request.session_id,
            role="user",
            content=request.message,
        )
        db.add(user_message)
        await db.commit()

        # Retrieve chat history
        result = await db.execute(
            select(ChatMessage)
            .where(ChatMessage.session_id == request.session_id)
            .order_by(ChatMessage.timestamp.desc())
            .limit(10)
        )
        chat_history = list(reversed(result.scalars().all()))

        # Generate response using rule-based system
        response_text = generate_chatbot_response(request.message)

        # Save assistant message
        assistant_message = ChatMessage(
            id=str(uuid.uuid4()),
            session_id=request.session_id,
            role="assistant",
            content=response_text,
        )
        db.add(assistant_message)
        await db.commit()

        return {"response": response_text}

    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="Chat service error")
