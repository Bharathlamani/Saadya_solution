"""Project controller for completed projects management."""

from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from fastapi import HTTPException
import uuid

from models.orm import Project
from models.schemas import ProjectCreate, ProjectUpdate, ProjectResponse


async def get_all_projects(
    db: AsyncSession,
    user_id: Optional[str] = None,
    status: Optional[str] = None,
) -> List[Project]:
    """Get all projects with optional filtering.
    
    Args:
        db: Database session
        user_id: Filter by user (None = all projects for admins)
        status: Filter by status (ongoing/completed)
        
    Returns:
        List of projects
    """
    query = select(Project)
    
    filters = []
    if user_id:
        filters.append(Project.user_id == user_id)
    if status:
        filters.append(Project.status == status)
    
    if filters:
        query = query.where(and_(*filters))
    
    query = query.order_by(Project.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


async def get_project_by_id(
    project_id: str,
    db: AsyncSession,
    user_id: Optional[str] = None,
) -> Project:
    """Get a project by ID.
    
    Args:
        project_id: Project ID
        db: Database session
        user_id: If provided, check if user owns the project
        
    Returns:
        Project object
        
    Raises:
        HTTPException: If project not found or unauthorized
    """
    query = select(Project).where(Project.id == project_id)
    result = await db.execute(query)
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check ownership if user_id provided (non-admin access)
    if user_id and project.user_id != user_id:
        raise HTTPException(status_code=403, detail="Unauthorized access to this project")
    
    return project


async def create_new_project(
    project_data: ProjectCreate,
    user_id: str,
    db: AsyncSession,
) -> Project:
    """Create a new project.
    
    Args:
        project_data: Project creation data
        user_id: User creating the project
        db: Database session
        
    Returns:
        Created project
    """
    new_project = Project(
        id=str(uuid.uuid4()),
        user_id=user_id,
        client_name=project_data.client_name,
        client_contact=project_data.client_contact,
        project_title=project_data.project_title,
        project_description=project_data.project_description,
        project_location=project_data.project_location,
        quoted_price=project_data.quoted_price,
        agreed_price=project_data.agreed_price,
        revised_price=project_data.revised_price,
        status=project_data.status,
        start_date=project_data.start_date,
        completion_date=project_data.completion_date,
        images=project_data.images,
        before_after_images=project_data.before_after_images,
    )
    
    async with db_transaction(db):
        db.add(new_project)
    
    return new_project


async def update_existing_project(
    project_id: str,
    project_data: ProjectUpdate,
    db: AsyncSession,
    user_id: Optional[str] = None,
) -> Project:
    """Update a project.
    
    Args:
        project_id: Project ID to update
        project_data: Updated project data
        db: Database session
        user_id: User updating (for authorization check)
        
    Returns:
        Updated project
        
    Raises:
        HTTPException: If project not found or unauthorized
    """
    project = await get_project_by_id(project_id, db, user_id)
    
    # Update fields that are provided
    update_data = project_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(project, field, value)
    
    async with db_transaction(db):
        db.add(project)
    
    return project


async def delete_existing_project(
    project_id: str,
    db: AsyncSession,
    user_id: Optional[str] = None,
) -> None:
    """Delete a project.
    
    Args:
        project_id: Project ID to delete
        db: Database session
        user_id: User deleting (for authorization check)
        
    Raises:
        HTTPException: If project not found or unauthorized
    """
    project = await get_project_by_id(project_id, db, user_id)
    
    async with db_transaction(db):
        await db.delete(project)


async def add_project_image(
    project_id: str,
    image_data: str,
    db: AsyncSession,
    user_id: Optional[str] = None,
) -> Project:
    """Add an image to project.
    
    Args: 
        project_id: Project ID
        image_data: Base64 image data
        db: Database session
        user_id: User adding image
        
    Returns:
        Updated project
    """
    project = await get_project_by_id(project_id, db, user_id)
    
    if not project.images:
        project.images = []
    
    project.images.append(image_data)
    
    async with db_transaction(db):
        db.add(project)
    
    return project


async def remove_project_image(
    project_id: str,
    image_index: int,
    db: AsyncSession,
    user_id: Optional[str] = None,
) -> Project:
    """Remove an image from project.
    
    Args:
        project_id: Project ID
        image_index: Index of image to remove
        db: Database session
        user_id: User removing image
        
    Returns:
        Updated project
        
    Raises:
        HTTPException: If image index invalid
    """
    project = await get_project_by_id(project_id, db, user_id)
    
    if not project.images or image_index >= len(project.images):
        raise HTTPException(status_code=400, detail="Invalid image index")
    
    project.images.pop(image_index)
    
    async with db_transaction(db):
        db.add(project)
    
    return project


async def get_user_project_stats(
    user_id: str,
    db: AsyncSession,
) -> dict:
    """Get project statistics for a user.
    
    Args:
        user_id: User ID
        db: Database session
        
    Returns:
        Dictionary with project statistics
    """
    all_projects = await get_all_projects(db, user_id=user_id)
    completed = await get_all_projects(db, user_id=user_id, status="completed")
    ongoing = await get_all_projects(db, user_id=user_id, status="ongoing")
    
    return {
        "total_projects": len(all_projects),
        "completed_projects": len(completed),
        "ongoing_projects": len(ongoing),
        "total_value": sum(p.agreed_price for p in all_projects),
        "completed_value": sum(p.agreed_price for p in completed),
    }
