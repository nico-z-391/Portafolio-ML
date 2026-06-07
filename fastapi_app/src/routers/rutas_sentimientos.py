import time
import logging
from fastapi import APIRouter, HTTPException
from src.schemas.sentimientos import SentimientosInput, SentimientosOutput
from src.services import emocional_services
from src.config.model_loader import get_modelos_emocional

# asignara un nombre al registrador con el nombre recuperado del objeto registrador()logger
# esta forma ayuda a saber que archivo u objeto genero cada respuesta
logger = logging.getLogger(__name__)
router = APIRouter()

# RUTAS
@router.post("/predecir", response_model=SentimientosOutput)
def predecir_emocional(payload: SentimientosInput):
    # Analizara el texto del diario emocional
    try:
        start = time.time()
        resultado = emocional_services.predecir(payload, get_modelos_emocional())
        ms = round((time.time() - start) * 1000)
        logger.info(f'Prediccion de diario emocional OK - {ms} ms')
        return resultado
    except Exception as e:
        logger.error(f'Error: {e}')
        return HTTPException(status_code=500, detail='ha habido un error, intentelo más tarde')

@router.get("/opciones")
def opciones_formulario():
    # Retrona las opciones validas del formulario
    return {
        "days_indoors": {
            0: "Salgo siempre",
            1: "1-14 días en casa",
            2: "15-30 días en casa",
            3: "31-60 días en casa",
            4: "Más de 2 meses en casa",
        },
        "growing_stress": {0: "No", 1: "Tal vez", 2: "Sí"},
        "mood_swings": {0: "Bajo", 1: "Medio", 2: "Alto"},
        "coping_struggles": {0: "No", 1: "Sí"},
        "work_interest": {0: "No", 1: "Tal vez", 2: "Sí"},
        "social_weakness": {0: "No", 1: "Tal vez", 2: "Sí"},
    }