# Game Design Document — **CHASQUI: Mensajero del Qhapaq Ñan**

> Versión 1.0 · 27 de noviembre de 2026 · Desarrollo de Videojuegos ISWD823 · 2026B GR3 · Escuela Politécnica Nacional

| | |
|---|---|
| **▶ Jugar** | https://2026b-sof-jueg-gr3.github.io/guachamin-darwin-jueg-gr3/juego/ |
| **Landing page** | https://2026b-sof-jueg-gr3.github.io/guachamin-darwin-jueg-gr3/ |
| **itch.io** | https://darwin-guachamin.itch.io/chasqui-mensajero-del-qhapaq-nan |
| **Repositorio** | https://github.com/2026B-Sof-Jueg-Gr3/guachamin-darwin-jueg-gr3 |

![Menú principal](docs/menu.png)

---

## 1. Portada y Ficha Técnica (High Concept)

| Campo | Detalle |
|---|---|
| **Título** | Chasqui: Mensajero del Qhapaq Ñan |
| **Integrante y roles** | Darwin Mario Guachamín Quingaluisa — Game Designer, Programador, Artista (arte procedural) y Diseñador de Audio |
| **Género** | Runner 2D de plataformas con trivia (*edu-runner*) |
| **Plataforma objetivo** | Web HTML5 (PC con teclado y móvil táctil) · GitHub Pages e itch.io |
| **Público objetivo** | 10 a 25 años, estudiantes de escuela, colegio y universidad; jugadores casuales que buscan partidas de 3 a 4 minutos |
| **Estilo visual** | 2D vectorial plano con siluetas *low-detail* tipo pixel; paleta andina (oro inti, terracota, verde páramo) |
| **Motor** | Phaser 3.80 (JavaScript, Arcade Physics) |

### Elevator Pitch
> **Chasqui** es un runner 2D en el que un mensajero inca corre por el Qhapaq Ñan desde Tumipamba hasta Quitu. En cada tambo del camino aparece una pregunta sobre Ecuador, y el jugador **responde con la altura de su salto** mientras esquiva rocas y cóndores.

---

## 2. Pilares de Diseño y Experiencia (MDA)

### 3 Pilares de Diseño (innegociables)
1. **Nunca dejar de correr.** El juego no se detiene para preguntar; el conocimiento se aplica en movimiento.
2. **La respuesta es una acción física.** Elegir es posicionarse: suelo, un salto o doble salto. Ningún menú interrumpe la partida.
3. **Aprender del error en 1 segundo.** Cada fallo muestra de inmediato la respuesta correcta ("Era: …") y cuesta una vida, igual que un mensaje mal entregado.

### Marco MDA

| Capa | En Chasqui |
|---|---|
| **Mecánicas** | Auto-run a velocidad creciente, salto variable, doble salto, caída rápida, arcos de 3 carriles, vidas, quipus coleccionables |
| **Dinámicas** | Leer la pregunta mientras se esquiva → planear la altura → ejecutar el salto en el momento justo; riesgo de que una roca o un cóndor aparezca antes o después del arco |
| **Estética (Aesthetics)** | **Desafío** (reflejos y tiempo de reacción), **Descubrimiento** (cultura e historia ecuatoriana) y **Fantasía** (ser un chasqui del Tahuantinsuyo) |

**Emoción buscada:** tensión breve antes de cada arco ("¿salto o no salto?") seguida de una recompensa inmediata (sonido ascendente y +100) o un aprendizaje (destello rojo y respuesta correcta).

---

## 3. Core Loop y Mecánicas

### Diagrama del Core Loop

```mermaid
flowchart LR
    A[🏃 Correr<br/>auto-run] --> B[🪢 Recolectar<br/>quipus]
    B --> C[🪨 Evadir<br/>rocas y cóndores]
    C --> D[❓ Leer pregunta<br/>y elegir altura]
    D --> E[⛩️ Cruzar el arco<br/>+100 o −1 vida]
    E --> F[🏔️ Avanzar<br/>al siguiente tambo]
    F --> A
```

