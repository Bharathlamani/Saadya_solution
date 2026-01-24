"""Chatbot and utility functions."""

import base64
import io

import pyotp
import qrcode


def generate_secret() -> str:
    """Generate a random TOTP secret.

    Returns:
        Random base32-encoded TOTP secret
    """
    return pyotp.random_base32()


def get_totp_uri(
    secret: str,
    email: str,
    issuer: str = "Saadya Solution"
) -> str:
    """Get the provisioning URI for QR code generation.

    Args:
        secret: TOTP secret
        email: User email
        issuer: Issuer name

    Returns:
        Provisioning URI for QR code
    """
    return pyotp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name=issuer,
    )


def generate_qr_code(uri: str) -> str:
    """Generate a QR code for the provisioning URI.

    Args:
        uri: Provisioning URI from get_totp_uri()

    Returns:
        Base64-encoded PNG QR code image
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(uri)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")

    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)
    img_base64 = base64.b64encode(buffer.getvalue()).decode()

    return f"data:image/png;base64,{img_base64}"


def verify_totp(secret: str, code: str, valid_window: int = 1) -> bool:
    """Verify a TOTP code.

    Args:
        secret: TOTP secret
        code: 6-digit code to verify
        valid_window: Number of time windows to allow (default 1 = ±30s)

    Returns:
        True if code is valid, False otherwise
    """
    totp = pyotp.TOTP(secret)
    return totp.verify(code, valid_window=valid_window)


def setup_2fa(email: str) -> tuple:
    """Setup 2FA for a user - generate secret and QR code.

    Args:
        email: User email

    Returns:
        Tuple of (secret, qr_code_base64, manual_entry_key)
    """
    secret = generate_secret()
    uri = get_totp_uri(secret, email)
    qr_code = generate_qr_code(uri)

    return secret, qr_code, secret  # Return secret as manual entry key


def generate_chatbot_response(user_message: str) -> str:
    """Generate a rule-based chatbot response for UPVC windows inquiry.

    Args:
        user_message: User's input message

    Returns:
        Generated response from the chatbot
    """
    message_lower = user_message.lower()

    # Greeting responses
    if any(word in message_lower for word in ["hello", "hi", "hey"]):
        return (
            "Hello! Welcome to Saadya Solution. "
            "How can I help you with UPVC windows today?"
        )

    # Casement windows
    if any(word in message_lower for word in ["casement", "side-opening"]):
        return (
            "Our Casement Windows are perfect for ventilation with "
            "multi-point locking and A+ energy rating. "
            "They're priced from £450-£850 per window. "
            "Would you like to know more?"
        )

    # Sliding windows
    if any(word in message_lower for word in ["sliding", "space"]):
        return (
            "Sliding Windows are modern and space-saving with "
            "large glass panels. Perfect for maximum natural light. "
            "Priced from £600-£1,200 per window."
        )

    # Tilt & Turn windows
    if any(word in message_lower for word in ["tilt", "turn", "clean"]):
        return (
            "Tilt & Turn Windows offer versatility - tilt for ventilation "
            "or open fully for easy cleaning. "
            "Great for high-rise buildings. £550-£950 per window."
        )

    # Bay windows
    if any(word in message_lower for word in ["bay", "character"]):
        return (
            "Bay Windows add character and space to any room. "
            "Available in 3 or 5 facet configurations. "
            "Priced from £1,200-£2,500."
        )

    # Sash windows
    if any(word in message_lower for word in ["sash", "traditional"]):
        return (
            "Sash Windows offer traditional Victorian/Georgian style "
            "with modern UPVC benefits. £700-£1,400 per window. "
            "Conservation area approved!"
        )

    # Doors inquiry
    if any(word in message_lower for word in ["door", "doors"]):
        return (
            "We specialize exclusively in UPVC windows. "
            "For doors, I'd recommend contacting us to discuss "
            "your specific needs."
        )

    # Price inquiry
    if any(word in message_lower for word in ["price", "cost", "how much"]):
        return (
            "Our prices range from £450 for Casement Windows "
            "up to £2,500 for Bay Windows. All include 10-year "
            "guarantees and A+ energy ratings. "
            "Would you like a custom quote?"
        )

    # Quote request
    if any(word in message_lower for word in ["quote", "measurement", "visit"]):
        return (
            "Great! I'd recommend filling out our quote request form "
            "so our team can schedule a measurement visit. "
            "We offer free consultations!"
        )

    # Doors inquiry
    if any(word in message_lower for word in ["door", "doors"]):
        return (
            "We specialize exclusively in UPVC windows. "
            "For doors, I'd recommend contacting us to discuss "
            "your specific needs."
        )

    # Price inquiry
    if any(word in message_lower for word in ["price", "cost", "how much"]):
        return (
            "Our prices range from £450 for Casement Windows up to £2,500 "
            "for Bay Windows. All include 10-year guarantees and A+ energy "
            "ratings. Would you like a custom quote?"
        )

    # Quote request
    if any(word in message_lower for word in ["quote", "measurement", "visit"]):
        return (
            "Great! I'd recommend filling out our quote request form so our "
            "team can schedule a measurement visit. We offer free consultations!"
        )

    # Default response
    return (
        "That's a great question! I'd be happy to help. "
        "Could you tell me more about what you're looking for? "
        "Are you interested in a specific window type or want to know about "
        "benefits like energy efficiency and security?"
    )
