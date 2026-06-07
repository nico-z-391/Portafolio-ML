import torch
import numpy as np
import requests
from datetime import date
from deep_translator import GoogleTranslator
from src.schemas.sentimientos import SentimientosInput, SentimientosOutput

def ubicacion_por_ip():
    # detecta ubicacion aproximada por ip
    try:
        resp = requests.get("http://ip-api.com/json/", timeout=10)
        data = resp.json()
        return data["lat"], data["lon"], data["city"]
    except:
        # si falla mostramos Santiago por defecto
        return -33.4489, -70.6693, "Santiago"

def get_clima(lat, lon, fecha):
    # Obtiene datos climáticos de Open-Meteo
    try:
        url = "https://archive-api.open-meteo.com/v1/archive"
        params = {
            "latitude": lat,
            "longitude": lon,
            "start_date": str(fecha),
            "end_date": str(fecha),
            "daily": [
                "temperature_2m_max",
                "temperature_2m_min",
                "precipitation_sum",
                "sunshine_duration",
                "cloudcover_mean",
            ],
            "timezone": "auto",
        }
        resp = requests.get(url, params=params, timeout=15)
        if resp.status_code != 200:
            return None
        daily = resp.json()["daily"]
        return {
            "temperature_max": daily["temperature_2m_max"][0],
            "temperature_min": daily["temperature_2m_min"][0],
            "precipitation": daily["precipitation_sum"][0],
            "sunshine_hours": round(daily["sunshine_duration"][0] / 3600, 2),
            "cloudcover": daily["cloudcover_mean"][0],
        }
    except:
        return None

def get_frase_motivacional():
    # Obtiene frase de ZenQuotes y traduce a español
    try:
        resp = requests.get("https://zenquotes.io/api/random", timeout=10)
        data = resp.json()
        frase = f'"{data[0]["q"]}" — {data[0]["a"]}'
        return GoogleTranslator(source="en", target="es").translate(frase)
    except:
        return "\"Cada día es una nueva oportunidad para crecer.\" — Anónimo"

def predecir(payload: SentimientosInput, modelos: dict) -> SentimientosOutput:
    # FLujo completo del diario emocional
    
    # 1. Traducir texto al inglés
    texto_en = GoogleTranslator(source="auto", target="en").translate(payload.texto)
    
    # 2. Ubicación
    lat, lon, ciudad = ubicacion_por_ip()
    
    # 3. Clima de hoy
    fecha_hoy = date.today()
    clima = get_clima(lat, lon, fecha_hoy)
    
    if clima is None:
        # si no entrega datos la api, se muestran datos por defecto
        clima = {
            "temperature_max": 20.0,
            "temperature_min": 12.0,
            "precipitation": 0.0,
            "sunshine_hours": 6.0,
            "cloudcover": 50.0,
        }
    
    # 4. Predicción de emoción (Sentimientos)
    vectorizer = modelos["vectorizer"]
    le = modelos["label_encoder"]
    modelo_sent = modelos["modelo_sentimientos"]
    
    texto_tfidf = vectorizer.transform([texto_en])
    texto_tensor = torch.FloatTensor(texto_tfidf.toarray())
    
    with torch.no_grad():
        prediccion = modelo_sent(texto_tensor)
        _, clase = torch.max(prediccion, 1)
    emocion = le.inverse_transform(clase.numpy())[0]

        # 5. Predicción de bienestar (MLP)
    scaler = modelos["scaler"]
    modelo_bienest = modelos["modelo_bienestar"]
    
    cols_clima = np.array([[
        clima["temperature_max"],
        clima["temperature_min"],
        clima["precipitation"],
        clima["sunshine_hours"],
        clima["cloudcover"],
    ]])
    clima_scaled = scaler.transform(cols_clima)[0]
    
    features = [
        0, 0,                        # self_employed, family_history
        payload.days_indoors,        # Days_Indoors
        payload.growing_stress,      # Growing_Stress
        0, 0,                        # Changes_Habits, Mental_Health_History
        payload.mood_swings,         # Mood_Swings
        payload.coping_struggles,    # Coping_Struggles
        payload.work_interest,       # Work_Interest
        payload.social_weakness,     # Social_Weakness
        0,                           # mental_health_interview
        0, 0,                        # Gender_Female, Gender_Male
        0, 0, 0, 0, 0,               # Ocupaciones (5)
        clima_scaled[0],             # temperature_max escalado
        clima_scaled[1],             # temperature_min escalado
        clima_scaled[2],             # precipitation escalado
        clima_scaled[3],             # sunshine_hours escalado
        clima_scaled[4],             # cloudcover escalado
    ]
    
    features_tensor = torch.FloatTensor(np.array(features).reshape(1, -1))
    
    with torch.no_grad():
        pred_bienestar = modelo_bienest(features_tensor)
        _, clase_bienest = torch.max(pred_bienestar, 1)
    bienestar_score = clase_bienest.item()
    bienestar_texto = {0: "Bajo", 1: "Bueno"}[bienestar_score]
    
    # 6. Frase motivacional
    frase = get_frase_motivacional()
    
    # 7. Return
    return SentimientosOutput(
        ciudad=ciudad,
        emocion=emocion,
        bienestar=bienestar_texto,
        bienestar_score=bienestar_score,
        frase_motivacional=frase,
        clima=clima,
    )
