"""Controllers package for business logic."""

from .auth_controller import (
    register_admin,
    login_admin,
)
from .product_controller import (
    get_all_products,
    get_product_by_id,
    create_new_product,
    update_existing_product,
    delete_existing_product,
)
from .service_controller import (
    get_all_services,
    create_new_service,
    update_existing_service,
    delete_existing_service,
)
from .inquiry_controller import (
    create_new_inquiry,
    get_all_inquiries,
    update_inquiry_status_controller,
)
from .chat_controller import chat_controller
from .payment_controller import (
    create_checkout_session,
    check_payment_status,
    handle_stripe_webhook,
)

__all__ = [
    # Auth
    "register_admin",
    "login_admin",
    # Products
    "get_all_products",
    "get_product_by_id",
    "create_new_product",
    "update_existing_product",
    "delete_existing_product",
    # Services
    "get_all_services",
    "create_new_service",
    "update_existing_service",
    "delete_existing_service",
    # Inquiries
    "create_new_inquiry",
    "get_all_inquiries",
    "update_inquiry_status_controller",
    # Chat
    "chat_controller",
    # Payment
    "create_checkout_session",
    "check_payment_status",
    "handle_stripe_webhook",
]
