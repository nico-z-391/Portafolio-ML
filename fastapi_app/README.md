# FastAPI - Modelos ML

Servidor FastAPI que expone dos modelos de Machine Learning y dos modelos de redes neuronales: predictor de fútbol y analizador emocional.

## Instalación

```bash
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Ejecutar

```bash
python main.py
# Swagger UI: http://localhost:8001/docs
```

## Modelos

**Fútbol** (`POST /api/futbol/predecir/`)
- Input: home_team, away_team, tournament, neutral, sede, fecha
- Output: probabilidades, goles estimados, clima

Requiere:
- `modelo_empates.pkl`
- `modelo_ganador.pkl`
- `modelo_regresion.pkl`
- `datos_prdi_temp.csv`

**Diario Emocional** (`POST /api/emocional/predecir/`)
- Input: texto, days_indoors, growing_stress, mood_swings, etc.
- Output: emoción, bienestar, frase motivacional, clima

Requiere:
- `modelo_sentimientos.pth`
- `modelo_mlp_bienestar.pth`
- `scaler_bienestar.pkl`
- `vectorizer_sentimientos.pkl`

## APIs Externas

- Open-Meteo: Clima
- ip-api: Geolocalización
- Google Translator: Traducción
- ZenQuotes: Frases motivacionales

## Variables de Entorno
FASTAPI_PORT=3000