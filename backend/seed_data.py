import asyncio
from database import AsyncSessionLocal, Product as DBProduct, Service as DBService, init_db
from datetime import datetime, timezone
import uuid

async def seed_database():
    # Create all tables first
    await init_db()
    print("✓ Database tables created")
    
    async with AsyncSessionLocal() as db:
        products = [
            DBProduct(
                id="prod-001",
                name="Casement UPVC Window",
                category="Windows",
                description="Classic side-opening window design perfect for ventilation. Features multi-point locking system and A+ energy rating.",
                features=[
                    "A+ energy efficiency rating",
                    "Multi-point locking system",
                    "Low maintenance UPVC frames",
                    "Available in white, woodgrain, or custom colors",
                    "10-year guarantee",
                    "Tilt function for easy cleaning"
                ],
                price_range="£450 - £850 per window",
                image_url="https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
                specifications={"Material": "UPVC", "Glass Type": "Double Glazed", "Energy Rating": "A+", "Security": "Multi-point locking"},
                is_featured=True
            ),
            DBProduct(
                id="prod-002",
                name="Sliding UPVC Window",
                category="Windows",
                description="Modern space-saving sliding windows with smooth operation and large glass panels for maximum natural light.",
                features=[
                    "Smooth sliding mechanism",
                    "Large glass area for natural light",
                    "Space-saving design",
                    "High security inline locks",
                    "Low maintenance UPVC",
                    "Available in 2 or 3 panel configurations"
                ],
                price_range="£600 - £1,200 per window",
                image_url="https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
                specifications={"Material": "UPVC", "Style": "Sliding", "Glass Type": "Double glazed", "Security": "Inline locking"},
                is_featured=True
            ),
            DBProduct(
                id="prod-003",
                name="Tilt & Turn Window",
                category="Windows",
                description="Versatile window that tilts for ventilation or turns fully for easy cleaning.",
                features=[
                    "Dual opening mechanism",
                    "Perfect for high-rise buildings",
                    "Easy to clean from inside",
                    "Excellent security when closed",
                    "A+ energy rating",
                    "Child-safe tilt position"
                ],
                price_range="£550 - £950 per window",
                image_url="https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
                specifications={"Material": "UPVC", "Opening": "Tilt and Turn", "Energy Rating": "A+", "Security": "Multi-point locking"},
                is_featured=True
            ),
            DBProduct(
                id="prod-004",
                name="Bay UPVC Window",
                category="Windows",
                description="Traditional bay window design adds character and extra space to any room.",
                features=[
                    "Adds floor space and light",
                    "3 or 5 facet configurations",
                    "Energy efficient glazing",
                    "Custom angles available",
                    "Secure locking on all panels",
                    "Maintenance-free UPVC"
                ],
                price_range="£1,200 - £2,500",
                image_url="https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
                specifications={"Material": "UPVC", "Style": "Bay", "Glass Type": "Double Glazed", "Configuration": "3 or 5 facet"},
                is_featured=False
            ),
            DBProduct(
                id="prod-005",
                name="Sash UPVC Window",
                category="Windows",
                description="Traditional sash window style with modern UPVC benefits and energy efficiency.",
                features=[
                    "Classic Victorian/Georgian style",
                    "Smooth vertical sliding",
                    "Spring balance or weight system",
                    "A+ energy rating",
                    "Secure tilt mechanism",
                    "Conservation area approved"
                ],
                price_range="£700 - £1,400 per window",
                image_url="https://images.unsplash.com/photo-1627383837679-6488f58969d5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1cHZjJTIwd2luZG93cyUyMGJyaWdodCUyMGxpdmluZyUyMHJvb20lMjBpbnRlcmlvcnxlbnwwfHx8fDE3Njg5OTcyMjl8MA&ixlib=rb-4.1.0&q=85",
                specifications={"Material": "UPVC", "Style": "Sash", "Opening": "Vertical sliding", "Energy Rating": "A+"},
                is_featured=False
            )
        ]
        
        services = [
            DBService(
                id="serv-001",
                title="Professional Installation",
                description="Expert fitting by certified installers with minimal disruption to your home. All work guaranteed and fully insured.",
                icon="🔧",
                features=[
                    "Certified FENSA installers",
                    "Full building regulations compliance",
                    "Minimal disruption to your home",
                    "Clean and tidy work area",
                    "Same-day installation available",
                    "10-year installation guarantee"
                ]
            ),
            DBService(
                id="serv-002",
                title="Free Consultation & Quote",
                description="On-site assessment of your property with detailed measurements and personalized recommendations.",
                icon="📋",
                features=[
                    "No-obligation quote",
                    "Expert advice on product selection",
                    "Accurate measurements",
                    "Energy efficiency assessment",
                    "Budget-friendly options",
                    "24-hour turnaround on quotes"
                ]
            ),
            DBService(
                id="serv-003",
                title="Repair & Maintenance",
                description="Keep your windows and doors in perfect condition with our comprehensive maintenance service.",
                icon="🛠️",
                features=[
                    "Emergency repair service",
                    "Regular maintenance checks",
                    "Lock replacement and upgrades",
                    "Glass replacement",
                    "Seal and hinge adjustments",
                    "Extended warranty options"
                ]
            ),
            DBService(
                id="serv-004",
                title="Custom Design Service",
                description="Bespoke designs tailored to your property's unique requirements and aesthetic preferences.",
                icon="🎨",
                features=[
                    "Custom sizes and shapes",
                    "Wide color selection",
                    "Period property specialists",
                    "3D visualization available",
                    "Heritage and conservation approved",
                    "Unique decorative glass options"
                ]
            )
        ]
        
        for product in products:
            db.add(product)
        for service in services:
            db.add(service)
        
        await db.commit()
        print(f"Seeded {len(products)} products and {len(services)} services")

if __name__ == "__main__":
    asyncio.run(seed_database())
