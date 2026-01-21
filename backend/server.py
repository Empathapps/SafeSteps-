from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="SafeSteps API", description="Backend API for SafeSteps safety app")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class LegalResource(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    location: str
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    services: List[str] = []
    languages: List[str] = []
    phone: str
    website: Optional[str] = None
    is_free: bool = True
    verification_source: Optional[str] = None
    last_reviewed: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class LegalResourceCreate(BaseModel):
    name: str
    location: str
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    services: List[str] = []
    languages: List[str] = []
    phone: str
    website: Optional[str] = None
    is_free: bool = True
    verification_source: Optional[str] = None


class TrustedContact(BaseModel):
    id: str
    name: str
    phone: str
    email: str
    preferred_method: str  # 'sms' or 'email'


class Child(BaseModel):
    id: str
    name: str
    birthdate: Optional[str] = None


class Caregiver(BaseModel):
    name: str
    phone: str
    address: str
    relation: str


class FamilyPlan(BaseModel):
    primary_caregiver: Caregiver
    backup_caregiver: Caregiver
    children: List[Child] = []
    school_info: dict = {}
    medical_notes: str = ""
    emergency_instructions: str = ""


class UserData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    device_id: str
    language: str = "en"
    trusted_contacts: List[TrustedContact] = []
    alert_message: str = ""
    family_plan: Optional[FamilyPlan] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class UserDataCreate(BaseModel):
    device_id: str
    language: str = "en"
    trusted_contacts: List[TrustedContact] = []
    alert_message: str = ""
    family_plan: Optional[FamilyPlan] = None


class UserDataUpdate(BaseModel):
    language: Optional[str] = None
    trusted_contacts: Optional[List[TrustedContact]] = None
    alert_message: Optional[str] = None
    family_plan: Optional[FamilyPlan] = None


# Health check endpoint
@api_router.get("/")
async def root():
    return {"message": "SafeSteps API is running", "status": "healthy"}


@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


# Legal Resources Endpoints
@api_router.get("/resources", response_model=List[LegalResource])
async def get_legal_resources(
    search: Optional[str] = None,
    services: Optional[str] = None,
    state: Optional[str] = None,
    city: Optional[str] = None,
    is_free: Optional[bool] = None,
    limit: int = 50
):
    """Get legal resources with optional filters"""
    query = {}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}},
            {"city": {"$regex": search, "$options": "i"}},
            {"state": {"$regex": search, "$options": "i"}},
            {"zip_code": {"$regex": search, "$options": "i"}},
        ]
    
    if services:
        service_list = services.split(",")
        query["services"] = {"$in": service_list}
    
    if state:
        query["state"] = {"$regex": state, "$options": "i"}
    
    if city:
        query["city"] = {"$regex": city, "$options": "i"}
    
    if is_free is not None:
        query["is_free"] = is_free
    
    resources = await db.legal_resources.find(query).limit(limit).to_list(limit)
    return [LegalResource(**resource) for resource in resources]


@api_router.post("/resources", response_model=LegalResource)
async def create_legal_resource(resource: LegalResourceCreate):
    """Create a new legal resource"""
    resource_obj = LegalResource(**resource.dict())
    await db.legal_resources.insert_one(resource_obj.dict())
    return resource_obj


@api_router.get("/resources/{resource_id}", response_model=LegalResource)
async def get_legal_resource(resource_id: str):
    """Get a specific legal resource by ID"""
    resource = await db.legal_resources.find_one({"id": resource_id})
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    return LegalResource(**resource)


# User Data Endpoints (optional cloud sync)
@api_router.post("/users", response_model=UserData)
async def create_or_update_user(user_data: UserDataCreate):
    """Create or update user data by device ID"""
    existing = await db.users.find_one({"device_id": user_data.device_id})
    
    if existing:
        # Update existing user
        update_data = user_data.dict()
        update_data["updated_at"] = datetime.utcnow()
        await db.users.update_one(
            {"device_id": user_data.device_id},
            {"$set": update_data}
        )
        updated = await db.users.find_one({"device_id": user_data.device_id})
        return UserData(**updated)
    else:
        # Create new user
        user_obj = UserData(**user_data.dict())
        await db.users.insert_one(user_obj.dict())
        return user_obj


