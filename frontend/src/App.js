import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Heart } from 'lucide-react';

const RecipeCard = ({ recipe, onDelete, onLike }) => (
  <div className="bg-white p-6 shadow-xl rounded-2xl border border-gray-100 transition duration-300 hover:shadow-2xl hover:scale-[1.01] flex flex-col">
    <h3 className="text-xl font-bold text-gray-800 mb-2 font-serif">{recipe.title}</h3>
    <p className="text-sm text-gray-600 mb-4 italic flex-grow">{recipe.description}</p>
    <div className="text-xs font-semibold text-indigo-700 bg-indigo-50 p-2 rounded-lg mb-4">
      <span className="text-gray-500">Ingredients:</span> {recipe.ingredients.substring(0, 70)}...
    </div>
    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onLike(recipe.id)}
          className="flex items-center text-sm px-3 py-1 rounded-full transition duration-150"
          aria-label={`Like ${recipe.title}`}
        >
          <Heart className={`w-4 h-4 mr-1 ${recipe.isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500 hover:fill-red-500'}`} />
          <span className="text-gray-600 font-medium">{recipe.likes}</span>
        </button>
      </div>
      <button
        onClick={() => onDelete(recipe.id)}
        className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition duration-150"
        aria-label={`Delete ${recipe.title}`}
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  </div>
);

const RecipeForm = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !ingredients) return;

    onAdd({ title, description, ingredients });
    setTitle('');
    setDescription('');
    setIngredients('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-xl space-y-4 border border-indigo-100">
      <h2 className="text-2xl font-bold text-indigo-800 font-serif">Submit a New Recipe</h2>
      <input
        type="text"
        placeholder="Recipe Title (e.g., Simple Marinara)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        required
      />
      <textarea
        placeholder="Short Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        rows="2"
      />
      <textarea
        placeholder="Ingredients (comma-separated list)"
        value={ingredients}
        onChange={(e) => setIngredients(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
        rows="3"
        required
      />
      <button
        type="submit"
        className="w-full flex items-center justify-center bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition duration-300 shadow-md hover:shadow-lg"
      >
        <Plus className="w-5 h-5 mr-2" />
        Share Recipe
      </button>
    </form>
  );
};

const App = () => {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // API Base URL - will use Docker service name
  const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  // Fetch recipes from FastAPI backend
  const fetchRecipes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log('🔄 Fetching recipes from FastAPI backend...');
      const response = await fetch(`${API_BASE}/api/v1/recipes`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      console.log('✅ Recipes loaded:', data);
      setRecipes(data);
    } catch (e) {
      console.error('❌ Failed to fetch recipes:', e);
      setError(`Failed to load recipes: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Add a new recipe
  const handleAddRecipe = async (newRecipe) => {
    setError(null);
    try {
      console.log('➕ Adding new recipe:', newRecipe);
      const response = await fetch(`${API_BASE}/api/v1/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newRecipe),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const savedRecipe = await response.json();
      console.log('✅ Recipe added:', savedRecipe);
      setRecipes(prev => [...prev, savedRecipe]);
    } catch (e) {
      console.error('❌ Failed to add recipe:', e);
      setError(`Failed to add recipe: ${e.message}`);
    }
  };

  // Delete a recipe
  const handleDeleteRecipe = async (id) => {
    const confirmation = window.prompt("Type 'DELETE' to confirm removal of this recipe:");
    if (confirmation !== 'DELETE') return;

    setError(null);
    try {
      console.log('🗑️ Deleting recipe:', id);
      const response = await fetch(`${API_BASE}/api/v1/recipes/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      console.log('✅ Recipe deleted');
      setRecipes(prev => prev.filter(r => r.id !== id));
    } catch (e) {
      console.error('❌ Failed to delete recipe:', e);
      setError(`Failed to delete recipe: ${e.message}`);
    }
  };

  // Like a recipe
  const handleLikeRecipe = async (id) => {
    setError(null);

    // Optimistic UI update
    setRecipes(prev =>
      prev.map(r => r.id === id ? {
        ...r,
        isLiked: !r.isLiked,
        likes: r.isLiked ? r.likes - 1 : r.likes + 1
      } : r)
    );

    try {
      console.log('❤️ Liking recipe:', id);
      const response = await fetch(`${API_BASE}/api/v1/recipes/${id}/like`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const updatedRecipe = await response.json();
      console.log('✅ Recipe liked:', updatedRecipe);

      // Update with server response
      setRecipes(prev =>
        prev.map(r => r.id === id ? updatedRecipe : r)
      );
    } catch (e) {
      console.error('❌ Failed to like recipe:', e);
      setError(`Failed to like recipe: ${e.message}`);

      // Rollback optimistic update
      setRecipes(prev =>
        prev.map(r => r.id === id ? {
          ...r,
          isLiked: !r.isLiked,
          likes: r.isLiked ? r.likes + 1 : r.likes - 1
        } : r)
      );
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-sans">
      <header className="text-center mb-10">
        <h1 className="text-5xl font-extrabold text-indigo-900 mb-2 font-serif">
          Community Cookbook
        </h1>
        <p className="text-xl text-gray-600 font-light">
          Share your favorite recipes with the community! 🍳
        </p>
        {error && (
          <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg border border-red-300 font-medium">
            {error}
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar Form */}
        <div className="lg:col-span-1">
          <RecipeForm onAdd={handleAddRecipe} />
        </div>

        {/* Recipe List */}
        <div className="lg:col-span-2">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 font-serif">
            Latest Shared Recipes ({recipes.length})
          </h2>
          {isLoading ? (
            <div className="text-center p-10 text-gray-500">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              Loading recipes from FastAPI backend...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recipes.length > 0 ? (
                recipes.map(recipe => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onDelete={handleDeleteRecipe}
                    onLike={handleLikeRecipe}
                  />
                ))
              ) : (
                <div className="md:col-span-2 text-center p-10 bg-white rounded-xl shadow-inner text-gray-500">
                  No recipes found. Be the first to share one! 🍽️
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;