- **Segundo a segundo:** saltar rocas, recoger quipus y no chocar con cóndores.
- **Cada 8–9 segundos:** aparece una pregunta (unos 3 segundos para leerla) y luego el arco de 3 respuestas.
- **Minuto a minuto:** completar un tramo de 1 200, 1 500 o 1 800 m y llegar al tambo; el siguiente nivel es más rápido y tiene nuevos peligros.

### Tabla de Mecánicas Principales

| Mecánica | Input | Descripción / Regla | Feedback al jugador |
|---|---|---|---|
| **Correr (auto-run)** | Automático | La velocidad es fija por nivel: 260 → 320 → 380 px/s. La distancia en metros es px/10. | Parallax de montañas a 3 capas, animación de 2 cuadros y barra de progreso en el HUD |
| **Salto** | `Espacio` / `↑` / `W` / toque | Impulso de −640 px/s con gravedad de 1 500 px/s². Altura máxima de unos 136 px, que lleva al carril **MEDIO**. | Sprite de salto + tono ascendente 330→660 Hz |
| **Doble salto** | Segunda pulsación en el aire | Impulso de −560 px/s. Una sola vez por salto. Altura acumulada de hasta 240 px, que lleva al carril **ALTO**. | Tono más agudo 440→990 Hz |
| **Caída rápida** | `↓` / `S` en el aire | Fija la velocidad vertical en 900 px/s para volver al carril **SUELO** a tiempo. | Descenso brusco visible |
| **Responder en el arco** | Posición vertical | Al cruzar el arco (x = 200) se evalúa la altura del centro del jugador: y < 306 es ALTO, y < 416 es MEDIO y el resto es SUELO. Las respuestas se barajan en cada arco. | Correcta: carril verde, arpegio y “¡Correcto! +100”. Incorrecta: carril rojo, sonido grave y “Era: X” |
| **Recolectar quipu** | Tocar el quipu | +10 puntos. Aparece cada 14–26 m, a nivel de suelo (60 %) o a media altura (40 %). | Doble *ding* y contador de quipus |
| **Daño** | Choque con roca o cóndor | −1 vida, 1,5 s de invulnerabilidad y pequeño rebote. | Sacudida de cámara, parpadeo del sprite y corazón vacío |
| **Pausa** | `P` / `Esc` | Congela la escena del juego. | Overlay "PAUSA" con opciones |
| **Música** | `M` | Activa o desactiva la melodía pentatónica. | Silencio o música inmediata |

### Condiciones de Victoria y Derrota

| | Regla |
|---|---|
| **Victoria** | Completar los 3 tramos (4 500 m en total) con al menos 1 vida. Pantalla “¡MENSAJE ENTREGADO!” con puntaje, porcentaje de aciertos y quipus. |
| **Derrota** | Llegar a 0 vidas. Restan vida los choques con obstáculos **y** las respuestas incorrectas. Pantalla “EL MENSAJE SE PERDIÓ”. |
| **Al fallar** | No hay *respawn* ni checkpoints dentro del tramo: se vuelve al menú y se reinicia desde el nivel 1 con 3 vidas. Las vidas sobrantes se conservan entre niveles. |
| **Puntaje** | +10 por quipu, +100 por respuesta correcta y +200 por cada vida restante al llegar a un tambo. El mejor puntaje se guarda en `localStorage`. |

---

## 4. Narrativa, Mundo y Personajes

### Premisa y Contexto
Año 1500, norte del Tahuantinsuyo. El Inca Huayna Cápac necesita que un mensaje llegue desde **Tumipamba** (la actual Cuenca) hasta **Quitu**. No existe la escritura alfabética: la información viaja en **quipus**, cuerdas con nudos de colores, cargados por los **chasquis**, corredores que se relevan de tambo en tambo por el **Qhapaq Ñan**, la red de caminos que hoy es Patrimonio Mundial.

