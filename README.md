# ¿Quién se lanza esa?

Aplicación web multijugador en tiempo real inspirada en el humor y la cultura venezolana. Los participantes ingresan a salas privadas mediante código o enlace de invitación, votan de forma secreta en rondas cronometradas y revelan resultados con desglose de votos, comodines tácticos y tarjetas exportables para redes sociales.

Desarrollado por **Gabriel Marte** · **Sadbox Agency**.

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Variables de entorno](#variables-de-entorno)
- [Arquitectura](#arquitectura)
- [API HTTP y eventos Socket.io](#api-http-y-eventos-socketio)
- [Seguridad y límites operativos](#seguridad-y-límites-operativos)
- [Despliegue en Render](#despliegue-en-render)
- [Modelo de datos](#modelo-de-datos)
- [Privacidad, términos y contacto](#privacidad-términos-y-contacto)

---

## Características

- **Salas privadas en tiempo real:** creación de mesas con códigos únicos (`AREPA-XX`, `TEQUE-XX`, etc.), límite de hasta 32 jugadores por sala y enlaces directos (`/?sala=CODIGO`).
- **Reconexión resiliente:** recuperación de sesión mediante `sessionToken` ante recargas o microcortes, con ventana de gracia de `120s` antes de retirar al jugador de la sala.
- **Rondas con temporizador y auto-voto:** cada ronda dura `30s`; al agotarse el tiempo, el servidor asigna votos automáticos a quienes no votaron y revela el resultado.
- **Comodines (1 uso por partida):**
  - `⚡ x2`: duplica el peso del voto en la ronda actual.
  - `🛡️ Escudo`: descuenta 1 punto de penalización si el jugador resulta ganador en la ronda.
- **Cartas anónimas en sala:** los jugadores pueden añadir hasta 30 preguntas personalizadas por mesa durante la previa.
- **Reacciones en vivo y veredictos contextuales:** reacciones flotantes sincronizadas (`😂`, `🚩`, `💀`, `🍻`, `🔥`) y frases dinámicas según margen de victoria, empate o toque regional.
- **Audio y gráficos sin dependencias externas:** música y efectos sintetizados con **Web Audio API**, más generación de tarjetas PNG (`1080×1350`) mediante **Canvas API** listas para WhatsApp o Stories.

---

## Stack tecnológico

| Capa | Tecnología | Uso |
| :--- | :--- | :--- |
| Runtime | **Node.js** | Servidor HTTP y lógica de partidas en memoria |
| Web / API | **Express `^4.21.2`** | Archivos estáticos, health check y `/api/meta` |
| Tiempo real | **Socket.io `^4.8.1`** | Sincronización bidireccional de salas, votos y reacciones |
| Frontend | **HTML5 / CSS3 / JS** | Interfaz *mobile-first* orientada a clases |
| Audio y exportación | **Web Audio API + Canvas API** | Síntesis sonora y tarjetas PNG descargables |

---

## Estructura del proyecto

```text
quien-se-lanza-esa/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── server.js            # Servidor Express, seguridad HTTP/WS y motor GameEngine
├── data/
│   └── questions.js     # Categorías, mazo base de preguntas y fichas/avatares
└── public/
    ├── index.html       # Vistas de inicio, lobby, votación, resultados, podio y modales
    ├── styles.css       # Sistema visual, animaciones de entrada y diseño responsive
    └── app.js           # Cliente modular (GameApp, AudioController, ShareCardExporter, etc.)
```

---

## Instalación y ejecución local

### Requisitos
- **Node.js** v18 o superior (probado con Node.js v24)
- **npm**

### Pasos

```bash
git clone <URL_DEL_REPOSITORIO>
cd quien-se-lanza-esa
npm install
npm start
```

El servidor quedará disponible por defecto en `http://localhost:3000`.

---

## Variables de entorno

No se requiere archivo `.env` para correr en local. En producción puedes configurar:

| Variable | Por defecto | Descripción |
| :--- | :--- | :--- |
| `PORT` | `3000` | Puerto HTTP de escucha |
| `TRUST_PROXY_HOPS` | `1` | Saltos de proxy confiables para `X-Forwarded-For` y `X-Forwarded-Proto` |
| `ALLOWED_HOSTS` | *auto* | Lista CSV de hosts permitidos. En local permite `localhost` / `127.0.0.1`; en Render permite `.onrender.com` |
| `ALLOWED_ORIGINS` | *auto* | Lista CSV de orígenes permitidos para HTTP y Socket.io |
| `RENDER_EXTERNAL_HOSTNAME` | — | Inyectada automáticamente por Render para validar el host |
| `RENDER_EXTERNAL_URL` | — | Inyectada automáticamente por Render para validar el origen HTTPS |

---

## Arquitectura

### Backend (`server.js`)
- **`GameEngine`**: administra el ciclo de vida de las salas (`lobby` → `voting` → `results` → `podium`), barajado criptográfico, temporizadores de ronda y reconexión por `sessionToken`.
- **`SocketRateLimiter`**: limita la frecuencia de eventos por socket (`30` eventos / `5s`) y creación de salas por IP (`6` salas / `60s`).
- **`createApp()`**: configura cabeceras de seguridad, validación de `Host`/`Origin`, límite de JSON (`16kb`), estáticos y rutas `/health` y `/api/meta`.

### Frontend (`public/app.js`)
- **`GameApp`**: coordina el estado de sesión, renderizado de pantallas y comunicación con Socket.io.
- **`StorageAdapter`**: encapsula el acceso seguro a `sessionStorage` y `localStorage`.
- **`AudioController`**: genera efectos y música de fondo con pausa automática al cambiar de pestaña.
- **`ShareCardExporter`**: compone y exporta tarjetas PNG de veredicto y podio.
- **`IntroController` / `TutorialController` / `PhraseSelector`**: gestionan la bienvenida animada, el tutorial interactivo y la selección no repetitiva de frases.

---

## API HTTP y eventos Socket.io

### Endpoints HTTP
- `GET /health`: responde `200 OK` con `{ "ok": true, "status": "ok" }` para monitoreo y *health checks*.
- `GET /api/meta`: devuelve `{ categories, avatars }`.

### Eventos Socket.io principales
- **Sala:** `room:create`, `room:join`, `room:leave`, `room:updateSettings`, `room:addCustomCard`, `room:state` (broadcast).
- **Partida:** `game:start`, `game:vote`, `game:useShield`, `game:forceReveal`, `game:nextRound`, `game:playAgain`, `game:react`.

---

## Seguridad y límites operativos

- **Cabeceras HTTP:** `Content-Security-Policy` (sin `unsafe-inline` en `script-src`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` en HTTPS y `x-powered-by` deshabilitado.
- **Validación de red y payloads:** verificación de `Host` y `Origin` en HTTP y WebSocket (`allowRequest`), límite de `16kb` en JSON y `64_000` bytes por mensaje en Socket.io.
- **Control de abuso y memoria:** máximo `15` conexiones concurrentes por IP, tope de `200` salas activas en memoria y limpieza automática de salas inactivas tras `60` minutos.
- **Integridad de sesión y juego:** reconexión validada estrictamente por `sessionToken`, generación aleatoria con `node:crypto`, sanitización de entradas de usuario y renderizado seguro con `textContent` / `replaceChildren` (sin `innerHTML` sobre datos de usuario).

---

## Despliegue en Render

1. Crea un **Web Service** conectado a tu repositorio en GitHub.
2. Configura:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
3. Si usas un dominio personalizado, agrega `ALLOWED_HOSTS` y `ALLOWED_ORIGINS` en las variables de entorno del servicio.

> [!NOTE]
> Las salas se almacenan en memoria (`Map`), por lo que el servicio debe ejecutarse en **una sola instancia** (o incorporar un adaptador como Redis si se escala horizontalmente).

---

## Modelo de datos

Representación lógica de las entidades manejadas en memoria durante una sesión activa:

```mermaid
erDiagram
    ROOM ||--o{ PLAYER : contiene
    ROOM ||--o{ CUSTOM_CARD : incorpora
    ROOM ||--o{ ROUND : desarrolla
    ROUND ||--|| QUESTION : evalua
    ROUND ||--o{ VOTE : registra
    PLAYER ||--o{ VOTE : emite
    PLAYER ||--o{ VOTE : recibe
    PLAYER ||--o{ ROUND_SHIELD : activa

    ROOM {
        string code PK
        string phase
        string category
        int total_rounds
        int current_round
    }

    PLAYER {
        uuid player_id PK
        uuid session_token
        string name
        string avatar_id
        int score
        boolean connected
    }

    QUESTION {
        string id PK
        string category
        string text
    }

    CUSTOM_CARD {
        string id PK
        string text
    }

    ROUND {
        int round_number
        timestamp round_ends_at
    }

    VOTE {
        uuid voter_id FK
        uuid target_id FK
        int weight
        boolean auto_voted
    }

    ROUND_SHIELD {
        uuid player_id FK
    }
```

---

## Privacidad, términos y contacto

- La aplicación procesa únicamente apodos, fichas e identificadores temporales de sesión en memoria; no solicita correos, contraseñas ni ubicación.
- Las categorías *Rumba / Curda* y *Sin Filtro* se recomiendan para mayores de 18 años.
- Incluye avisos integrados de **Términos y Condiciones**, **Política de Privacidad** y **Cookies / Almacenamiento**.
- **Contacto y reportes:** [gabrielmarte.750.12@gmail.com](mailto:gabrielmarte.750.12@gmail.com)

© 2026 **Sadbox Agency** · Desarrollado por **Gabriel Marte**.
