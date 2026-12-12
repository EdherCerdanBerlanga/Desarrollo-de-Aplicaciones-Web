# Plataforma de Eventos Académicos Universitarios

Aplicación web (React) para gestionar conferencias, talleres y seminarios, con una API REST de apoyo (Node + Express).
Proyecto de la Evaluación Final — Ingeniería Web.

## Estructura

```
eventos-universitarios/
├── client/          # Frontend React + Vite
│   ├── src/
│   │   ├── components/   # Componentes reutilizables (Navbar, EventoCard, EventoForm, ...)
│   │   ├── pages/        # Pantallas enlazadas a rutas (React Router)
│   │   ├── services/     # Acceso a la API con Axios
│   │   ├── hooks/        # useFetch, useDebounce
│   │   ├── utils/        # validaciones, formatos, manejo de errores
│   │   └── __tests__/    # Jest + React Testing Library
│   └── cypress/e2e/      # Pruebas funcionales (opcional)
├── server/          # API REST (Express, persistencia en JSON)
│   ├── src/ (app.js, store.js, validators.js, server.js)
│   └── test/        # node:test sobre la lógica de negocio
└── docs/            # Documento técnico (PDF) y su generador
```

## Requisitos
Node.js 18 o superior.

## Puesta en marcha

```bash
# 1) API (puerto 4000)
cd server
npm install
npm start

# 2) Cliente (puerto 5173), en otra terminal
cd client
npm install
npm run dev
```
Abra http://localhost:5173. Vite reenvía `/api/*` hacia `http://localhost:4000`.

## Pruebas

```bash
cd client
npm test                 # Jest + React Testing Library
npm run test:coverage    # con informe de cobertura
npm run cypress:run      # e2e (requiere API y cliente levantados)

cd ../server
npm test                 # lógica de negocio de la API
```

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | /api/eventos?q=&tipo= | Lista y busca eventos |
| GET | /api/eventos/:id | Detalle de un evento |
| POST | /api/eventos | Crea un evento |
| PUT | /api/eventos/:id | Actualiza un evento |
| DELETE | /api/eventos/:id | Elimina un evento (y sus inscripciones) |
| GET | /api/eventos/:id/inscripciones | Participantes inscritos |
| POST | /api/eventos/:id/inscripciones | Inscribe `{ participanteId }` |
| DELETE | /api/eventos/:id/inscripciones/:participanteId | Cancela inscripción |
| GET/POST | /api/participantes | Lista (`?q=`) / crea |
| GET/PUT/DELETE | /api/participantes/:id | Consulta / actualiza / elimina |
| GET | /api/participantes/:id/eventos | Eventos de un participante |

Reglas de negocio: correo único por participante, sin inscripciones duplicadas, el cupo no se puede exceder
ni reducirse por debajo de los inscritos. Errores con formato `{ "message": "...", "errors": { campo: "..." } }`.

## Flujo de trabajo en GitHub (sugerido)
- Rama `main` protegida; una rama por funcionalidad (`feature/eventos-crud`, `feature/inscripciones`, `feature/tests`).
- Commits pequeños y descriptivos (`feat:`, `fix:`, `test:`, `docs:`); un Pull Request por funcionalidad con revisión de un compañero.
- Cada integrante debe tener commits propios: el historial es parte de la evaluación.
