"""SQLAlchemy ORM models for database tables."""

from datetime import datetime, timezone

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
    Float,
    String,
    Text,
)
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all ORM models."""

    pass


class Product(Base):
    """Product ORM model."""

    __tablename__ = "products"

    id = Column(String(100), primary_key=True)
    name = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    features = Column(JSON, nullable=False)
    price_range = Column(String(100), nullable=False)
    image_url = Column(Text, nullable=False)
    specifications = Column(JSON, default={})
    is_featured = Column(Boolean, default=False)
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )


class Service(Base):
    """Service ORM model."""

    __tablename__ = "services"

    id = Column(String(100), primary_key=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    icon = Column(String(50), nullable=False)
    features = Column(JSON, default=[])
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )


class Inquiry(Base):
    """Inquiry ORM model."""

    __tablename__ = "inquiries"

    id = Column(String(100), primary_key=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=False)
    property_type = Column(String(100))
    project_timeline = Column(String(100))
    budget_range = Column(String(100))
    message = Column(Text, nullable=False)
    status = Column(String(50), default="new")
    payment_status = Column(String(50), default="not_paid")
    payment_session_id = Column(String(255))
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )


class ChatMessage(Base):
    """Chat message ORM model."""

    __tablename__ = "chat_messages"

    id = Column(String(100), primary_key=True)
    session_id = Column(String(255), nullable=False, index=True)
    role = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    timestamp = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )


class AdminUser(Base):
    """Admin user ORM model."""

    __tablename__ = "admin_users"

    id = Column(String(100), primary_key=True)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    two_fa_enabled = Column(Boolean, default=False)
    two_fa_secret = Column(String(255), nullable=True)
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )


class PaymentTransaction(Base):
    """Payment transaction ORM model."""

    __tablename__ = "payment_transactions"

    id = Column(String(100), primary_key=True)
    inquiry_id = Column(String(100))
    session_id = Column(String(255), unique=True, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="gbp")
    payment_status = Column(String(50), default="pending")
    status = Column(String(50), default="initiated")
    transaction_metadata = Column(JSON, default={})
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


class Project(Base):
    """Completed Projects ORM model."""

    __tablename__ = "projects"

    id = Column(String(100), primary_key=True)

    # User/Employee who handled the project
    user_id = Column(String(100), nullable=False)

    # Client Details
    client_name = Column(String(255), nullable=False)
    client_contact = Column(String(255), nullable=True)

    # Project Details
    project_title = Column(String(255), nullable=False)
    project_description = Column(Text, nullable=False)
    project_location = Column(String(255), nullable=False)

    # Pricing Information
    quoted_price = Column(Float, nullable=False)
    agreed_price = Column(Float, nullable=False)
    revised_price = Column(Float, nullable=True)

    # Project Status & Timeline
    status = Column(String(50), default="ongoing")
    start_date = Column(DateTime, nullable=True)
    completion_date = Column(DateTime, nullable=True)

    # Project Media
    images = Column(JSON, default=[])
    before_after_images = Column(JSON, default=[])

    # Metadata
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

