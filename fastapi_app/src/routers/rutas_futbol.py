import time
import logging
from fastapi import APIRouter, HTTPException
from src.schemas.futbol import FutbolInput, FutbolOutput
from src.services import futbol_services
from src.config.model_loader import get_modelos_futbol

logger = logging.getLogger(__name__)
router = APIRouter()

# RUTAS
@router.post("/predecir", response_model=FutbolOutput)
def predecir_partido(payload: FutbolInput):
    # Predice el resultado de un partido de futbol
    try:
        start = time.time()
        resultado = futbol_services.predecir(payload, get_modelos_futbol())
        ms = round((time.time() - start) *1000)
        logger.info(f'Predicción de futbol OK - {ms} ms')
        return resultado
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="ha habido un error, intentelo más tarde")

@router.get("/sedes")
def listar_sedes():
    # Retorna las sedes disponibles
    from src.services.futbol_services import SEDES_WC2026
    return {"sedes": list(SEDES_WC2026.keys())}

@router.get("/torneos")
def listar_torneos():
    # Retorna los torneos validos
    torneos = [
        "FIFA World Cup", "Confederations Cup", "FIFA World Cup qualification",
        "UEFA Euro", "UEFA Nations League", "UEFA Euro qualification",
        "Copa América", "Copa América qualification",
        "Gold Cup", "CONCACAF Nations League", "CONCACAF Nations League qualification",
        "African Cup of Nations", "African Cup of Nations qualification",
        "AFC Asian Cup", "Oceania Nations Cup", "Friendly", "Other",
    ]

    return {"torneos": torneos}

@router.get("/equipos")
def listar_equipos():
    # Retorna los equipos disponibles en el modelo
    from src.services.futbol_services import df
    equipos = sorted(set(df["home_team"].unique().tolist() + df["away_team"].unique().tolist()))
    return {"equipos": equipos}