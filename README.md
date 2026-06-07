# ML Portafolio - Full Stack

Portafolio full-stack con dos modelos de Machine Learning y dos modelos de redes neuronales integrados: predictor de resultados de fútbol y analizador emocional con datos climáticos.

## Arquitectura
```
React (Frontend)
        ↓
Django (Orquestador + Auth JWT)
        ↓
FastAPI (Modelos ML)
        ↓
SQLite (Base de datos)
```

## Stack Tecnológico

**Frontend:**
- React 19 + TypeScript
- Tailwind CSS
- React Router
- Axios

**Backend:**
- Django + Django REST Framework
- FastAPI
- JWT Authentication
- SQLite (desarrollo)

**ML:**
- PyTorch (redes neuronales)
- LightGBM (predicción de goles)
- Scikit-learn (preprocessing)

## Features

✅ Autenticación JWT con refresh automático
✅ Predictor de fútbol (probabilidades + goles estimados)
✅ Analizador emocional (emoción + bienestar)
✅ Historial de predicciones persistente
✅ Dashboard con estadísticas
✅ Rutas protegidas
✅ Diseño responsivo con Tailwind

## Instalación y Setup

### 1. FastAPI
```bash
cd fastapi_app
pip install -r requirements.txt
python main.py
# http://localhost:3000
```

### 2. Django
```bash
cd django_app
pip install -r requirements.txt
python manage.py runserver 8000
# http://localhost:8000
```

### 3. React
```bash
cd react_app
npm install
npm run dev
# http://localhost:5173
```

## Modelos ML

**Fútbol:**
- Random Forest para probabilidades
- LightGBM para predicción de goles
- ELO ratings + clima + historial H2H

**Diario Emocional:**
- MLP con TF-IDF para clasificación de emociones
- MLP para scoring de bienestar
- Integración con APIs de clima y quotes motivacionales

## Autor

Nicolás Zúñiga - [GitHub](https://github.com/nico-z-391)