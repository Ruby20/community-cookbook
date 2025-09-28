# backend/test.py - Super simple test
print("Backend container is working!")
print("Python version:")
import sys
print(sys.version)

try:
    import fastapi
    print("FastAPI imported successfully")
except ImportError as e:
    print(f"FastAPI import failed: {e}")

print("Test completed!")