# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](../README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](README.fr.md)

[![Apoyar el proyecto — CloudTips](https://img.shields.io/badge/Apoyar%20el%20proyecto-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Canal de Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/Canal%20de%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Un temporizador para quienes tienen dificultades para empezar a trabajar. Su objetivo es ayudarte a entrar en estado de flujo, darte un tiempo inicial para ponerte a trabajar y después continuar hasta que te canses.

## ¿Por qué no Pomodoro?

Pomodoro está pensado para personas que toleran con facilidad tanto el trabajo como el descanso obligatorio. Si una persona es desatenta o tiene poca concentración, en 25 minutos puede estar apenas entrando en el ritmo de trabajo, y en el descanso desconcentrarse enseguida, distraerse y no volver a retomarlo.

Flow Focus funciona de otra manera. Después de una sesión, la aplicación no decide nada por sí sola: puedes elegir continuar si lograste entrar en ritmo, tomar un descanso o terminar. Nada se inicia automáticamente. «Continuar» añade otra sesión, y así puedes seguir hasta que decidas descansar.

Empezar suele ser más difícil que el propio trabajo. Por eso la sesión predeterminada es corta, de 15 minutos: un intervalo así es fácil de empezar y, al mismo tiempo, suficiente para involucrarte en la tarea.

## Qué incluye

- **Sesión de enfoque.** 15 minutos por defecto, preajustes de 5 a 45 minutos y tiempo personalizado de 15 segundos a 3 horas.
- **Elección después de la sesión.** Continuar, descansar o terminar. Nada se inicia por sí solo.
- **Pausa.** Sin límite o con un temporizador de 1, 3, 5, 10 o 15 minutos; el tiempo de la sesión no se consume.
- **Descanso.** Preajustes de 5 a 45 minutos y tiempo personalizado, 30 minutos por defecto. Se activa arriba con la pestaña «Descanso», como en Pomofocus, y puede terminarse en cualquier momento.
- **Sonido.** Señal de finalización a elegir (alarma, campana, cuenco, madera, señal), ruido de fondo (lluvia, cafetería, marrón, blanco) con volumen independiente y sonidos breves al pulsar. Por defecto: un breve doble toque de campana (CC0, ~2 s), no síntesis. La señal no se pierde en una pestaña en segundo plano: el momento de finalización se programa directamente en el motor de audio y se duplica con un temporizador en un web worker; si el navegador congeló el sonido, el aviso se reproduce al volver a la pestaña. Todo está en `assets/audio` y funciona sin conexión; el origen y las licencias están en `assets/audio/CREDITS.md`.
- **Tareas.** Una lista con minutos de trabajo. La tarea activa se selecciona con un clic y recibe los minutos de enfoque. Las tareas se numeran por prioridad (1 arriba) y se reordenan arrastrando el asa; el tiempo empleado puede restablecerse en una tarea o en todas.
- **Estadísticas.** Sesiones y minutos de hoy, gráfico de los últimos siete días, mejor racha, días consecutivos, totales y exportación a CSV. Los datos se guardan en localStorage y no se envían a ningún sitio.
- **Recuperación.** El estado sobrevive a una recarga: puedes cerrar la pestaña en medio de una sesión o una pausa.
- **Apariencia e idioma.** Ocho temas y ocho idiomas de interfaz, que se cambian con el botón «Diseño».

## Apoyar el proyecto

Flow Focus es gratuito: sin registro, sin anuncios y sin versión de pago. Si el temporizador te ayuda, puedes apoyar al autor con cualquier cantidad a través de CloudTips:

[![Apoyar el proyecto — CloudTips](https://img.shields.io/badge/Apoyar%20el%20proyecto-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Canal de Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/Canal%20de%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Sitio del proyecto: **https://portalT4.github.io/Flow-Focus/**. Noticias del proyecto y notas de desarrollo en el [canal de Telegram](https://t.me/X3aBapkaTriangle).

## Licencia

El código se distribuye bajo MIT — consulta `LICENSE`. Los sonidos de `assets/audio` son CC0/dominio público; los detalles están en `assets/audio/CREDITS.md`.
