"""Product router."""

from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from security import verify_token
from models.orm import Product
from models.schemas import ProductCreate, ProductResponse
from controllers.product_controller import (
    get_all_products,
    get_product_by_id,
    create_new_product,
    update_existing_product,
    delete_existing_product,
)

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=List[ProductResponse])
async def list_products(
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
) -> List[Product]:
    """Get all products with optional filtering.
    
    Args:
        category: Filter by category
        featured: Filter by featured status
        db: Database session
        
    Returns:
        List of products
    """
    return await get_all_products(category, featured, db)


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: str,
    db: AsyncSession = Depends(get_db),
) -> Product:
    """Get a product by ID.
    
    Args:
        product_id: Product ID
        db: Database session
        
    Returns:
        Product object
    """
    return await get_product_by_id(product_id, db)


@router.post("", response_model=ProductResponse)
async def create_product(
    product: ProductCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> Product:
    """Create a new product (admin only).
    
    Args:
        product: Product creation data
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Created product
    """
    return await create_new_product(product, db)


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: str,
    product: ProductCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> Product:
    """Update a product (admin only).
    
    Args:
        product_id: Product ID
        product: Updated product data
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Updated product
    """
    return await update_existing_product(product_id, product, db)


@router.delete("/{product_id}")
async def delete_product(
    product_id: str,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Delete a product (admin only).
    
    Args:
        product_id: Product ID
        user: Current user (verified admin)
        db: Database session
        
    Returns:
        Success message
    """
    return await delete_existing_product(product_id, db)
