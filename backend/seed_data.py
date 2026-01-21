import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from pathlib import Path
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_products():
    products = [
        {
            "id": "prod-001",
            "name": "Casement UPVC Window",
            "category": "Windows",
            "description": "Classic side-opening window design perfect for ventilation. Features multi-point locking system and A+ energy rating.",
            "features": [
                "A+ energy efficiency rating",
                "Multi-point locking system",
                "Low maintenance UPVC frames",
                "Available in white, woodgrain, or custom colors",
                "10-year guarantee",
                "Tilt function for easy cleaning"
            ],
            "price_range": "£450 - £850 per window",
            "image_url": "https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
            "specifications": {
                "Material": "UPVC",
                "Glass Type": "Double Glazed",
                "Energy Rating": "A+",
                "Security": "Multi-point locking"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_featured": True
        },
        {
            "id": "prod-002",
            "name": "French Patio Door",
            "category": "Doors",
            "description": "Elegant double doors that open outward, perfect for connecting indoor and outdoor spaces.",
            "features": [
                "Smooth gliding operation",
                "Weather-resistant seals",
                "High-security multi-point locks",
                "Low threshold options available",
                "Custom sizes available",
                "Energy efficient double glazing"
            ],
            "price_range": "£1,200 - £2,500",
            "image_url": "https://images.unsplash.com/photo-1759355787121-eaef014a501d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBmcm9udCUyMGRvb3IlMjBob3VzZSUyMGV4dGVyaW9yJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc2ODk5NzIzMHww&ixlib=rb-4.1.0&q=85",
            "specifications": {
                "Material": "UPVC",
                "Opening": "French style",
                "Security": "Multi-point locking",
                "Threshold": "Low or standard"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_featured": True
        },
        {
            "id": "prod-003",
            "name": "Sliding Patio Door",
            "category": "Doors",
            "description": "Space-saving sliding doors with large glass panels for maximum natural light.",
            "features": [
                "Smooth sliding mechanism",
                "Large glass area for natural light",
                "Space-saving design",
                "High security inline locks",
                "Low maintenance UPVC",
                "Available in 2, 3, or 4 panel configurations"
            ],
            "price_range": "£1,500 - £3,200",
            "image_url": "https://images.unsplash.com/photo-1763222208594-58426d30d3c4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBmcm9udCUyMGRvb3IlMjBob3VzZSUyMGV4dGVyaW9yJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc2ODk5NzIzMHww&ixlib=rb-4.1.0&q=85",
            "specifications": {
                "Material": "UPVC",
                "Panels": "2-4 panels",
                "Glass Type": "Double glazed",
                "Security": "Inline locking"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_featured": True
        },
        {
            "id": "prod-004",
            "name": "Tilt & Turn Window",
            "category": "Windows",
            "description": "Versatile window that tilts for ventilation or turns fully for easy cleaning.",
            "features": [
                "Dual opening mechanism",
                "Perfect for high-rise buildings",
                "Easy to clean from inside",
                "Excellent security when closed",
                "A+ energy rating",
                "Child-safe tilt position"
            ],
            "price_range": "£550 - £950 per window",
            "image_url": "https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
            "specifications": {
                "Material": "UPVC",
                "Opening": "Tilt and Turn",
                "Energy Rating": "A+",
                "Security": "Multi-point locking"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_featured": False
        },
        {
            "id": "prod-005",
            "name": "UPVC Front Door",
            "category": "Doors",
            "description": "Secure and stylish entrance door with multiple design options.",
            "features": [
                "High-security multi-point locks",
                "Reinforced door frame",
                "Wide range of colors and designs",
                "Anti-snap cylinder locks",
                "Thermally efficient",
                "PAS 24 security tested"
            ],
            "price_range": "£800 - £1,600",
            "image_url": "https://images.unsplash.com/photo-1759355787121-eaef014a501d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBmcm9udCUyMGRvb3IlMjBob3VzZSUyMGV4dGVyaW9yJTIwYXJjaGl0ZWN0dXJlfGVufDB8fHx8MTc2ODk5NzIzMHww&ixlib=rb-4.1.0&q=85",
            "specifications": {
                "Material": "UPVC",
                "Security": "PAS 24 tested",
                "Glazing": "Double or triple",
                "Colors": "Multiple options"
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
            "is_featured": False
        }
    ]
    
    await db.products.delete_many({})
    await db.products.insert_many(products)
    print(f"Inserted {len(products)} products")

async def seed_services():
    services = [
        {
            "id": "serv-001",
            "title": "Professional Installation",
            "description": "Expert fitting by certified installers with minimal disruption to your home. All work guaranteed and fully insured.",
            "icon": "🔧",
            "features": [
                "Certified FENSA installers",
                "Full building regulations compliance",
                "Minimal disruption to your home",
                "Clean and tidy work area",
                "Same-day installation available",
                "10-year installation guarantee"
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "serv-002",
            "title": "Free Consultation & Quote",
            "description": "On-site assessment of your property with detailed measurements and personalized recommendations.",
            "icon": "📋",
            "features": [
                "No-obligation quote",
                "Expert advice on product selection",
                "Accurate measurements",
                "Energy efficiency assessment",
                "Budget-friendly options",
                "24-hour turnaround on quotes"
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "serv-003",
            "title": "Repair & Maintenance",
            "description": "Keep your windows and doors in perfect condition with our comprehensive maintenance service.",
            "icon": "🛠️",
            "features": [
                "Emergency repair service",
                "Regular maintenance checks",
                "Lock replacement and upgrades",
                "Glass replacement",
                "Seal and hinge adjustments",
                "Extended warranty options"
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": "serv-004",
            "title": "Custom Design Service",
            "description": "Bespoke designs tailored to your property's unique requirements and aesthetic preferences.",
            "icon": "🎨",
            "features": [
                "Custom sizes and shapes",
                "Wide color selection",
                "Period property specialists",
                "3D visualization available",
                "Heritage and conservation approved",
                "Unique decorative glass options"
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.services.delete_many({})
    await db.services.insert_many(services)
    print(f"Inserted {len(services)} services")

async def main():
    print("Seeding database...")
    await seed_products()
    await seed_services()
    print("Database seeded successfully!")
    client.close()

if __name__ == "__main__":
    asyncio.run(main())
