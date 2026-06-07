from pydantic import BaseModel, Field
from typing import Literal
from datetime import date

# valores que recibe el modelo de futbol
class FutbolInput(BaseModel):
    home_team: str
    away_team: str
    tournament: Literal[
        "FIFA World Cup", "Confederations Cup", "FIFA World Cup qualification",
        "UEFA Euro", "UEFA Nations League", "UEFA Euro qualification",
        "Copa América", "Copa América qualification",
        "Gold Cup", "CONCACAF Nations League", "CONCACAF Nations League qualification",
        "African Cup of Nations", "African Cup of Nations qualification",
        "AFC Asian Cup", "Oceania Nations Cup", "Friendly", "Other",
    ]
    neutral: bool
    sede: Literal[
        "Ciudad de Mexico", "Monterrey", "Guadalajara",
        "Toronto", "Vancouver", "Atlanta", "Boston", "Dallas", "Houston",
        "Kansas City", "Los Angeles", "Miami", "Nueva York", "Filadelfia",
        "San Francisco", "Seattle",
    ]
    fecha: date  # ← valida automáticamente que sea YYYY-MM-DD válida

# valores que devuelve el endpoint
class FutbolOutput(BaseModel):
    home_team: str
    away_team: str
    sede: str
    fecha: date
    tournament: str
    probabilidades: dict
    goles_estimados: dict
    clima: dict