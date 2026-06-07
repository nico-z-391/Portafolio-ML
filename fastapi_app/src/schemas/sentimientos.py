from pydantic import BaseModel, Field
from typing import Literal

# valores que recibe el modelo de emociones
# Literal valida que sean solo ciertos valores, si envian otros distintos se rechaza automaticamente la solicitud
class SentimientosInput(BaseModel):
    texto: str
    days_indoors: Literal[0, 1, 2, 3, 4]
    growing_stress: Literal[0, 1, 2]
    mood_swings: Literal[0, 1, 2]
    coping_struggles: Literal[0, 1]
    work_interest: Literal[0, 1, 2]
    social_weakness: Literal[0, 1, 2]
    # lat = los detecta por ip automaticamente 
    # lon = los detecta por ip automaticamente 

# valores que devuelve el endpoint
class SentimientosOutput(BaseModel):
    ciudad: str
    emocion: str
    bienestar: str
    bienestar_score: int
    frase_motivacional: str
    clima: dict