**Amaru**, un chasqui joven, recibe el quipu más importante de su vida. En cada tambo, los guardianes del camino comprueban que el mensajero conozca su tierra antes de dejarlo pasar: un chasqui que no sabe dónde está no merece llevar la palabra del Inca.

### Personaje Principal

| Nombre | Rol | Motivación | Habilidades |
|---|---|---|---|
| **Amaru, el chasqui** | Protagonista y mensajero | Demostrar que es digno del oficio y entregar el quipu antes del Inti Raymi | Correr sin detenerse, salto, doble salto, caída rápida y 3 vidas (*samay*, aliento) |

### Enemigos, Obstáculos y Elementos

| Entidad | Comportamiento / Patrón | Aparece en |
|---|---|---|
| **Roca suelta** | Estática en el suelo y se desplaza con el camino. Hitbox de 30×24 px. Separación mínima de 30–40 m entre rocas para que el salto siempre sea posible. Nunca aparece en la ventana de −45 m a +30 m alrededor de un arco. | Niveles 1–3 |
| **Cóndor** | Vuela 15 % más rápido que el camino y aleteo cada 160 ms. El 75 % de las veces vuela a media altura (y = 392): castiga a quien salta sin pensar, y se evita quedándose en el suelo. El 25 % vuela alto (y = 300) y castiga el doble salto. Probabilidad de aparición: 35 % de los obstáculos. | Nivel 3 |
| **Arco del tambo** | Puerta trapezoidal inca con 3 estandartes: ALTO (turquesa), MEDIO (oro) y SUELO (terracota). Muestra 3 respuestas barajadas. Se evalúa una sola vez al cruzarlo. | Cada 230–250 m |
| **Quipu** | Coleccionable que oscila ±8° y da +10 puntos. | Todo el recorrido |

---

## 5. Diseño de Niveles y Progresión

| Nivel | Escenario | Longitud | Velocidad | Objetivo | Novedad introducida |
|---|---|---|---|---|---|
| **1 · Valle de Tumipamba** (Tutorial) | Cielo azul y lomas verdes | 1 200 m (≈ 46 s) | 260 px/s | Aprender a saltar y a responder con la altura | Salto, doble salto y arcos. Primer arco temprano (90 m) con un cartel que explica los 3 carriles. |
| **2 · Páramo del Chimborazo** | Cielo gris y nevados | 1 500 m (≈ 47 s) | 320 px/s | Mantener la precisión con menos tiempo de reacción | Más velocidad: la **caída rápida** se vuelve necesaria para llegar al carril SUELO. |
| **3 · Faldas del Cotopaxi** | Atardecer y volcán | 1 800 m (≈ 47 s) | 380 px/s | Llegar a Quitu | **Cóndores** a media altura que entran en conflicto con el carril MEDIO. |

**Curva de dificultad:** la velocidad sube un 23 % y luego un 19 %. Las preguntas por nivel son unas 5 → 6 → 7. En el nivel 3 aparece un segundo tipo de obstáculo que obliga a decidir entre “saltar por la respuesta” y “no saltar por el cóndor”. Las vidas no se recargan, así que la economía de vidas atraviesa toda la partida.

### Boceto de nivel (Nivel 1 · Greybox)

```
 m:  0        90         150     230      320        400 ...                 1200
     │         │           │       │        │          │                       │
ALTO │         ┌──┐               ┌──┐                                         │
MEDIO│  ¤      │B │   ¤     ¤     │A │  ¤       ¤      ...                     🏯
SUELO│P  ¤  ▲  │C │ ¤  ▲  ¤   ▲   │C │¤   ▲  ¤    ▲                       TAMBO│
═════╪═════════╧══╧═══════════════╧══╧═════════════════════════════════════════╡
     INICIO   ARCO 1 (tutorial)   ARCO 2                                     META
 P = Chasqui (inicio)   ▲ = Roca   ¤ = Quipu   ┌──┐ = Arco con 3 respuestas
```