@api_router.get("/users/{device_id}", response_model=UserData)
async def get_user_data(device_id: str):
    """Get user data by device ID"""
    user = await db.users.find_one({"device_id": device_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserData(**user)


@api_router.patch("/users/{device_id}", response_model=UserData)
async def update_user_data(device_id: str, update: UserDataUpdate):
    """Partially update user data"""
    existing = await db.users.find_one({"device_id": device_id})
    if not existing:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    await db.users.update_one(
        {"device_id": device_id},
        {"$set": update_data}
    )
    
    updated = await db.users.find_one({"device_id": device_id})
    return UserData(**updated)


# Seed sample legal resources
@api_router.post("/seed-resources")
async def seed_resources():
    """Seed sample legal resources for development"""
    sample_resources = [
        {
            "name": "Immigration Legal Services",
            "location": "Los Angeles, CA",
            "city": "Los Angeles",
            "state": "CA",
            "zip_code": "90012",
            "services": ["Detention", "Asylum", "DACA"],
            "languages": ["English", "Spanish"],
            "phone": "(555) 123-4567",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "CLINIC Network"
        },
        {
            "name": "Community Legal Aid",
            "location": "San Francisco, CA",
            "city": "San Francisco",
            "state": "CA",
            "zip_code": "94102",
            "services": ["Family Petitions", "Asylum", "Appeals"],
            "languages": ["English", "Spanish", "Chinese"],
            "phone": "(555) 987-6543",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "State Bar"
        },
        {
            "name": "Border Rights Project",
            "location": "San Diego, CA",
            "city": "San Diego",
            "state": "CA",
            "zip_code": "92101",
            "services": ["Detention", "Appeals"],
            "languages": ["English", "Spanish"],
            "phone": "(555) 456-7890",
            "website": "https://example.org",
            "is_free": False,
            "verification_source": "AILA"
        },
        {
            "name": "Texas Immigration Help",
            "location": "Houston, TX",
            "city": "Houston",
            "state": "TX",
            "zip_code": "77002",
            "services": ["DACA", "Family Petitions", "Asylum"],
            "languages": ["English", "Spanish"],
            "phone": "(555) 321-0987",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "CLINIC Network"
        },
        {
            "name": "New York Legal Defense",
            "location": "New York, NY",
            "city": "New York",
            "state": "NY",
            "zip_code": "10001",
            "services": ["Detention", "Asylum", "Appeals", "DACA"],
            "languages": ["English", "Spanish", "French", "Haitian Creole"],
            "phone": "(555) 654-3210",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "NY Immigration Coalition"
        },
        {
            "name": "Chicago Immigration Services",
            "location": "Chicago, IL",
            "city": "Chicago",
            "state": "IL",
            "zip_code": "60601",
            "services": ["Family Petitions", "DACA", "Asylum"],
            "languages": ["English", "Spanish", "Polish"],
            "phone": "(555) 789-0123",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "IL Coalition for Immigrant Rights"
        },
        {
            "name": "Miami Legal Aid Society",
            "location": "Miami, FL",
            "city": "Miami",
            "state": "FL",
            "zip_code": "33101",
            "services": ["Asylum", "Detention", "Appeals"],
            "languages": ["English", "Spanish", "Haitian Creole", "Portuguese"],
            "phone": "(555) 234-5678",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "FL Bar Association"
        },
        {
            "name": "Phoenix Immigration Center",
            "location": "Phoenix, AZ",
            "city": "Phoenix",
            "state": "AZ",
            "zip_code": "85001",
            "services": ["Detention", "Family Petitions", "DACA"],
            "languages": ["English", "Spanish"],
            "phone": "(555) 345-6789",
            "website": "https://example.org",
            "is_free": True,
            "verification_source": "AZ Immigration Lawyers Association"
        }
    ]
    
    # Clear existing resources
    await db.legal_resources.delete_many({})
    
    # Insert new resources
    for resource_data in sample_resources:
        resource = LegalResource(**resource_data)
        await db.legal_resources.insert_one(resource.dict())
    
    return {"message": f"Seeded {len(sample_resources)} legal resources"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
