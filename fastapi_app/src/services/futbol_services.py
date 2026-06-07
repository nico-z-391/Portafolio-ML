import requests
import pandas as pd
from pathlib import Path
from datetime import date
import numpy as np
from src.schemas.futbol import FutbolInput, FutbolOutput

# Dataset de equipos
DATA_PATH = Path(__file__).parent.parent / "models" / "datos_prdi_temp.csv"
df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])

# Sedes WC 2026
SEDES_WC2026 = {
    "Ciudad de Mexico": {"lat": 19.4042, "lon": -99.1503, "elevation": 2240},
    "Monterrey": {"lat": 25.6866, "lon": -100.3161, "elevation": 538},
    "Guadalajara": {"lat": 20.6892, "lon": -103.1944, "elevation": 1566},
    "Toronto": {"lat": 43.6335, "lon": -79.4192, "elevation": 76},
    "Vancouver": {"lat": 49.2768, "lon": -123.1118, "elevation": 11},
    "Atlanta": {"lat": 33.7554, "lon": -84.4009, "elevation": 280},
    "Boston": {"lat": 42.0909, "lon": -71.2643, "elevation": 4},
    "Dallas": {"lat": 32.7480, "lon": -97.0930, "elevation": 183},
    "Houston": {"lat": 29.6847, "lon": -95.4107, "elevation": 12},
    "Kansas City": {"lat": 39.0489, "lon": -94.4839, "elevation": 243},
    "Los Angeles": {"lat": 33.9534, "lon": -118.3392, "elevation": 76},
    "Miami": {"lat": 25.9580, "lon": -80.2389, "elevation": 4},
    "Nueva York": {"lat": 40.8135, "lon": -74.0745, "elevation": 10},
    "Filadelfia": {"lat": 39.9008, "lon": -75.1674, "elevation": 10},
    "San Francisco": {"lat": 37.4032, "lon": -121.9694, "elevation": 7},
    "Seattle": {"lat": 47.5952, "lon": -122.3316, "elevation": 4},
}

def obtener_clima(lat, lon, fecha):
    try:
        url = (
            f"https://archive-api.open-meteo.com/v1/archive?"
            f"latitude={lat}&longitude={lon}"
            f"&start_date={fecha}&end_date={fecha}"
            f"&daily=temperature_2m_mean,precipitation_sum,windspeed_10m_max"
            f"&hourly=relative_humidity_2m"
            f"&timezone=auto"
        )
        resp = requests.get(url, timeout=15)
        data = resp.json()
        tavg = data.get("daily", {}).get("temperature_2m_mean", [None])[0]
        prcp = data.get("daily", {}).get("precipitation_sum", [None])[0]
        wspd = data.get("daily", {}).get("windspeed_10m_max", [None])[0]
        rhum = float(sum(data.get("hourly", {}).get("relative_humidity_2m", [0])) / len(data.get("hourly", {}).get("relative_humidity_2m", [1])))
        return tavg, prcp, wspd, rhum
    except:
        return None, None, None, None

def obtener_datos_equipos(equipo, es_local = True):
    # buscamos ultimos partidos de los equipos
    if es_local:
        partidos = df[df['home_team'] == equipo].sort_values('date')
    else:
        partidos = df[df['away_team'] == equipo].sort_values('date')
    
    if partidos.empty:
        return None
    
    ultimo = partidos.iloc[-1] # guarda la ultima fila del dataframe, es decir, el partido mas reciente (iloc[-1] = el -1 es el ultimo elemento)

    if es_local:
        return {
            'elo': ultimo['home_elo'],
            'form_l5': ultimo['home_form_l5'],
            'goals_scored_l5': ultimo['home_avg_goals_scored_l5'],
            'goals_conceded_l5': ultimo['home_avg_goals_conceded_l5'],
            'goals_scored_l10': ultimo['home_avg_goals_scored_l10'],
            'goals_conceded_l10': ultimo['home_avg_goals_conceded_l10'],
        }
    else:
        return {
            'elo': ultimo['away_elo'],
            'form_l5': ultimo['away_form_l5'],
            'goals_scored_l5': ultimo['away_avg_goals_scored_l5'],
            'goals_conceded_l5': ultimo['away_avg_goals_conceded_l5'],
            'goals_scored_l10': ultimo['away_avg_goals_scored_l10'],
            'goals_conceded_l10': ultimo['away_avg_goals_conceded_l10'],
        }

