"""Image upload router."""

import base64
import io
from typing import Dict
from fastapi import APIRouter, File, UploadFile, HTTPException
from PIL import Image

router = APIRouter(prefix="/upload", tags=["upload"])

# Allowed MIME types
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


def compress_image(file_content: bytes, max_width: int = 800, max_height: int = 600) -> str:
    """Compress and convert image to base64.
    
    Args:
        file_content: Image file bytes
        max_width: Maximum width in pixels
        max_height: Maximum height in pixels
        
    Returns:
        Base64 encoded image string
    """
    try:
        # Open image
        img = Image.open(io.BytesIO(file_content))
        
        # Convert RGBA to RGB if necessary
        if img.mode in ('RGBA', 'LA', 'P'):
            background = Image.new('RGB', img.size, (255, 255, 255))
            background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
            img = background
        
        # Calculate new dimensions maintaining aspect ratio
        width, height = img.size
        
        if width > height:
            if width > max_width:
                height = int((height * max_width) / width)
                width = max_width
        else:
            if height > max_height:
                width = int((width * max_height) / height)
                height = max_height
        
        # Resize image
        img = img.resize((width, height), Image.Resampling.LANCZOS)
        
        # Save to bytes with compression
        output = io.BytesIO()
        img.save(output, format='JPEG', quality=85, optimize=True)
        compressed_data = output.getvalue()
        
        # Convert to base64
        base64_data = base64.b64encode(compressed_data).decode('utf-8')
        return f"data:image/jpeg;base64,{base64_data}"
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image processing failed: {str(e)}")


@router.post("/image")
async def upload_image(file: UploadFile = File(...)) -> Dict[str, str]:
    """Upload and compress an image.
    
    Args:
        file: Image file to upload
        
    Returns:
        Dict with base64 encoded image data
        
    Raises:
        HTTPException: If file type is invalid or size exceeds limit
    """
    # Check file type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_TYPES)}"
        )
    
    # Read file
    contents = await file.read()
    
    # Check file size
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds {MAX_FILE_SIZE / (1024 * 1024):.0f}MB limit"
        )
    
    # Compress and encode image
    base64_image = compress_image(contents)
    
    return {
        "success": True,
        "data": base64_image,
        "message": "Image uploaded and compressed successfully"
    }


@router.post("/image-product")
async def upload_product_image(file: UploadFile = File(...)) -> Dict[str, str]:
    """Upload and compress a product image (optimized for 800x600).
    
    Args:
        file: Image file to upload
        
    Returns:
        Dict with base64 encoded image data
    """
    return await upload_image(file)


@router.post("/image-service")
async def upload_service_image(file: UploadFile = File(...)) -> Dict[str, str]:
    """Upload and compress a service icon/image (optimized for smaller display).
    
    Args:
        file: Image file to upload
        
    Returns:
        Dict with base64 encoded image data
    """
    contents = await file.read()
    
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_TYPES)}"
        )
    
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds {MAX_FILE_SIZE / (1024 * 1024):.0f}MB limit"
        )
    
    # Compress with smaller dimensions for service icons
    base64_image = compress_image(contents, max_width=200, max_height=200)
    
    return {
        "success": True,
        "data": base64_image,
        "message": "Service image uploaded and compressed successfully"
    }
