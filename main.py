from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional
import asyncio

app = FastAPI(title="NOCTARA PARFUM API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models
class ChatRequest(BaseModel):
    message: str

class ContactRequest(BaseModel):
    name: str
    email: str
    style: str
    message: str

class CartItem(BaseModel):
    id: int
    name: str
    price: float
    quantity: int

class PaymentRequest(BaseModel):
    items: List[CartItem]
    total: float

# Perfume Data
PERFUMES = [
    {
        "ID": 1,
        "Name": "Noir Obsidian",
        "Price": 1299.00,
        "Description": "A profound exploration of dark woods and smoky resins, capturing the essence of midnight.",
        "ImageURL": "assets/images/noir_obsidian.png",
        "FragranceNotes": ["Smoked Oud", "Black Leather", "Incense"],
        "Category": "woody",
        "Gender": "men",
        "Rating": 4.9,
        "Reviews": 1204,
        "Badge": "BESTSELLER"
    },
    {
        "ID": 2,
        "Name": "Velvet Oud",
        "Price": 1499.00,
        "Description": "Luxurious Middle Eastern oud draped in soft cashmere and subtle spices.",
        "ImageURL": "assets/images/velvet_oud.png",
        "FragranceNotes": ["Cambodian Oud", "Saffron", "Cashmere Wood"],
        "Category": "woody",
        "Gender": "unisex",
        "Rating": 4.8,
        "Reviews": 843,
        "Badge": "LUXURY PICK"
    },
    {
        "ID": 3,
        "Name": "Golden Saffron",
        "Price": 999.00,
        "Description": "The warmth of liquid gold, radiating with bright spices and sweet amber.",
        "ImageURL": "assets/images/golden_saffron.png",
        "FragranceNotes": ["Persian Saffron", "Ambergris", "Vanilla Absolute"],
        "Category": "oriental",
        "Gender": "women",
        "Rating": 4.7,
        "Reviews": 512,
        "Badge": ""
    },
    {
        "ID": 4,
        "Name": "Imperial Rose",
        "Price": 1199.00,
        "Description": "A majestic and dark floral, redefining the rose with deep patchouli and dark chocolate.",
        "ImageURL": "assets/images/imperial_rose.png",
        "FragranceNotes": ["Bulgarian Rose", "Patchouli", "Dark Cocoa"],
        "Category": "floral",
        "Gender": "women",
        "Rating": 4.9,
        "Reviews": 2105,
        "Badge": "TRENDING"
    },
    {
        "ID": 5,
        "Name": "Blanc Essence",
        "Price": 899.00,
        "Description": "Pure, luminous, and ethereal. A crisp white floral with a clean musky dry down.",
        "ImageURL": "assets/images/blanc_essence.png",
        "FragranceNotes": ["White Jasmine", "Bergamot", "White Musk"],
        "Category": "fresh",
        "Gender": "unisex",
        "Rating": 4.6,
        "Reviews": 320,
        "Badge": "NEW"
    },
    {
        "ID": 6,
        "Name": "Midnight Attar",
        "Price": 699.00,
        "Description": "Concentrated perfume oil with deep earthy and spicy tones.",
        "ImageURL": "assets/images/midnight_attar.png",
        "FragranceNotes": ["Vetiver", "Clove", "Sandalwood"],
        "Category": "oriental",
        "Gender": "men",
        "Rating": 4.8,
        "Reviews": 450,
        "Badge": "ATTAR"
    }
]

# API Endpoints
@app.get("/products")
async def get_products():
    return [
        {
            "id": p["ID"],
            "Name": p["Name"],
            "Price": p["Price"],
            "Description": p["Description"],
            "ImageURL": p["ImageURL"],
            "Category": p["Category"],
            "Gender": p["Gender"],
            "Rating": p["Rating"],
            "Reviews": p["Reviews"],
            "Badge": p["Badge"]
        }
        for p in PERFUMES
    ]

@app.post("/process-payment")
async def process_payment(payment: PaymentRequest):
    # Simulate a payment processing delay
    await asyncio.sleep(2)
    return {"status": "Payment Successful"}

@app.post("/chat")
async def chat_concierge(req: ChatRequest):
    msg = req.message.lower()
    
    if "fresh" in msg:
        response = "For a luminous and crisp profile, I recommend 'Blanc Essence'. It features Italian bergamot, white jasmine, and clean musk—perfect for a refreshing signature."
    elif "romantic" in msg:
        response = "For romance, 'Imperial Rose' is an exquisite choice. A majestic blend of Bulgarian Rose and dark cocoa that leaves an unforgettable, sensual trail."
    elif "material" in msg or "ingredients" in msg:
        response = "Our compositions feature Italian bergamot, hand-sourced cashmere accords, and rare natural resins. We source only the finest botanicals globally."
    elif "gift" in msg:
        response = "An elegant signature perfume makes the perfect gift. I highly recommend 'Golden Saffron' or 'Velvet Oud' for their universally sophisticated and luxurious appeal."
    else:
        response = "Welcome to the House of Noctara. Whether you prefer deep woody resins or luminous white florals, I am here to curate your personal fragrance wardrobe."
        
    # Simulate typing delay
    await asyncio.sleep(1)
    return {"response": response}

@app.post("/contact-submit")
async def contact_submit(req: ContactRequest):
    # In a real app, you would save this to a DB or send an email
    return {"message": "Consultation Request Received. A master perfumer will contact you shortly."}

# Mount static files to serve the frontend directly if needed
# This allows running the whole app from main.py without a separate HTTP server
app.mount("/", StaticFiles(directory=".", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port)
