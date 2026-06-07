from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from src.routers import rutas_futbol, rutas_sentimientos
from src.config.model_loader import cargar_modelos

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Al iniciar la app cargara los modelos
    cargar_modelos()
    # Al cerarr la app no habra nada
    yield

# app
app = FastAPI(
    title = "Portafolio ML API",
    description = "API de predicciones de partidos de futbol y diario emocional",
    version = "0.0.1",
    lifespan=lifespan
)

# CORS: permite peticiones desde Django y React
app.add_middleware(
    CORSMiddleware,
    allow_origins = [
        "http://localhost:8000", # Django
        "http://localhost:5173"  # React
    ],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"]
)

# rutas
app.include_router(rutas_futbol.router, prefix="/api/futbol", tags=["Futbol"])
app.include_router(rutas_sentimientos.router, prefix="/api/sentimientos", tags=["Sentimientos"])

@app.get("/")
def health_check():
    return {"status": "ok", "msg": "API ML corriendo"}