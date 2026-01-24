"""Product controller."""

import uuid
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException

from models.orm import Product
from models.schemas import ProductCreate, ProductResponse


async def get_all_products(
    category: Optional[str],
    featured: Optional[bool],
    db: AsyncSession,
) -> List[Product]:
    """Get all products with optional filtering.
    
    Args:
        category: Filter by category
        featured: Filter by featured status
        db: Database session
        
    Returns:
        List of products
    """
    query = select(Product)

    if category:
        query = query.where(Product.category == category)

    if featured is not None:
        query = query.where(Product.is_featured == featured)

    result = await db.execute(query)
    return result.scalars().all()


async def get_product_by_id(
    product_id: str,
    db: AsyncSession,
) -> Product:
    """Get a product by ID.
    
    Args:
        product_id: Product ID
        db: Database session
        
    Returns:
        Product object
        
    Raises:
        HTTPException: If product not found
    """
    result = await db.execute(
        select(Product).where(Product.id == product_id)
    )
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return product


async def create_new_product(
    product: ProductCreate,
    db: AsyncSession,
) -> Product:
    """Create a new product.
    
    Args:
        product: Product creation data
        db: Database session
        
    Returns:
        Created product
    """
    new_product = Product(
        id=str(uuid.uuid4()),
        **product.model_dump(),
    )
    db.add(new_product)
    await db.commit()
    await db.refresh(new_product)
    return new_product


async def update_existing_product(
    product_id: str,
    product: ProductCreate,
    db: AsyncSession,
) -> Product:
    """Update an existing product.
    
    Args:
        product_id: Product ID
        product: Updated product data
        db: Database session
        
    Returns:
        Updated product
        
    Raises:
        HTTPException: If product not found
    """
    result = await db.execute(
        select(Product).where(Product.id == product_id)
    )
    existing = result.scalar_one_or_none()

    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")

    for key, value in product.model_dump().items():
        setattr(existing, key, value)

    await db.commit()
    await db.refresh(existing)
    return existing


async def delete_existing_product(
    product_id: str,
    db: AsyncSession,
) -> dict:
    """Delete a product.
    
    Args:
        product_id: Product ID
        db: Database session
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If product not found
    """
    result = await db.execute(
        select(Product).where(Product.id == product_id)
    )
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    await db.delete(product)
    await db.commit()
    return {"message": "Product deleted successfully"}
