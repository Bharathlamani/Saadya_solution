"""Pydantic schemas for API requests and responses."""

from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional, Dict


class ProductCreate(BaseModel):
    """Schema for creating a product."""

    name: str
    category: str
    description: str
    features: List[str]
    price_range: str
    image_url: str
    specifications: Dict = {}
    is_featured: bool = False


class ProductResponse(BaseModel):
    """Schema for product response."""

    id: str
    name: str
    category: str
    description: str
    features: List[str]
    price_range: str
    image_url: str
    specifications: Dict
    is_featured: bool
    created_at: datetime

    class Config:
        """Pydantic config."""
        from_attributes = True


class ServiceCreate(BaseModel):
    """Schema for creating a service."""

    title: str
    description: str
    icon: str
    features: List[str] = []


class ServiceResponse(BaseModel):
    """Schema for service response."""

    id: str
    title: str
    description: str
    icon: str
    features: List[str]
    created_at: datetime

    class Config:
        """Pydantic config."""
        from_attributes = True


class InquiryCreate(BaseModel):
    """Schema for creating an inquiry."""

    name: str
    email: EmailStr
    phone: str
    property_type: Optional[str] = None
    project_timeline: Optional[str] = None
    budget_range: Optional[str] = None
    message: str
    wants_to_pay_deposit: bool = False


class InquiryResponse(BaseModel):
    """Schema for inquiry response."""

    id: str
    name: str
    email: str
    phone: str
    property_type: Optional[str]
    project_timeline: Optional[str]
    budget_range: Optional[str]
    message: str
    status: str
    payment_status: str
    payment_session_id: Optional[str]
    created_at: datetime

    class Config:
        """Pydantic config."""
        from_attributes = True


class ChatRequest(BaseModel):
    """Schema for chat request."""

    message: str
    session_id: str


class AdminLogin(BaseModel):
    """Schema for admin login."""

    email: EmailStr
    password: str


class AdminCreate(BaseModel):
    """Schema for creating admin."""

    email: EmailStr
    password: str
    name: str


class AdminTwoFASetup(BaseModel):
    """Schema for 2FA setup response."""

    secret: str
    qr_code: str
    manual_entry_key: str


class AdminTwoFAVerify(BaseModel):
    """Schema for 2FA verification."""

    email: EmailStr
    code: str


class AdminTwoFAEnable(BaseModel):
    """Schema for enabling 2FA."""

    code: str


class PaymentCheckoutRequest(BaseModel):
    """Schema for payment checkout request."""

    inquiry_id: str
    origin_url: str

class ProjectCreate(BaseModel):
    """Schema for creating a project."""

    client_name: str
    client_contact: Optional[str] = None
    project_title: str
    project_description: str
    project_location: str
    quoted_price: float
    agreed_price: float
    revised_price: Optional[float] = None
    status: str = "ongoing"
    start_date: Optional[datetime] = None
    completion_date: Optional[datetime] = None
    images: List[str] = []
    before_after_images: List[Dict] = []


class ProjectUpdate(BaseModel):
    """Schema for updating a project."""

    client_name: Optional[str] = None
    client_contact: Optional[str] = None
    project_title: Optional[str] = None
    project_description: Optional[str] = None
    project_location: Optional[str] = None
    quoted_price: Optional[float] = None
    agreed_price: Optional[float] = None
    revised_price: Optional[float] = None
    status: Optional[str] = None
    completion_date: Optional[datetime] = None
    images: Optional[List[str]] = None
    before_after_images: Optional[List[Dict]] = None


class ProjectResponse(BaseModel):
    """Schema for project response."""

    id: str
    user_id: str
    client_name: str
    client_contact: Optional[str]
    project_title: str
    project_description: str
    project_location: str
    quoted_price: float
    agreed_price: float
    revised_price: Optional[float]
    status: str
    start_date: Optional[datetime]
    completion_date: Optional[datetime]
    images: List[str]
    before_after_images: List[Dict]
    created_at: datetime
    updated_at: datetime

    class Config:
        """Pydantic config."""
        from_attributes = True