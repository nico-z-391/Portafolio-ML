# React - Frontend

Frontend React con Tailwind CSS que consume APIs de Django y FastAPI.

## Instalación

```bash
npm install
```

## Ejecutar

```bash
npm run dev
# http://localhost:5173
```

## Estructura
```
src/
├── components/     # Navbar, ProtectedRoute
├── pages/          # Login, Register, Dashboard, Predicciones, Historial
├── context/        # AuthContext con JWT
├── types/          # Interfaces TypeScript
└── main.tsx
```

## Features

- **Autenticación:** Login/Register con JWT
- **Refresh automático:** Token se renueva cada 4 minutos
- **Rutas protegidas:** Solo usuarios autenticados
- **Predicciones:** Fútbol y emocional en tiempo real
- **Historial:** Clickeable con detalles completos
- **Dashboard:** Resumen de estadísticas
- **Diseño:** Tailwind CSS responsive

## Configuración

Backend URLs en los componentes:
```typescript
http://127.0.0.1:8000  // Django
http://127.0.0.1:3000  // FastAPI
```

## Build

```bash
npm run build
# dist/ contiene archivos para producción
```

## Dependencias Principales

- react-router-dom: Navegación
- axios: HTTP requests (opcional)
- tailwindcss: Estilos