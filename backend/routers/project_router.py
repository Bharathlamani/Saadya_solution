"""Project router for completed projects management."""

from typing import List, Optional, Dict
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from security import verify_token
from models.schemas import ProjectCreate, ProjectUpdate, ProjectResponse
from controllers.project_controller import (
    get_all_projects,
    get_project_by_id,
    create_new_project,
    update_existing_project,
    delete_existing_project,
    add_project_image,
    remove_project_image,
    get_user_project_stats,
)

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=List[ProjectResponse])
async def list_projects(
    status: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> List[ProjectResponse]:
    """Get projects (user sees only their projects, admin sees all).
    
    Args:
        status: Filter by status (ongoing/completed)
        db: Database session
        user: Current user
        
    Returns:
        List of projects
    """
    # Check if user is admin
    is_admin = user.get("role") == "admin"
    user_id = None if is_admin else user.get("id")
    
    return await get_all_projects(db, user_id=user_id, status=status)


@router.get("/stats", response_model=Dict)
async def get_project_stats(
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> Dict:
    """Get project statistics for current user.
    
    Args:
        db: Database session
        user: Current user
        
    Returns:
        Project statistics
    """
    user_id = user.get("id")
    return await get_user_project_stats(user_id, db)


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> ProjectResponse:
    """Get a project by ID (with authorization check).
    
    Args:
        project_id: Project ID
        db: Database session
        user: Current user
        
    Returns:
        Project details
    """
    is_admin = user.get("role") == "admin"
    user_id = None if is_admin else user.get("id")
    
    return await get_project_by_id(project_id, db, user_id)


@router.post("", response_model=ProjectResponse)
async def create_project(
    project: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> ProjectResponse:
    """Create a new project (admin only or assign to themselves).
    
    Args:
        project: Project creation data
        db: Database session
        user: Current user
        
    Returns:
        Created project
    """
    is_admin = user.get("role") == "admin"
    if not is_admin:
        raise HTTPException(status_code=403, detail="Only admins can create projects")
    
    user_id = user.get("id")
    return await create_new_project(project, user_id, db)


@router.put("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> ProjectResponse:
    """Update a project (user can update their own, admin can update any).
    
    Args:
        project_id: Project ID
        project: Updated project data
        db: Database session
        user: Current user
        
    Returns:
        Updated project
    """
    is_admin = user.get("role") == "admin"
    user_id = None if is_admin else user.get("id")
    
    return await update_existing_project(project_id, project, db, user_id)


@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> Dict:
    """Delete a project (user can delete their own, admin can delete any).
    
    Args:
        project_id: Project ID
        db: Database session
        user: Current user
        
    Returns:
        Success message
    """
    is_admin = user.get("role") == "admin"
    user_id = None if is_admin else user.get("id")
    
    await delete_existing_project(project_id, db, user_id)
    
    return {"success": True, "message": "Project deleted successfully"}


@router.post("/{project_id}/images")
async def upload_project_image(
    project_id: str,
    image_data: Dict,
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> Dict:
    """Add an image to project.
    
    Args:
        project_id: Project ID
        image_data: Image data with 'image' field containing base64
        db: Database session
        user: Current user
        
    Returns:
        Updated project
    """
    is_admin = user.get("role") == "admin"
    user_id = None if is_admin else user.get("id")
    
    if not image_data.get("image"):
        raise HTTPException(status_code=400, detail="Image data required")
    
    project = await add_project_image(
        project_id,
        image_data.get("image"),
        db,
        user_id
    )
    
    return {"success": True, "project_id": project.id, "images_count": len(project.images)}


@router.delete("/{project_id}/images/{image_index}")
async def delete_project_image(
    project_id: str,
    image_index: int,
    db: AsyncSession = Depends(get_db),
    user: Dict = Depends(verify_token),
) -> Dict:
    """Remove an image from project.
    
    Args:
        project_id: Project ID
        image_index: Index of image to remove
        db: Database session
        user: Current user
        
    Returns:
        Success message
    """
    is_admin = user.get("role") == "admin"
    user_id = None if is_admin else user.get("id")
    
    project = await remove_project_image(
        project_id,
        image_index,
        db,
        user_id
    )
    
    return {"success": True, "project_id": project.id, "images_count": len(project.images)}


@router.get("/user/{user_id}/projects", response_model=List[ProjectResponse])
async def get_user_projects(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Dict = Depends(verify_token),
) -> List[ProjectResponse]:
    """Get all projects for a specific user (admin only or own projects).
    
    Args:
        user_id: User ID to get projects for
        db: Database session
        current_user: Current user making request
        
    Returns:
        List of projects for that user
    """
    is_admin = current_user.get("role") == "admin"
    current_user_id = current_user.get("id")
    
    # Only allow if admin or requesting own projects
    if not is_admin and current_user_id != user_id:
        raise HTTPException(status_code=403, detail="Unauthorized")
    
    return await get_all_projects(db, user_id=user_id)
