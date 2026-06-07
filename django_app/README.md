# Django - Backend Orquestador

Backend Django que maneja autenticación, base de datos y orquestación entre React y FastAPI.

## Instalación

```bash
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Setup

```bash
python manage.py migrate
python manage.py runserver 8000
```

## API Endpoints

**Auth:**
- `POST /auth/register/` - Registrar usuario
- `POST /auth/login/` - Login (devuelve JWT)
- `POST /auth/token/refresh/` - Refrescar token

**Predicciones:**
- `POST /api/futbol/predecir/` - Predicción de fútbol
- `POST /api/emocional/predecir/` - Análisis emocional
- `GET /api/predictions/` - Historial del usuario
- `GET /api/predictions/<id>/` - Detalle de predicción

## Configuración

Edita `settings.py`:
- `ALLOWED_HOSTS` - Dominios permitidos
- `CORS_ALLOWED_ORIGINS` - URLs de frontend
- `DATABASES` - Configuración BD

## Usuario Admin

```bash
python manage.py createsuperuser
# Acceder en http://localhost:8000/admin
```