from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from database import (
    init_db, get_db, Product as DBProduct, Service as DBService, 
    Inquiry as DBInquiry, ChatMessage as DBChatMessage, 
    AdminUser as DBAdminUser, PaymentTransaction as DBPaymentTransaction
)
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

app = FastAPI()
api_router = APIRouter(prefix="/api")

security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

JWT_SECRET = os.environ.get('JWT_SECRET', 'secret-key')
JWT_ALGORITHM = "HS256"
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

class ProductCreate(BaseModel):
    name: str
    category: str
    description: str
    features: List[str]
    price_range: str
    image_url: str
    specifications: dict = {}
    is_featured: bool = False

class ProductResponse(BaseModel):
    id: str
    name: str
    category: str
    description: str
    features: List[str]
    price_range: str
    image_url: str
    specifications: dict
    is_featured: bool
    created_at: datetime

class ServiceCreate(BaseModel):
    title: str
    description: str
    icon: str
    features: List[str] = []

class ServiceResponse(BaseModel):
    id: str
    title: str
    description: str
    icon: str
    features: List[str]
    created_at: datetime

class InquiryCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    property_type: Optional[str] = None
    project_timeline: Optional[str] = None
    budget_range: Optional[str] = None
    message: str
    wants_to_pay_deposit: bool = False

class InquiryResponse(BaseModel):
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

class ChatRequest(BaseModel):
    message: str
    session_id: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class AdminCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class PaymentCheckoutRequest(BaseModel):
    inquiry_id: str
    origin_url: str

def create_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

@app.on_event("startup")
async def startup_event():
    await init_db()
    logging.info("Database initialized")

@api_router.get("/")
async def root():
    return {"message": "Saadya Solution API"}

