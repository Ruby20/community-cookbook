# backend/main.py - Updated to match your frontend expectations
import os
import time
import logging
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager

# Logging setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Pydantic Models
class RecipeBase(BaseModel):
    title: str
    description: Optional[str] = None
    ingredients: str

class RecipeInDB(RecipeBase):
    id: int
    likes: int = 0
    isLiked: bool = False

# Mock Database Store
MOCK_DB: List[RecipeInDB] = [
    RecipeInDB(id=1, title="Spicy Lentil Soup", description="A hearty and warming lentil soup with smoked paprika.", ingredients="Lentils, Vegetable Broth, Onion, Garlic, Smoked Paprika, Tomatoes.", likes=5),
    RecipeInDB(id=2, title="Overnight Oats", description="Simple breakfast prep with minimal effort.", ingredients="Oats, Milk, Chia Seeds, Maple Syrup, Berries.", likes=12),
]
current_id = 3

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Community Cookbook API starting up...")
    yield
    logger.info("📴 Community Cookbook API shutting down...")

app = FastAPI(
    title="Community Cookbook API",
    version="v1",
    description="Backend API for managing community-shared recipes",
    lifespan=lifespan
)

# CORS middleware to allow frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes matching your frontend expectations
@app.get("/")
def read_root():
    return {"message": "Community Cookbook API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "Community Cookbook API"}

@app.get("/api/v1/recipes", response_model=List[RecipeInDB])
async def get_recipes():
    """Get all recipes"""
    logger.info(f"📖 Fetching {len(MOCK_DB)} recipes")
    return MOCK_DB

@app.post("/api/v1/recipes", response_model=RecipeInDB, status_code=201)
async def create_recipe(recipe: RecipeBase):
    """Create a new recipe"""
    global current_id
    new_recipe = RecipeInDB(
        id=current_id,
        title=recipe.title,
        description=recipe.description,
        ingredients=recipe.ingredients,
        likes=0,
        isLiked=False
    )
    MOCK_DB.append(new_recipe)
    current_id += 1
    logger.info(f"➕ Created new recipe: {recipe.title}")
    return new_recipe

@app.delete("/api/v1/recipes/{recipe_id}", status_code=204)
async def delete_recipe(recipe_id: int):
    """Delete a recipe by ID"""
    global MOCK_DB
    initial_length = len(MOCK_DB)
    MOCK_DB = [r for r in MOCK_DB if r.id != recipe_id]
    if len(MOCK_DB) == initial_length:
        raise HTTPException(status_code=404, detail="Recipe not found")
    logger.info(f"🗑️ Deleted recipe with ID: {recipe_id}")

@app.post("/api/v1/recipes/{recipe_id}/like", response_model=RecipeInDB)
async def like_recipe(recipe_id: int):
    """Toggle like on a recipe"""
    for recipe in MOCK_DB:
        if recipe.id == recipe_id:
            recipe.likes += 1
            # Toggle the isLiked status
            recipe.isLiked = not recipe.isLiked
            logger.info(f"❤️ Recipe {recipe_id} liked! New count: {recipe.likes}")
            return recipe
    raise HTTPException(status_code=404, detail="Recipe not found")

# Legacy endpoint for compatibility
@app.get("/recipes")
def get_recipes_legacy():
    return {"recipes": [{"id": r.id, "name": r.title, "author": "Community"} for r in MOCK_DB]}