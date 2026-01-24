"""Service controller."""

import uuid
from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from models.orm import Service
from models.schemas import ServiceCreate


async def get_all_services(db: AsyncSession) -> List[Service]:
    """Get all services.
    
    Args:
        db: Database session
        
    Returns:
        List of services
    """
    result = await db.execute(select(Service))
    return result.scalars().all()


async def create_new_service(
    service: ServiceCreate,
    db: AsyncSession,
) -> Service:
    """Create a new service.
    
    Args:
        service: Service creation data
        db: Database session
        
    Returns:
        Created service
    """
    new_service = Service(
        id=str(uuid.uuid4()),
        **service.model_dump(),
    )
    db.add(new_service)
    await db.commit()
    await db.refresh(new_service)
    return new_service


async def update_existing_service(
    service_id: str,
    service: ServiceCreate,
    db: AsyncSession,
) -> Service:
    """Update an existing service.
    
    Args:
        service_id: Service ID
        service: Updated service data
        db: Database session
        
    Returns:
        Updated service
        
    Raises:
        HTTPException: If service not found
    """
    result = await db.execute(
        select(Service).where(Service.id == service_id)
    )
    existing = result.scalar_one_or_none()

    if not existing:
        raise HTTPException(status_code=404, detail="Service not found")

    for key, value in service.model_dump().items():
        setattr(existing, key, value)

    await db.commit()
    await db.refresh(existing)
    return existing


async def delete_existing_service(
    service_id: str,
    db: AsyncSession,
) -> dict:
    """Delete a service.
    
    Args:
        service_id: Service ID
        db: Database session
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If service not found
    """
    result = await db.execute(
        select(Service).where(Service.id == service_id)
    )
    service = result.scalar_one_or_none()

    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    await db.delete(service)
    await db.commit()
    return {"message": "Service deleted successfully"}
