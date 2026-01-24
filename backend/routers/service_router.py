"""Service router."""

from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from security import verify_token
from models.orm import Service
from models.schemas import ServiceCreate, ServiceResponse
from controllers.service_controller import (
    get_all_services,
    create_new_service,
    update_existing_service,
    delete_existing_service,
)

router = APIRouter(prefix="/services", tags=["services"])


@router.get("", response_model=List[ServiceResponse])
async def list_services(
    db: AsyncSession = Depends(get_db),
) -> List[Service]:
    """Get all services.
    
    Args:
        db: Database session
        
    Returns:
        List of services
    """
    return await get_all_services(db)


@router.post("", response_model=ServiceResponse)
async def create_service(
    service: ServiceCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> Service:
    """Create a new service (admin only).
    
    Args:
        service: Service creation data
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Created service
    """
    return await create_new_service(service, db)


@router.put("/{service_id}", response_model=ServiceResponse)
async def update_service(
    service_id: str,
    service: ServiceCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> Service:
    """Update a service (admin only).
    
    Args:
        service_id: Service ID
        service: Updated service data
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Updated service
    """
    return await update_existing_service(service_id, service, db)


@router.delete("/{service_id}")
async def delete_service(
    service_id: str,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Delete a service (admin only).
    
    Args:
        service_id: Service ID
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Success message
    """
    return await delete_existing_service(service_id, db)
