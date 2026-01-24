"""Authentication controller."""

import logging
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from fastapi import HTTPException, status

from models.orm import AdminUser
from models.schemas import AdminCreate, AdminLogin
from security import create_token, hash_password, verify_password
from utils import setup_2fa, verify_totp

logger = logging.getLogger(__name__)


async def register_admin(
    admin: AdminCreate,
    db: AsyncSession,
) -> dict:
    """Register a new admin user.

    Args:
        admin: Admin creation data
        db: Database session

    Returns:
        Dictionary containing token and admin info

    Raises:
        HTTPException: If admin already exists or database error occurs
    """
    try:
        # Check if admin already exists
        result = await db.execute(
            select(AdminUser).where(AdminUser.email == admin.email)
        )
        existing = result.scalar_one_or_none()

        if existing:
            logger.warning(
                f"Registration attempt with existing email: {admin.email}"
            )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        # Validate password strength
        if len(admin.password) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be at least 6 characters long"
            )

        # Hash password and create new admin
        password_hash = hash_password(admin.password)
        new_admin = AdminUser(
            id=str(uuid.uuid4()),
            email=admin.email,
            password_hash=password_hash,
            name=admin.name,
        )

        db.add(new_admin)
        await db.commit()
        await db.refresh(new_admin)

        # Create JWT token
        token = create_token({"email": admin.email, "id": new_admin.id})
        logger.info(f"New admin registered: {admin.email}")

        return {
            "token": token,
            "admin": {
                "email": admin.email,
                "name": admin.name,
                "two_fa_enabled": new_admin.two_fa_enabled,
            },
        }

    except HTTPException:
        await db.rollback()
        raise

    except Exception as e:
        await db.rollback()
        logger.error(f"Registration error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed. Please try again later."
        )


async def login_admin(
    login: AdminLogin,
    db: AsyncSession,
) -> dict:
    """Login admin user.

    Args:
        login: Admin login credentials
        db: Database session

    Returns:
        Dictionary containing token and admin info

    Raises:
        HTTPException: If credentials are invalid or database error occurs
    """
    try:
        # Query admin by email
        result = await db.execute(
            select(AdminUser).where(AdminUser.email == login.email)
        )
        admin = result.scalar_one_or_none()

        if not admin:
            logger.warning(
                f"Login attempt with non-existent email: {login.email}"
            )
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        # Verify password
        if not verify_password(login.password, admin.password_hash):
            logger.warning(f"Failed login attempt for: {login.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        # Create JWT token
        token = create_token({"email": admin.email, "id": admin.id})
        logger.info(f"Successful login: {login.email}")

        return {
            "token": token,
            "admin": {
                "email": admin.email,
                "name": admin.name,
                "two_fa_enabled": admin.two_fa_enabled,
            },
        }

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed. Please try again later."
        )


async def setup_two_fa(
    email: str,
    db: AsyncSession,
) -> dict:
    """Setup 2FA for admin user.

    Args:
        email: Admin email
        db: Database session

    Returns:
        Dictionary with secret, QR code, and manual entry key

    Raises:
        HTTPException: If user not found or error occurs
    """
    try:
        result = await db.execute(
            select(AdminUser).where(AdminUser.email == email)
        )
        admin = result.scalar_one_or_none()

        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin user not found"
            )

        secret, qr_code, manual_entry_key = setup_2fa(email)
        logger.info(f"2FA setup initiated for: {email}")

        return {
            "secret": secret,
            "qr_code": qr_code,
            "manual_entry_key": manual_entry_key,
        }

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"2FA setup error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="2FA setup failed"
        )


async def enable_two_fa(
    email: str,
    secret: str,
    code: str,
    db: AsyncSession,
) -> dict:
    """Enable 2FA for admin user.

    Args:
        email: Admin email
        secret: TOTP secret
        code: Verification code from authenticator
        db: Database session

    Returns:
        Success message

    Raises:
        HTTPException: If verification fails
    """
    try:
        # Verify the code first
        if not verify_totp(secret, code):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid verification code"
            )

        result = await db.execute(
            select(AdminUser).where(AdminUser.email == email)
        )
        admin = result.scalar_one_or_none()

        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin user not found"
            )

        admin.two_fa_enabled = True
        admin.two_fa_secret = secret

        db.add(admin)
        await db.commit()

        logger.info(f"2FA enabled for: {email}")

        return {
            "message": "Two-factor authentication enabled successfully",
            "two_fa_enabled": True,
        }

    except HTTPException:
        await db.rollback()
        raise

    except Exception as e:
        await db.rollback()
        logger.error(f"Enable 2FA error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to enable 2FA"
        )


async def disable_two_fa(
    email: str,
    db: AsyncSession,
) -> dict:
    """Disable 2FA for admin user.

    Args:
        email: Admin email
        db: Database session

    Returns:
        Success message
    """
    try:
        result = await db.execute(
            select(AdminUser).where(AdminUser.email == email)
        )
        admin = result.scalar_one_or_none()

        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin user not found"
            )

        admin.two_fa_enabled = False
        admin.two_fa_secret = None

        db.add(admin)
        await db.commit()

        logger.info(f"2FA disabled for: {email}")

        return {
            "message": "Two-factor authentication disabled",
            "two_fa_enabled": False,
        }

    except HTTPException:
        await db.rollback()
        raise

    except Exception as e:
        await db.rollback()
        logger.error(f"Disable 2FA error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to disable 2FA"
        )


async def verify_two_fa_code(
    email: str,
    code: str,
    db: AsyncSession,
) -> dict:
    """Verify 2FA code during login.

    Args:
        email: Admin email
        code: 6-digit code from authenticator
        db: Database session

    Returns:
        JWT token if valid

    Raises:
        HTTPException: If code is invalid
    """
    try:
        result = await db.execute(
            select(AdminUser).where(AdminUser.email == email)
        )
        admin = result.scalar_one_or_none()

        if not admin or not admin.two_fa_enabled:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="2FA not enabled for this user"
            )

        if not verify_totp(admin.two_fa_secret, code):
            logger.warning(f"Failed 2FA verification for: {email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid 2FA code"
            )

        token = create_token({"email": admin.email, "id": admin.id})
        logger.info(f"2FA verified successfully for: {email}")

        return {
            "token": token,
            "admin": {"email": admin.email, "name": admin.name},
        }

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"2FA verification error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="2FA verification failed"
        )