def categorizar_torneo(torneo):
    if torneo in ['FIFA World Cup', 'Confederations Cup']:
        return 'FIFA_WC'
    elif torneo in ['FIFA World Cup qualification']:
        return 'FIFA_WC_qual'
    elif torneo in ['UEFA Euro', 'UEFA Nations League']:
        return 'UEFA_major'
    elif torneo in ['UEFA Euro qualification']:
        return 'UEFA_qual'
    elif torneo in ['Copa América', 'Copa América qualification']:
        return 'CONMEBOL_major'
    elif torneo in ['Gold Cup', 'CONCACAF Nations League', 'CONCACAF Nations League qualification', 'Gold Cup qualification']:
        return 'CONCACAF_major'
    elif torneo in ['African Cup of Nations', 'African Cup of Nations qualification']:
        return 'CAF_major'
    elif torneo in ['AFC Asian Cup', 'AFC Asian Cup qualification', 'AFC Challenge Cup', 'AFC Challenge Cup qualification']:
        return 'AFC_major'
    elif torneo in ['Oceania Nations Cup', 'Oceania Nations Cup qualification']:
        return 'OFC_major'
    elif torneo == 'Friendly':
        return 'Friendly'
    else:
        return 'Other'

def predecir(payload: FutbolInput, modelos: dict) -> FutbolOutput:
    # Pipeline completo de predicción de partidos
    
    # 1. Obtener info de la sede
    sede_info = SEDES_WC2026[payload.sede]
    lat, lon, elevation = sede_info["lat"], sede_info["lon"], sede_info["elevation"]
    
    # 2. Obtener clima
    tavg, prcp, wspd, rhum = obtener_clima(lat, lon, payload.fecha)
    
    # Fallback si la API falla
    tavg = float(tavg) if tavg is not None else float(df["tavg"].mean())
    prcp = float(prcp) if prcp is not None else float(df["prcp"].mean())
    wspd = float(wspd) if wspd is not None else float(df["wspd"].mean())
    rhum = float(rhum) if rhum is not None else float(df["rhum"].mean())
    
    # 3. Obtener datos de equipos
    home_data = obtener_datos_equipos(payload.home_team, es_local=True)
    away_data = obtener_datos_equipos(payload.away_team, es_local=False)
    
    if not home_data or not away_data:
        raise ValueError(f"No se encontraron datos para '{payload.home_team}' o '{payload.away_team}'")
    
    # 4. Calcular features derivadas
    elo_diff = home_data["elo"] - away_data["elo"]
    expected_result = 1 / (1 + 10 ** (-elo_diff / 400))
    elo_similarity = 1 / (abs(elo_diff) + 1)
    form_similarity = 1 / (abs(home_data["form_l5"] - away_data["form_l5"]) + 1)
    goals_similarity = 1 / (abs(home_data["goals_scored_l5"] - away_data["goals_scored_l5"]) + 1)
    expected_goals_home = home_data["goals_scored_l5"] - away_data["goals_conceded_l5"]
    expected_goals_away = away_data["goals_scored_l5"] - home_data["goals_conceded_l5"]
    
    # 5. H2H (historial entre equipos)
    h2h = df[
        ((df["home_team"] == payload.home_team) & (df["away_team"] == payload.away_team)) |
        ((df["home_team"] == payload.away_team) & (df["away_team"] == payload.home_team))
    ]
    if not h2h.empty:
        h2h_home = h2h.apply(
            lambda r: r["home_score"] if r["home_team"] == payload.home_team else r["away_score"], axis=1
        ).mean()
        h2h_away = h2h.apply(
            lambda r: r["away_score"] if r["home_team"] == payload.home_team else r["home_score"], axis=1
        ).mean()
    else:
        h2h_home = home_data["goals_scored_l5"]
        h2h_away = away_data["goals_scored_l5"]
    
    # 6. Torneo encoding (one-hot)
    tournament_cat = categorizar_torneo(payload.tournament)
    torneos = ["CAF_major", "CONCACAF_major", "CONMEBOL_major", "FIFA_WC",
               "FIFA_WC_qual", "Friendly", "OFC_major", "Other", "UEFA_major", "UEFA_qual"]
    torneo_enc = {f"tournament_cat_{t}": 1 if tournament_cat == t else 0 for t in torneos}
    
    # 7. Construir vector de features
    features = {
        "neutral": int(payload.neutral),
        "home_elo": home_data["elo"],
        "away_elo": away_data["elo"],
        "elo_diff": elo_diff,
        "expected_result": expected_result,
        "home_form_l5": home_data["form_l5"],
        "away_form_l5": away_data["form_l5"],
        "tavg": tavg,
        "wspd": wspd,
        "prcp": prcp,
        "elevation": elevation,
        "rhum": rhum,
        "home_avg_goals_scored_l5": home_data["goals_scored_l5"],
        "home_avg_goals_conceded_l5": home_data["goals_conceded_l5"],
        "away_avg_goals_scored_l5": away_data["goals_scored_l5"],
        "away_avg_goals_conceded_l5": away_data["goals_conceded_l5"],
        "expected_goals_home": expected_goals_home,
        "expected_goals_away": expected_goals_away,
        "home_avg_goals_scored_l10": home_data["goals_scored_l10"],
        "home_avg_goals_conceded_l10": home_data["goals_conceded_l10"],
        "away_avg_goals_scored_l10": away_data["goals_scored_l10"],
        "away_avg_goals_conceded_l10": away_data["goals_conceded_l10"],
        "h2h_home_goals": h2h_home,
        "h2h_away_goals": h2h_away,
        "elo_similarity": elo_similarity,
        "form_similarity": form_similarity,
        "goals_similarity": goals_similarity,
        **torneo_enc,
    }
    
    X = pd.DataFrame([features])

    # 8. Predicciones con los 3 modelos
    rf_draw = modelos["rf_draw"]
    rf_winner = modelos["rf_winner"]
    lgbm = modelos["lgbm"]
    
    # Empates
    proba_draw = rf_draw.predict_proba(X)[0]
    idx_draw = list(rf_draw.classes_).index("draw")
    prob_empate = proba_draw[idx_draw]
    
    # Ganador
    proba_winner = rf_winner.predict_proba(X)[0]
    idx_home = list(rf_winner.classes_).index("home_win")
    idx_away = list(rf_winner.classes_).index("away_win")
    prob_home_winner = proba_winner[idx_home]
    prob_away_winner = proba_winner[idx_away]
    
    # Combinar probabilidades
    prob_home = (1 - prob_empate) * prob_home_winner
    prob_away = (1 - prob_empate) * prob_away_winner
    
    # Normalizar para que sumen 100%
    total = prob_home + prob_empate + prob_away
    prob_home = round(prob_home / total * 100, 1)
    prob_empate = round(prob_empate / total * 100, 1)
    prob_away = round(prob_away / total * 100, 1)
    
    # Goles
    goles = lgbm.predict(X)[0]
    home_goals = max(0, round(goles[0]))
    away_goals = max(0, round(goles[1]))
    
    # 9. Retornar resultado
    return FutbolOutput(
        home_team=payload.home_team,
        away_team=payload.away_team,
        sede=payload.sede,
        fecha=payload.fecha,
        tournament=payload.tournament,
        probabilidades={
            "home_win": prob_home,
            "draw": prob_empate,
            "away_win": prob_away,
        },
        goles_estimados={"home": home_goals, "away": away_goals},
        clima={"tavg": tavg, "prcp": prcp, "wspd": wspd, "rhum": rhum, "elevation": elevation},
    )