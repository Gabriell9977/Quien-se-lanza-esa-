# ¿Quién se lanza esa?

Aplicación web multijugador en tiempo real inspirada en la cultura y el humor venezolano, pensada para reuniones, sobremesas y grupos de WhatsApp. El proyecto combina salas privadas, dinámicas de votación en vivo, comodines estratégicos, cartas anónimas y recursos visuales listos para compartirse en redes sociales.

Desarrollado por **Gabriel Marte** para **Sandbox Agency**.

## Índice

1. [Descripción general](#descripción-general)
2. [Características principales](#características-principales)
3. [Tecnologías utilizadas](#tecnologías-utilizadas)
4. [Arquitectura del sistema](#arquitectura-del-sistema)
5. [Estructura del repositorio](#estructura-del-repositorio)
6. [Gestión de código y despliegue](#gestión-de-código-y-despliegue)
7. [Modelo entidad-relación](#modelo-entidad-relación)
8. [Privacidad, cumplimiento y derechos](#privacidad-cumplimiento-y-derechos)

## Descripción general

**¿Quién se lanza esa?** propone una experiencia social rápida y sin fricción donde los participantes ingresan con un apodo y una ficha temática para responder preguntas sobre quién del grupo protagonizaría cada situación. La propuesta prioriza la identidad local, la sincronización entre dispositivos y la viralidad orgánica mediante tarjetas de veredicto y podio.

## Características principales

- **Salas privadas y reconexión:** creación de mesas con códigos identificativos, enlaces invitacionales y recuperación de sesión ante microcortes o recargas del navegador.
- **Ritmo de ronda con cierre automático:** temporizador sincronizado por mesa que resuelve la votación al agotarse el tiempo y aplica consecuencias automáticas a quienes no participan.
- **Comodines tácticos:** mecánicas de un solo uso por partida orientadas a potenciar el voto o mitigar el impacto en el marcador.
- **Cartas anónimas en sala:** posibilidad de aportar preguntas personalizadas durante la previa para integrar chistes internos y referencias del grupo.
- **Reacciones en vivo:** respuestas rápidas visibles para todos los integrantes de la mesa con identificación del participante.
- **Veredictos contextuales y acentos regionales:** selección variada de mensajes según el desenlace de la ronda y ajustes de tono regional.
- **Tarjetas compartibles:** generación de piezas gráficas pensadas para Estados de WhatsApp y Stories.
- **Ambientación sonora configurable:** efectos interactivos y música de fondo de inspiración criolla con controles independientes y pausa automática al cambiar de pestaña.

## Tecnologías utilizadas

- **Entorno de ejecución:** Node.js para la coordinación del servidor y la lógica de partidas.
- **Capa web y tiempo real:** Express y Socket.io para la entrega de la interfaz y la sincronización multijugador.
- **Interfaz y estilos:** HTML5 y CSS3 con diseño adaptable orientado a móviles y animaciones temáticas.
- **Lógica de cliente:** JavaScript para la navegación entre vistas, estados de partida y preferencias locales.
- **Audio integrado:** Web Audio API para síntesis sonora sin dependencias de archivos externos.
- **Gráficos en navegador:** Canvas API para la composición y descarga de tarjetas sociales.

## Arquitectura del sistema

El sistema se organiza en dos bloques complementarios:

- **Núcleo de coordinación:** administra el ciclo de vida de las salas, el orden del mazo, la validez de las mecánicas de juego, los tiempos de ronda y la consolidación de resultados.
- **Cliente interactivo:** gestiona la presentación de pantallas, la selección de fichas y regiones, los controles de audio, las reacciones visuales y la exportación de tarjetas.

## Estructura del repositorio

```text
.
├── README.md
├── package.json
├── server.js
└── public/
    ├── index.html
    ├── styles.css
    └── app.js
```

## Gestión de código y despliegue

- **Control de versiones:** el código fuente se gestiona y protege en **GitHub**, manteniendo la rama principal como referencia controlada para revisiones y releases.
- **Estrategia de despliegue:** el proyecto está planteado para publicarse en **Vercel** en lo relativo a su presencia web y flujo de entrega continua; cuando la sesión requiera conexiones persistentes y coordinación continua de salas en tiempo real, el servicio de backend se monta en **Render**.
- **Consideraciones operativas:** se recomienda mantener las variables de entorno en el panel del proveedor correspondiente y verificar que el entorno de ejecución conserve activas las conexiones bidireccionales durante las partidas.

## Modelo entidad-relación

Aunque la operación principal puede resolverse en memoria durante una sesión activa, el siguiente diagrama documenta la estructura de datos prevista para respaldos, analítica o futura persistencia en base de datos:

```mermaid
erDiagram
    ROOM ||--o{ PLAYER : contiene
    ROOM ||--o{ CUSTOM_CARD : incorpora
    ROOM ||--o{ ROUND : desarrolla
    ROUND ||--|| QUESTION : evalúa
    ROUND ||--o{ VOTE : registra
    PLAYER ||--o{ VOTE : emite
    PLAYER ||--o{ VOTE : recibe
    PLAYER ||--o{ ROUND_SHIELD : activa

    ROOM {
        string code PK
        string phase
        string region_mode
        int total_rounds
        int current_round
    }

    PLAYER {
        uuid player_id PK
        string room_code FK
        string name
        string avatar_id
        int score
        boolean connected
    }

    QUESTION {
        string question_id PK
        string category
        string text
    }

    CUSTOM_CARD {
        uuid card_id PK
        string room_code FK
        string text
    }

    ROUND {
        uuid round_id PK
        string room_code FK
        string question_id FK
        int round_number
    }

    VOTE {
        uuid vote_id PK
        uuid round_id FK
        uuid voter_id FK
        uuid target_id FK
        int weight
        boolean automatic
    }

    ROUND_SHIELD {
        uuid round_id FK
        uuid player_id FK
    }
```

## Privacidad, cumplimiento y derechos

- **Minimización de datos:** la dinámica se basa en apodos, fichas y referencias temporales de sesión, sin requerir registros sensibles.
- **Avisos integrados:** la interfaz contempla información de privacidad, almacenamiento esencial y condiciones de uso.
- **Orientación de público:** las categorías con humor más subido de tono se recomiendan para mayores de 18 años.
- **Propiedad intelectual:** © 2026 **Sandbox Agency** · Desarrollado por **Gabriel Marte**. Todos los derechos reservados.