```mermaid
flowchart LR
    S((Inicio<br/>0 m)) --> T1[Cartel tutorial<br/>carriles]
    T1 --> G1{{Arco 1 · 90 m}}
    G1 --> R1[Rocas cada 30–50 m<br/>+ quipus]
    R1 --> G2{{Arco 2 · ~320 m}}
    G2 --> R2[Rocas + quipus]
    R2 --> G3{{Arcos 3–5<br/>cada ~230 m}}
    G3 --> M((🏯 Tambo<br/>1 200 m))
```

| Arco con pregunta | Nivel 3 con cóndores |
|---|---|
| ![Arco](docs/arco-pregunta.png) | ![Nivel 3](docs/nivel3.png) |

---

## 6. Dirección de Arte, Audio y UI/UX

### Arte
- **Estilo:** 2D vectorial plano con siluetas de pocos detalles. Todos los sprites (chasqui, rocas, cóndor, quipu, camino de piedra y cordilleras) se **generan por código** con `Phaser.Graphics.generateTexture`, sin archivos de imagen externos. Esto da peso mínimo y cero problemas de licencias.
- **Paleta principal:**

| Color | Hex | Uso |
|---|---|---|
| 🟨 Oro Inti | `#F2B134` | Sol, títulos, carril MEDIO, botón JUGAR |
| 🟥 Terracota | `#C8553D` | Unku del chasqui, carril SUELO, bordes |
| 🟩 Verde páramo | `#3A7D44` | Pasto, chuspa, detalles textiles |
| ⬛ Noche andina | `#1E2A3A` | Paneles de UI, contornos, fondo |
| 🟦 Turquesa | `#2A9D8F` | Carril ALTO |

- **Moodboard (referencias):**
  1. Textiles andinos con **tocapus** (cuadrículas geométricas): se usan en la franja decorativa de la landing y en el patrón del unku.
  2. **Ingapirca y Tambo Colorado**: las puertas trapezoidales incas inspiran el arco de preguntas.
  3. Fotografías del **Qhapaq Ñan** (camino empedrado entre páramo y nevados): inspiran el tile del suelo y las tres cordilleras.
  4. Capturas propias del prototipo:

| Nivel 1 | Menú |
|---|---|
| ![Nivel 1](docs/nivel1.png) | ![Menú](docs/menu.png) |

### Audio
- **BGM:** melodía generada en vivo con Web Audio API sobre una **escala pentatónica andina** (La–Do–Re–Mi–Sol), onda triangular a 230 ms por nota, con un bajo senoidal cada 4 notas para evocar una quena y un bombo suave. Se activa y desactiva con `M`.
- **SFX clave:**

| Evento | Sonido |
|---|---|
| Salto | Cuadrada 330→660 Hz, 150 ms |
| Doble salto | Cuadrada 440→990 Hz, 150 ms |
| Quipu | Triangular, *ding* 988 + 1319 Hz |
| Respuesta correcta | Arpegio Do–Mi–Sol–Do |
| Respuesta incorrecta | Sierra 220→110 Hz |
| Golpe | Sierra 160→60 Hz + sacudida de cámara |
| Victoria / tambo | Escala ascendente de 6 notas |
| Botones / menú | *Click* de 660 Hz, 50 ms |

### UI / HUD

```
┌───────────────────────────────────────────────────────────────────────┐
│ ♥ ♥ ♡                                    Nivel 2 · Páramo del Chimborazo│
│ Puntos: 540   Quipus: 18                       🪢 [██████░░░░░░░░░]  │
│          ┌──────────────────────────────────────────┐                 │
│          │  ¿Cuál es el volcán más alto del Ecuador? │                 │
│          └──────────────────────────────────────────┘                 │
│                         ¡Correcto! +100                     ☀         │
│                                                                       │
│   🏃                    ⛩ [ALTO][MEDIO][SUELO]                         │
│═══════════════════════════════════════════════════════════════════════│
└───────────────────────────────────────────────────────────────────────┘
```