@api_router.post("/admin/register")
async def register_admin(admin: AdminCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DBAdminUser).where(DBAdminUser.email == admin.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Admin already exists")
    
    password_hash = pwd_context.hash(admin.password)
    new_admin = DBAdminUser(
        id=str(uuid.uuid4()),
        email=admin.email,
        password_hash=password_hash,
        name=admin.name
    )
    
    db.add(new_admin)
    await db.commit()
    
    token = create_token({"email": admin.email, "id": new_admin.id})
    return {"token": token, "admin": {"email": admin.email, "name": admin.name}}

@api_router.post("/admin/login")
async def login_admin(login: AdminLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DBAdminUser).where(DBAdminUser.email == login.email))
    admin = result.scalar_one_or_none()
    if not admin or not pwd_context.verify(login.password, admin.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token({"email": admin.email, "id": admin.id})
    return {"token": token, "admin": {"email": admin.email, "name": admin.name}}

@api_router.get("/products", response_model=List[ProductResponse])
async def get_products(
    category: Optional[str] = None, 
    featured: Optional[bool] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(DBProduct)
    if category:
        query = query.where(DBProduct.category == category)
    if featured is not None:
        query = query.where(DBProduct.is_featured == featured)
    
    result = await db.execute(query)
    products = result.scalars().all()
    return products

@api_router.get("/products/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DBProduct).where(DBProduct.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.post("/products", response_model=ProductResponse)
async def create_product(
    product: ProductCreate, 
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    new_product = DBProduct(
        id=str(uuid.uuid4()),
        **product.model_dump()
    )
    db.add(new_product)
    await db.commit()
    await db.refresh(new_product)
    return new_product

@api_router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: str,
    product: ProductCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(DBProduct).where(DBProduct.id == product_id))
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    
    for key, value in product.model_dump().items():
        setattr(existing, key, value)
    
    await db.commit()
    await db.refresh(existing)
    return existing

@api_router.delete("/products/{product_id}")
async def delete_product(
    product_id: str,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(DBProduct).where(DBProduct.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    await db.delete(product)
    await db.commit()
    return {"message": "Product deleted"}

@api_router.get("/services", response_model=List[ServiceResponse])
async def get_services(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DBService))
    services = result.scalars().all()
    return services

@api_router.post("/services", response_model=ServiceResponse)
async def create_service(
    service: ServiceCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    new_service = DBService(
        id=str(uuid.uuid4()),
        **service.model_dump()
    )
    db.add(new_service)
    await db.commit()
    await db.refresh(new_service)
    return new_service

@api_router.put("/services/{service_id}", response_model=ServiceResponse)
async def update_service(
    service_id: str,
    service: ServiceCreate,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(DBService).where(DBService.id == service_id))
    existing = result.scalar_one_or_none()
    if not existing:
        raise HTTPException(status_code=404, detail="Service not found")
    
    for key, value in service.model_dump().items():
        setattr(existing, key, value)
    
    await db.commit()
    await db.refresh(existing)
    return existing

@api_router.delete("/services/{service_id}")
async def delete_service(
    service_id: str,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(DBService).where(DBService.id == service_id))
    service = result.scalar_one_or_none()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    await db.delete(service)
    await db.commit()
    return {"message": "Service deleted"}

@api_router.post("/inquiries", response_model=InquiryResponse)
async def create_inquiry(inquiry: InquiryCreate, db: AsyncSession = Depends(get_db)):
    new_inquiry = DBInquiry(
        id=str(uuid.uuid4()),
        name=inquiry.name,
        email=inquiry.email,
        phone=inquiry.phone,
        property_type=inquiry.property_type,
        project_timeline=inquiry.project_timeline,
        budget_range=inquiry.budget_range,
        message=inquiry.message,
        payment_status='not_paid' if not inquiry.wants_to_pay_deposit else 'pending'
    )
    db.add(new_inquiry)
    await db.commit()
    await db.refresh(new_inquiry)
    return new_inquiry

@api_router.get("/inquiries", response_model=List[InquiryResponse])
async def get_inquiries(user=Depends(verify_token), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(DBInquiry).order_by(DBInquiry.created_at.desc()))
    inquiries = result.scalars().all()
    return inquiries

@api_router.put("/inquiries/{inquiry_id}")
async def update_inquiry_status(
    inquiry_id: str,
    status: str,
    user=Depends(verify_token),
    db: AsyncSession = Depends(get_db)
):
    await db.execute(
        update(DBInquiry).where(DBInquiry.id == inquiry_id).values(status=status)
    )
    await db.commit()
    return {"message": "Status updated"}

@api_router.post("/chat")
async def chat(request: ChatRequest, db: AsyncSession = Depends(get_db)):
    try:
        user_message = DBChatMessage(
            id=str(uuid.uuid4()),
            session_id=request.session_id,
            role="user",
            content=request.message
        )
        db.add(user_message)
        await db.commit()
        
        result = await db.execute(
            select(DBChatMessage)
            .where(DBChatMessage.session_id == request.session_id)
            .order_by(DBChatMessage.timestamp.desc())
            .limit(10)
        )
        chat_history = list(reversed(result.scalars().all()))
        
        context_messages = "\\n".join([
            f"{msg.role}: {msg.content}" for msg in chat_history[:-1]
        ])
        
        system_message = f"""You are a helpful UPVC windows specialist for Saadya Solution. 
Your role is to:
1. Answer questions about UPVC windows and window solutions
2. Help customers understand window features and benefits
3. Collect customer requirements (property type, budget, timeline)
4. Guide them to request a quote when ready
5. Be professional, friendly, and knowledgeable

IMPORTANT: We ONLY specialize in UPVC windows. We do NOT provide doors.

Window types we offer:
- Casement Windows (side-opening, perfect for ventilation)
- Tilt & Turn Windows (versatile, easy to clean)
- Sliding Windows (space-saving, modern design)
- Bay Windows (adds character and space)
- Sash Windows (traditional style with modern UPVC)

Key benefits of our UPVC windows:
- Energy efficient (A+ rated)
- Low maintenance
- Secure multi-point locking
- 10-year guarantee
- Custom colors and finishes available
- Sound insulation
- Weather resistant

Previous conversation:
{context_messages}

Provide helpful, concise responses. If customer asks about doors, politely explain we specialize only in UPVC windows. If customer seems ready, encourage them to fill out a quote request form."""
        
        chat_instance = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=request.session_id,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
        
        user_msg = UserMessage(text=request.message)
        response_text = await chat_instance.send_message(user_msg)
        
        assistant_message = DBChatMessage(
            id=str(uuid.uuid4()),
            session_id=request.session_id,
            role="assistant",
            content=response_text
        )
        db.add(assistant_message)
        await db.commit()
        
        return {"response": response_text}
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail="Chat service error")

@api_router.post("/payment/checkout")
async def create_checkout(
    payment_request: PaymentCheckoutRequest,
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    try:
        result = await db.execute(select(DBInquiry).where(DBInquiry.id == payment_request.inquiry_id))
        inquiry = result.scalar_one_or_none()
        if not inquiry:
            raise HTTPException(status_code=404, detail="Inquiry not found")
        
        deposit_amount = 100.00
        currency = "gbp"
        
        host_url = payment_request.origin_url
        success_url = f"{host_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{host_url}/contact"
        
        webhook_url = f"{request.base_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        checkout_request = CheckoutSessionRequest(
            amount=deposit_amount,
            currency=currency,
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "inquiry_id": payment_request.inquiry_id,
                "customer_email": inquiry.email,
                "customer_name": inquiry.name
            }
        )
        
        session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
        
            payment_transaction = DBPaymentTransaction(
            id=str(uuid.uuid4()),
            inquiry_id=payment_request.inquiry_id,
            session_id=session.session_id,
            amount=deposit_amount,
            currency=currency,
            payment_status='pending',
            status='initiated',
            transaction_metadata={"inquiry_id": payment_request.inquiry_id}
        )
        db.add(payment_transaction)
        
        await db.execute(
            update(DBInquiry)
            .where(DBInquiry.id == payment_request.inquiry_id)
            .values(payment_session_id=session.session_id, payment_status='pending')
        )
        
        await db.commit()
        
        return {"url": session.url, "session_id": session.session_id}
    except Exception as e:
        logging.error(f"Checkout error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/payment/status/{session_id}")
async def check_payment_status(session_id: str, request: Request, db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(
            select(DBPaymentTransaction).where(DBPaymentTransaction.session_id == session_id)
        )
        transaction = result.scalar_one_or_none()
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")
        
        if transaction.payment_status == 'paid':
            return {
                "status": "complete",
                "payment_status": "paid",
                "amount": transaction.amount,
                "currency": transaction.currency
            }
        
        webhook_url = f"{request.base_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
        
        if checkout_status.payment_status == 'paid' and transaction.payment_status != 'paid':
            await db.execute(
                update(DBPaymentTransaction)
                .where(DBPaymentTransaction.session_id == session_id)
                .values(payment_status='paid', status='complete')
            )
            
            if transaction.inquiry_id:
                await db.execute(
                    update(DBInquiry)
                    .where(DBInquiry.id == transaction.inquiry_id)
                    .values(payment_status='paid')
                )
            
            await db.commit()
        
        return {
            "status": checkout_status.status,
            "payment_status": checkout_status.payment_status,
            "amount": checkout_status.amount_total / 100,
            "currency": checkout_status.currency
        }
    except Exception as e:
        logging.error(f"Status check error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    try:
        webhook_url = f"{request.base_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == 'paid':
            result = await db.execute(
                select(DBPaymentTransaction)
                .where(DBPaymentTransaction.session_id == webhook_response.session_id)
            )
            transaction = result.scalar_one_or_none()
            
            if transaction and transaction.payment_status != 'paid':
                await db.execute(
                    update(DBPaymentTransaction)
                    .where(DBPaymentTransaction.session_id == webhook_response.session_id)
                    .values(payment_status='paid', status='complete')
                )
                
                if transaction.inquiry_id:
                    await db.execute(
                        update(DBInquiry)
                        .where(DBInquiry.id == transaction.inquiry_id)
                        .values(payment_status='paid')
                    )
                
                await db.commit()
        
        return {"status": "success"}
    except Exception as e:
        logging.error(f"Webhook error: {str(e)}")
        return {"status": "error", "message": str(e)}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
