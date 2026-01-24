"""Authentication router."""

import logging

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models.schemas import AdminCreate, AdminLogin, AdminTwoFAVerify
from controllers.auth_controller import (
    disable_two_fa,
    enable_two_fa,
    login_admin,
    register_admin,
    setup_two_fa,
    verify_two_fa_code,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/register")
async def register_endpoint(
    admin: AdminCreate,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Register a new admin user.

    Args:
        admin: Admin registration data
        db: Database session

    Returns:
        Dictionary containing JWT token and admin info
    """
    logger.info(f"Register endpoint called with email: {admin.email}")
    try:
        result = await register_admin(admin, db)
        logger.info(f"Registration successful for: {admin.email}")
        return result
    except Exception as e:
        logger.error(
            f"Registration endpoint error: {str(e)}",
            exc_info=True
        )
        raise


@router.post("/login")
async def login_endpoint(
    login: AdminLogin,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Login admin user.

    Args:
        login: Admin login credentials
        db: Database session

    Returns:
        Dictionary containing JWT token and admin info
    """
    logger.info(f"Login endpoint called with email: {login.email}")
    try:
        result = await login_admin(login, db)
        logger.info(f"Login successful for: {login.email}")
        return result
    except Exception as e:
        logger.error(
            f"Login endpoint error: {str(e)}",
            exc_info=True
        )
        raise


@router.get("/2fa/setup")
async def setup_2fa_endpoint(
    email: str = Query(...),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Setup 2FA - Generate QR code for authenticator app.

    Args:
        email: Admin email
        db: Database session
    Returns:
        Dictionary with secret, QR code, and manual entry key
    """
    logger.info(f"2FA setup requested for: {email}")
    try:
        result = await setup_two_fa(email, db)
        logger.info(f"2FA setup generated for: {email}")
        return result
    except Exception as e:
        logger.error(f"2FA setup error: {str(e)}", exc_info=True)
        raise


@router.get("/2fa/enable")
async def enable_2fa_endpoint(
    email: str = Query(...),
    secret: str = Query(...),
    code: str = Query(...),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Enable 2FA - Verify code and enable 2FA.
    
    Args:
        email: Admin email
        secret: TOTP secret from setup
        code: 6-digit verification code
        db: Database session
        
    Returns:
        Success message
    """
    logger.info(f"2FA enable requested for: {email}")
    try:
        result = await enable_two_fa(email, secret, code, db)
        logger.info(f"2FA enabled for: {email}")
        return result
    except Exception as e:
        logger.error(f"2FA enable error: {str(e)}", exc_info=True)
        raise


@router.post("/2fa/disable")
async def disable_2fa_endpoint(
    email: str = Query(...),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Disable 2FA.
    
    Args:
        email: Admin email
        db: Database session
        
    Returns:
        Success message
    """
    logger.info(f"2FA disable requested for: {email}")
    try:
        result = await disable_two_fa(email, db)
        logger.info(f"2FA disabled for: {email}")
        return result
    except Exception as e:
        logger.error(f"2FA disable error: {str(e)}", exc_info=True)
        raise


@router.post("/2fa/verify")
async def verify_2fa_endpoint(
    verification: AdminTwoFAVerify,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Verify 2FA code during login.
    
    Args:
        verification: Email and 2FA code
        db: Database session
        
    Returns:
        Dictionary with JWT token if valid
    """
    logger.info(f"2FA verification requested for: {verification.email}")
    try:
        result = await verify_two_fa_code(verification.email, verification.code, db)
        logger.info(f"2FA verified for: {verification.email}")
        return result
    except Exception as e:
        logger.error(f"2FA verification error: {str(e)}", exc_info=True)
        raise