- **Arriba a la izquierda:** vidas (3 corazones), puntos y quipus.
- **Arriba a la derecha:** nombre del nivel y barra de progreso hasta el tambo.
- **Arriba al centro:** panel con la pregunta activa y *toast* de resultado.

**Flujo de menús:**

```mermaid
flowchart LR
    Menu[Menú principal] -->|Espacio / toque| N1[Nivel 1]
    N1 -->|Tambo| N2[Nivel 2] -->|Tambo| N3[Nivel 3]
    N1 & N2 & N3 -->|P / Esc| Pausa[Pausa]
    Pausa -->|P / Esc| N1
    Pausa -->|Q| Menu
    N1 & N2 & N3 -->|0 vidas| GO[Game Over]
    N3 -->|Llega a Quitu| Win[Victoria]
    GO & Win -->|Espacio| Menu
```

---

## 7. Alcance Técnico y Plan de Producción (MVP)

### Motor y Herramientas

| Área | Herramienta |
|---|---|
| Motor | **Phaser 3.80.1** (Arcade Physics), JavaScript ES2017 sin *bundler* |
| Arte | Gráficos procedurales en código (`Phaser.Graphics`) |
| Audio | Web Audio API (sintetizador propio, clases `Sfx` y `Music`) |
| Web | HTML5 + CSS3 (landing sin dependencias) |
| Repositorio | GitHub · `2026B-Sof-Jueg-Gr3/guachamin-darwin-jueg-gr3` |
| Despliegue | GitHub Pages (rama `main`) + **GitHub Actions** → itch.io con `butler` (CI/CD) |
| Pruebas | Playwright (bot que juega solo y valida carriles, niveles y errores de consola) |

### Arquitectura

```
/
├── index.html            ← Landing (logline, características, ESRB, Muro de Honor, botón JUGAR)
├── GDD.md                ← Este documento
├── docs/                 ← Capturas para el GDD
├── juego/
│   ├── index.html        ← Canvas del juego
│   ├── game.js           ← Escenas: Boot, Menu, Game, Pause, End
│   └── lib/phaser.min.js ← Phaser incluido localmente (funciona sin CDN)
└── .github/workflows/itch.yml ← CI/CD a itch.io
```

### Matriz MoSCoW

| Prioridad | Alcance | Estado |
|---|---|---|
| **Must have** | Auto-run, salto y doble salto, arcos de 3 carriles con 20 preguntas, rocas, vidas, 3 niveles, HUD, menú, pausa, game over y victoria, despliegue en GitHub Pages | ✅ Hecho |
| **Should have** | Caída rápida, cóndores, quipus, música y SFX sintetizados, mejor puntaje en `localStorage`, controles táctiles, landing page y CI/CD a itch.io | ✅ Hecho |
| **Could have** | Banco de 60+ preguntas por categorías (historia, geografía, kichwa), selector de dificultad, logros (*insignias*), tabla de clasificación local | ⏳ Próxima iteración |
| **Won't have (esta versión)** | Multijugador, tabla de clasificación online con backend, editor de preguntas para docentes, versión 3D, narrativa con cinemáticas | ❌ Fuera de alcance |

### Riesgos y mitigación
- **Preguntas difíciles de leer a alta velocidad:** el arco aparece unos 95 m antes de cruzar al jugador (unos 3 s en el nivel 1 y 2,5 s en el nivel 3), y la pregunta queda fija en el panel superior.
- **Conflicto injusto entre obstáculos y arcos:** no se generan obstáculos entre −45 m y +30 m del cruce de cada arco.
- **Picos de *lag* (cambio de pestaña):** el `delta` se limita a 50 ms por *frame* para que los objetos no se “teletransporten”.
