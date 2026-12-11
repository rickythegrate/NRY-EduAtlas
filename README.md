<div align="center">

<img src="assets/banner.svg" alt="EduAtlas: un mapa nocturno de actores que orbitan, con partículas de dinero" width="100%">

# EDUATLAS

**Una herramienta para explorar y entender cómo se organiza una industria, a través de un mapa que se construye solo mientras investigas.**

[![Abrir EduAtlas](https://img.shields.io/badge/%E2%96%B6_ABRIR_EDUATLAS-5fd4e8?style=for-the-badge&labelColor=04070b)](https://rickythegrate.github.io/NRY-EduAtlas/)
[![Mapa de ejemplo](https://img.shields.io/badge/MAPA_DE_EJEMPLO-ffb43a?style=for-the-badge&labelColor=04070b)](https://rickythegrate.github.io/NRY-EduAtlas/?ejemplo)

[![Código: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-a3e635?style=flat-square&labelColor=04070b)](LICENSE)
[![Datos: CC BY 4.0](https://img.shields.io/badge/datos-CC_BY_4.0-a78bfa?style=flat-square&labelColor=04070b)](LICENSE-DATOS.md)
![Sin compilación](https://img.shields.io/badge/sin-compilaci%C3%B3n-e879f9?style=flat-square&labelColor=04070b)
![Node 20+](https://img.shields.io/badge/node-%E2%89%A520-5fd4e8?style=flat-square&labelColor=04070b)

`A0` · · · · · · · · `BA50` · · · · · · · · `CZ100`

</div>

---

> **CONTEXTO**
>
> Intentaba emprender en el sector de la educación, pero mi formación viene de otra industria bastante distinta. No conocía prácticamente nada de cómo estaba compuesto: quiénes participaban, qué organizaciones intervenían, cómo se relacionaban entre sí, qué jerarquías había, ni cómo era el financiamiento.
>
> Así que empecé a investigar por mi cuenta: documentos, Google, videos en YouTube y, sobre todo, conversaciones con gente del sector que yo mismo iba grabando. Pero cuanto más investigaba, más desordenada estaba mi mente. Una institución mencionaba a otra, una organización dependía de una tercera, surgían organismos públicos, empresas, fundaciones, leyes, programas y personas. Todo parecía conectado, pero era difícil tener una idea clara del conjunto mirando documentos separados y explicándolos como un loco.
>
> Así se me ocurrió EduAtlas. Esta herramienta me ayuda a transformar la investigación que estoy haciendo en una representación visual de la industria. Con cada nuevo descubrimiento, el atlas incorpora y dibuja actores, relaciones, preguntas y movimientos de dinero. Y, con el tiempo, lo que al principio era un mapa casi vacío empieza a mostrar un territorio vivo, mucho más interesante, de manera automática.
>
> Cabe destacar que no soy un desarrollador profesional; lo único que desarrollo en mi vida son problemas. Así que, obviamente, la herramienta fue construida con asistencia de la IA. Yo solo fui planteando necesidades, probando soluciones, corrigiendo cosas y dando forma al proyecto, para que me ayude con mi proyecto real: la investigación para mi emprendimiento u.u

---

## ¿Qué \$%#! es EduAtlas?

Es un mapa interactivo que permite representar los distintos actores de una industria y visualizar cómo se relacionan.

En lugar de encontrarte con una colección de fichas o una base de datos interminable de organizaciones, puedes observarlas como un sistema vivo: quién depende de quién, quién financia a quién, qué instituciones se relacionan, qué organismos regulan y qué cosas todavía no sabemos.

La idea es que el mapa crezca a medida que crece tu investigación.

En este repositorio, el primer territorio que estoy explorando es **el sector económico de la educación**. Por eso, buena parte de los datos y las categorías actuales responden a esa investigación.

Pero EduAtlas no está limitado a la educación.

La misma lógica podría utilizarse para explorar otros sectores: automóviles, agronomía, cultura, energía, tecnología, salud o cualquier industria en la que resulte útil entender quiénes participan y cómo se organiza el conjunto.

La herramienta incluye una configuración que permite adaptar sus nombres, tipos de actores y colores sin tener que modificar el visor.

## ¿Por qué el espacio?

La estética espacial surgió de una manera bastante sencilla de representar las relaciones.

Se me dificultaba imaginar las dependencias de varias instituciones y departamentos, así que me resultó lógico representarlas como organizaciones que orbitan alrededor de otras. Así como ciertos actores del sector tienen sus propios sistemas de dependencias, otros aparecen de manera independiente.

Si algún día me queda tiempo, quizás el atlas abandone el espacio y se convierta en algo más parecido a *Age of Empires*, con un mapa de exploración territorial. La idea está ahí, libre.

---

## ¿Quieres probar YA el mapa?

Hay dos formas de empezar:

- [**Abrir EduAtlas**](https://rickythegrate.github.io/NRY-EduAtlas/) muestra el mapa de la investigación que estoy realizando sobre educación.
- [**Abrir el mapa de ejemplo**](https://rickythegrate.github.io/NRY-EduAtlas/?ejemplo) muestra un escenario ficticio llamado Reino de Aurelia. Sirve para recorrer las funciones sin necesidad de conocer el sector educativo ni interpretar los datos de mi investigación.

El ejemplo utiliza actores y relaciones ficticias.

---

## Cómo funciona: tres piezas conectadas

EduAtlas no es una aplicación que se instala. Es un repositorio que se alimenta de investigación y se publica solo. Para eso se usan tres servicios gratuitos, cada uno con una tarea distinta:

| Pieza | Para qué sirve |
|---|---|
| **Google AI Studio** | Es donde pegas la transcripción de tu videolog. La IA la convierte en un registro estructurado (un archivo JSON) siguiendo las reglas de `INSTRUCCIONES.md`. |
| **GitHub** | Es el almacén. Guarda el código, tus registros y el historial completo de cambios. AI Studio se conecta a este repositorio y le envía cada registro nuevo. |
| **GitHub Pages** | Es la vitrina. Toma el repositorio, comprueba que todo esté en orden y publica el mapa en una dirección web. Así puedes verlo desde el computador, el teléfono o la tablet, y compartirlo con quien quieras mientras investigas. |

```mermaid
flowchart LR
    A[🎥 Tu videolog] --> B[🤖 Google AI Studio<br/>crea el registro]
    B -- commit --> C[📦 GitHub<br/>guarda y valida]
    C -- publica solo --> D[🌐 GitHub Pages<br/>el mapa en la web]
    D --> E[💻📱 Cualquier dispositivo]
```

No necesitas instalar nada en tu computador. Node.js solo hace falta si quieres desarrollar o probar cambios en el código (ver "Desarrollo local").

## Crea tu propio atlas

Tarda entre 15 y 30 minutos la primera vez. Después de eso, cada registro nuevo toma unos pocos minutos.

### 1. Obtén tu copia del repositorio

1. Abre este repositorio y pulsa el botón verde **Use this template** → **Create a new repository**. Si no aparece, usa **Fork**.
2. Ponle un nombre y déjalo en **Public**.

> [!NOTE]
> En las cuentas gratuitas, GitHub Pages solo funciona con repositorios públicos. Esto significa que tus registros también serán públicos. Revisa la sección de **Privacidad** antes de empezar.

### 2. Activa GitHub Pages

1. En tu repositorio, entra en **Settings → Pages** y, en **Source**, elige **GitHub Actions**.
2. Luego entra en **Settings → Actions → General → Workflow permissions**, selecciona **Read and write permissions** y guarda.
3. Ve a la pestaña **Actions**, abre **Desplegar atlas** y pulsa **Run workflow**. Cuando aparezca el check verde, tu mapa estará en:

```text
https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/
```

Con la carpeta `log/` vacía, el mapa se verá vacío, con la leyenda "terra incognita". Es lo esperado: es tu territorio todavía sin explorar. Agrega `?ejemplo` al final de la dirección para ver el mapa ficticio.

### 3. Conecta Google AI Studio

1. Entra en [Google AI Studio](https://aistudio.google.com) con tu cuenta de Google.
2. Presiona el símbolo **+** para crear un proyecto importando tu repositorio de GitHub. Autoriza el acceso a ese repositorio.
3. Una vez iniciado tu proyecto en Google AI Studio, ve al símbolo de configuración en la esquina superior derecha, abre la pestaña **GitHub**, haz clic en **More options**, presiona el botón **Force push to (TU-REPO)** y haz commit.
4. Listo. Tu atlas ya estará configurado. Ahora solo tienes que darle una transcripción al chat de tu proyecto en Google AI Studio para ir sumando datos a tu mapa.

> [!NOTE]
> **Force push** reemplaza el contenido de GitHub con el de AI Studio. Úsalo solo en esta configuración inicial: después, el flujo normal es hacer commit.

La IA solo debe crear archivos nuevos en `log/`. Nunca debe tocar `index.html`, `lib/` ni `scripts/`. Si ves que modifica otra cosa, revisa los cambios antes de aceptarlos.

### 4. Mira tu mapa

Después del commit, el mapa se actualiza solo en uno o dos minutos. Para comprobarlo, abre la pestaña **Actions** del repositorio: un check verde significa que se publicó, y una X roja significa que algún registro tiene un error (el detalle aparece en el paso que falló).

Abre tu dirección de GitHub Pages desde cualquier dispositivo. En el teléfono, puedes guardarla como acceso directo en la pantalla de inicio desde el menú del navegador.

> [!TIP]
> Antes de cada sesión en AI Studio, trae los cambios más recientes desde GitHub. El proceso automático guarda `layout.json` en un commit propio, y si tu copia está desactualizada, podría haber un conflicto al enviar el siguiente registro.

---

## Cómo leer el mapa

No hace falta conocer previamente un sector para empezar a explorarlo. Hay tres preguntas que ayudan a entender la representación:

| Pregunta | Cómo aparece en el mapa |
|---|---|
| **¿Quién pertenece a quién?** | Los actores orbitan alrededor de la organización o estructura que los comprende. Cuantos más dependientes tiene, más crece: cuerpo, estrella, sistema, galaxia. |
| **¿Quién paga a quién?** | Partículas ámbar viajan desde quien paga hacia quien recibe. Mientras más rápidas y abundantes, más pesa ese pago para quien paga. |
| **¿Quién se relaciona con quién?** | Aparecen conexiones de colores entre actores al seleccionarlos o enfocarlos. |

La escala también cambia según el nivel de zoom. Desde lejos puedes reconocer sistemas y agrupaciones; al acercarte aparecen los actores individuales y sus detalles.

<details>
<summary><b>Colores y otros elementos visuales</b></summary>

<br>

| Elemento | Significado |
|---|---|
| ⚪ Cuerpo blanco | Institución pública |
| 🟢 Verde | Fundación u organización sin fines de lucro |
| 🟣 Violeta | Empresa |
| 🟪 Fucsia | Educación alternativa |
| 🧑‍🚀 Astronauta | Persona independiente |
| ⚫ Cuerpo gris | Actor mencionado que todavía está por investigar, o cuya historia ya terminó según el filtro histórico |
| `?` junto a un actor | Pregunta abierta |
| `?` sobre un actor o relación | Información sin confirmar |
| `✕` | Información contradicha |
| 🤝 Turquesa | Se relaciona con |
| ⚖️ Coral | Regula |
| 👮 Azul | Fiscaliza |
| ◇ Rombos en la barra inferior | Leyes y normas, ubicadas en su año correspondiente |

Las líneas segmentadas representan las órbitas. El color ámbar se reserva para los movimientos de dinero.

</details>

---

## Una investigación que se transforma en mapa

La herramienta está pensada para acompañar un proceso de investigación que ya estás realizando, no para obligarte a duplicar todo lo que lees o escuchas.

En mi caso, el recorrido funciona así:

1. **Investigar.** Veo un video, realizo una entrevista o reviso algún material sobre el sector.
2. **Registrar lo aprendido.** Al terminar, grabo un breve videolog con las ideas principales: actores descubiertos, relaciones, dudas y preguntas.
3. **Obtener la transcripción.** Subo el video a YouTube (ya sea público o privado) y utilizo la transcripción que ofrece la plataforma.
4. **Trabajar con IA.** Con el repositorio ya conectado a Google AI Studio (ver «Crea tu propio atlas»), pego la transcripción en el chat. La IA sigue las instrucciones del proyecto y prepara un registro estructurado en formato JSON.
5. **Revisar.** Solo compruebo que los actores y las relaciones tengan sentido y utilizo la herramienta de prueba para ver cómo quedaría el registro.
6. **Incorporar.** Una vez revisado, hago commit en Google AI Studio. Eso guarda el registro en el repositorio enlazado a GitHub, el sistema lo valida y el mapa se actualiza.

```mermaid
flowchart LR
    A[🎥 Videolog] --> B[▶ YouTube<br/>transcripción]
    B --> C[🤖 Google AI Studio<br/>con INSTRUCCIONES.md]
    C --> D[📄 log/NNN-tema.json]
    D --> E{{Revisión}}
    E --> F[✔ commit]
    F --> G[⚙ Validación y<br/>posiciones]
    G --> H[🌐 Mapa actualizado]
```

Suena como un montón, pero no toma más de 5 minutos.

La revisión humana es importante. La IA de Google ayuda a transformar una investigación en datos estructurados, pero eso no significa que todo lo que extraiga sea correcto. Por eso existen estados para distinguir información confirmada, información pendiente y afirmaciones contradichas.

El objetivo es que cada registro sea relativamente rápido de incorporar.

## ¿Qué se puede hacer con el mapa?

Además de recorrerlo visualmente, EduAtlas tiene varias herramientas para investigar y consultar la información.

**Explorar**

- Buscar actores, textos o coordenadas.
- Acercarse desde una vista general hasta el detalle de cada organización.
- Consultar un minimapa y una vista de lista con filtros, etiquetas y un resumen del sector.
- Compartir enlaces directos a un actor, una celda, un registro o un año.
- Mover actores para personalizar su ubicación en tu navegador.
- Alternar entre modo noche y modo día.

**Entender las relaciones**

- Consultar qué hace cada actor y cuál es su función.
- Ver quién lo financia y a quién financia, y resaltar solo los flujos de dinero con «Seguir la plata».
- Rastrear el origen o el destino de los movimientos de dinero.
- Identificar relaciones institucionales, regulatorias y de fiscalización.
- Consultar las fuentes y los minutos del video que respaldan una observación.

**Seguir la historia**

- Ver cómo fue creciendo la investigación, registro a registro.
- Recorrer las leyes y normas según su año real.
- Consultar los pagos a lo largo del tiempo.
- Reconstruir la evolución histórica de un actor o de una relación cuando existen datos suficientes.

**Detectar lo que falta investigar**

- Identificar actores todavía pendientes.
- Encontrar relaciones sin confirmar o contradichas.
- Reconocer preguntas abiertas.
- Preparar guías de entrevista a partir de los vacíos del mapa.

**Compartir**

- Utilizar el modo cámara para grabar una vista limpia del mapa.
- Descargar información en CSV.
- Compartir enlaces a actores y registros específicos.
- Utilizar una configuración propia para representar otro sector.

---

## Adaptar EduAtlas a otra industria

La herramienta puede utilizarse como punto de partida para construir un mapa de cualquier otro sector.

Por ejemplo, podrías utilizarla para investigar:

- **La industria automotriz:** fabricantes, proveedores, concesionarios, organismos reguladores y financiación.
- **La agronomía:** productores, cooperativas, empresas, distribuidores, organismos públicos y cadenas de comercialización.
- **El sector cultural:** instituciones, fundaciones, productoras, espacios culturales, artistas y mecanismos de financiación.

Para hacerlo, puedes copiar el repositorio (ver «Crea tu propio atlas») y adaptar `config.json` e `INSTRUCCIONES.md` al sector que quieras investigar.

No hace falta empezar desde cero ni modificar el visor para cambiar los tipos de actores, sus nombres o la paleta de colores.

Los datos de educación que vienen en este repositorio son una investigación concreta, no un requisito para utilizar la herramienta.

<details>
<summary><b>Pasos para adaptar el proyecto</b></summary>

<br>

> [!NOTE]
> Desde el commit "¡The Big-Bang!" ya puedes utilizarlo. Todo lo posterior son solo personalizaciones menores que le fui haciendo.

1. Copia el repositorio.
2. Crea o edita `config.json` con la configuración del nuevo sector.
3. Vacía `log/` y elimina `layout.json` para empezar con un mapa nuevo.
4. Adapta las instrucciones de `INSTRUCCIONES.md` para que la IA utilice las categorías y criterios de tu industria.
5. Agrega tus primeros registros.

Después de agregar tus primeros registros, ejecuta:

```bash
npm run validate
npm run freeze
```

La configuración `site` permite cambiar el título, los textos de inicio, los tipos de actores, sus colores y la leyenda.

Cada tipo de actor debe asociarse a una de las cinco claves de paleta disponibles: `body`, `ong`, `empresa`, `concepto` o `persona`.

También puedes ajustar otros parámetros de visualización y rendimiento desde `config.json`.

</details>

---

## Empezar a incorporar investigación

Para agregar información al mapa, el proyecto utiliza un archivo JSON por cada videolog o unidad de investigación. El archivo contiene los actores, relaciones, observaciones, preguntas y referencias que se extrajeron de ese material.

El flujo recomendado es el siguiente:

1. Prepara un videolog con un **cierre hablado** de aproximadamente 30 segundos que resuma los descubrimientos y las dudas. Por ejemplo:
   > *"Cierre. Actores de hoy: … Relaciones: … sin confirmar … Preguntas: …"*
2. Sube el video a YouTube y obtén la transcripción.
3. Pega la transcripción en Google AI Studio, que utilizará las instrucciones de `INSTRUCCIONES.md`.
4. Revisa el JSON generado, completa el enlace al video y pruébalo con la herramienta **Probar log**.
5. Guarda el archivo en `log/` y realiza un commit.

La IA no necesita el enlace del video para preparar el JSON. El enlace se incorpora durante la revisión y permite abrir los momentos correspondientes del video desde las fichas.

> [!IMPORTANT]
> Si el video es público en YouTube, su transcripción también puede quedar accesible públicamente. Registra organizaciones, cargos y funciones; las personas con nombre propio deben incluirse únicamente con autorización expresa.

---

## Atajos de teclado

| Acción | Atajo |
|---|---|
| Buscar actor, texto o coordenada | `Ctrl + K` |
| Vista de lista | `L` |
| Modo limpio | `H` |
| Modo cámara | `C` |
| Modo cámara de este registro | `Mayús + C` |
| Salir del modo cámara | `Esc` o clic |
| Registro anterior / siguiente | `←` / `→` |
| Saltar diez registros | `Mayús + ←` / `Mayús + →` |
| Primer / último registro | `Inicio` / `Fin` |
| Año anterior / siguiente | `[` / `]` |

<details>
<summary><b>Parámetros de URL y enlaces directos</b></summary>

<br>

| Parámetro | Función |
|---|---|
| `?ejemplo` | Abre el mapa ficticio del Reino de Aurelia |
| `?demo=N` | Genera N actores sintéticos y hasta 60 registros para probar el rendimiento |
| `?fps` | Muestra el contador de fotogramas y milisegundos por cuadro |
| `?ligero` | Fuerza el modo de rendimiento ligero, sin brillos |
| `?etiqueta=a,b` | Abre el mapa filtrado por una o más etiquetas |

Los enlaces profundos también permiten identificar un actor, un registro, una coordenada, un año o determinadas etiquetas:

```text
#a=<id>&d=<AAAA-MM-DD>&c=<celda>&y=<año>&t=<etiquetas>
```

Cada ficha tiene un botón para copiar un enlace al actor y al registro que se está consultando.

</details>

---

## Desarrollo local

EduAtlas está construido con HTML, CSS y JavaScript. El visor no necesita un proceso de compilación ni dependencias que haya que instalar mediante `npm install`.

Para trabajar localmente se necesita **Node.js 20 o superior**.

```bash
npm run dev        # inicia el servidor local en localhost:8000
npm run validate   # valida los registros JSON
npm run freeze     # congela posiciones y categorías de dinero nuevas
npm run build      # prepara la carpeta _site para publicar
npm test           # ejecuta las pruebas automáticas
npm run vendor     # descarga y verifica D3 7.9.0
```

El servidor local permite trabajar con los registros que están dentro de `log/`. Abrir `index.html` directamente con doble clic solo muestra el ejemplo, porque el navegador no permite leer esos archivos desde `file://`.

El servidor puede ejecutarse en otro puerto mediante `--port N`.

### Cómo está organizado el proyecto

```text
NRY-EduAtlas/
├── index.html              # visor principal
├── config.json             # configuración opcional del sector
├── layout.json             # posiciones y categorías congeladas
├── package.json            # scripts de Node
├── log/                    # registros de investigación en JSON
├── lib/
│   ├── core.js             # lógica compartida
│   └── example.js          # datos del mapa de ejemplo
├── vendor/
│   ├── d3.min.js           # D3 7.9.0
│   ├── d3.sha256           # verificación de integridad
│   └── README.md           # origen y licencia
├── scripts/
│   ├── dev.js
│   ├── validate.js
│   ├── freeze-layout.js
│   ├── build-site.js
│   └── vendor.js
├── test/
│   ├── core.test.js
│   ├── golden-layout.json
│   ├── QA.md
│   └── fixtures/
├── assets/
│   └── banner.svg
├── .github/workflows/
│   └── deploy.yml
├── INSTRUCCIONES.md        # instrucciones permanentes para la IA
├── LICENSE
├── LICENSE-DATOS.md
└── README.md
```

### Publicación automática

Los pasos para activar GitHub Pages están en «Crea tu propio atlas». Una vez activado, cada `push` a `main` hace lo siguiente:

1. Ejecuta las pruebas y valida todos los registros de `log/`.
2. Congela las posiciones de los actores nuevos en `layout.json`.
3. Prepara la versión que se publica en la carpeta `_site/`.
4. Si algún registro contiene errores, el mapa **no se actualiza**. Los detalles quedan disponibles en la pestaña **Actions**.

El archivo `log/manifest.json` se genera automáticamente durante el desarrollo y la publicación; no se versiona.

El proceso automático también puede guardar los cambios de `layout.json` en un commit propio. Si la rama `main` está protegida y no permite hacerlo, puedes ejecutar `npm run freeze` localmente y subir el resultado.

---

## Algunos detalles sobre los datos

El mapa intenta mantener una diferencia clara entre lo que se sabe, lo que se afirma y lo que todavía está pendiente de comprobar.

Los registros utilizan un esquema JSON (`schema: 1`) y contemplan, entre otros, los siguientes campos:

| Campo | Para qué sirve |
|---|---|
| `fuente` | Identifica el material que respalda un actor, una observación o una relación |
| `confidence` | Permite señalar información sin confirmar o contradicha |
| `confirma` / `contradice` | Actualiza el estado de una relación |
| `confirma_actor` / `contradice_actor` | Hace lo mismo para un actor |
| `desde` / `hasta` | Representa períodos históricos |
| `anio` en `financia` | Identifica el año de un movimiento de dinero |
| `tags` / `add_tags` | Permite organizar actores mediante etiquetas |

Cuando varios registros independientes vuelven a mencionar una misma relación, el sistema puede mostrar que cuenta con corroboración de varias fuentes.

El formato completo y sus ejemplos están documentados en [`INSTRUCCIONES.md`](INSTRUCCIONES.md).

### Posiciones permanentes

`layout.json` guarda las posiciones de los actores y las categorías de las rutas de dinero.

Esto permite que los actores que ya están ubicados conserven su posición cuando se incorpora nueva investigación. El mapa no cambia de distribución cada vez que aparece un registro nuevo.

Para recalcular la posición de un actor o una ruta, se elimina su entrada correspondiente y se vuelve a ejecutar:

```bash
npm run freeze
```

---

## Privacidad

Hay algunas decisiones del proyecto orientadas a evitar que la investigación termine exponiendo información personal innecesariamente:

- Las transcripciones no se guardan en el repositorio. Solo se incorporan los datos extraídos y parafraseados.
- El validador rechaza correos electrónicos, teléfonos y RUT en los textos.
- Las posiciones que mueves manualmente se guardan únicamente en tu navegador.
- Las personas con nombre propio requieren autorización expresa.
- La información confidencial no debe grabarse en videos públicos ni enviarse a servicios de IA.

El sistema incorpora controles, pero no reemplaza el criterio de quien investiga. Es responsabilidad de cada usuario revisar lo que publica.

---

## Tecnología

El visor utiliza HTML, CSS y JavaScript sin compilación, Canvas 2D y [D3.js](https://d3js.org/) 7.9.0. La biblioteca D3 se incluye localmente, con respaldo por CDN.

El sonido se sintetiza mediante Web Audio, sin archivos de audio externos.

La publicación se realiza mediante GitHub Actions y GitHub Pages.

---

## Licencias

El proyecto distingue entre la herramienta y los datos que se incorporan a ella:

| Contenido | Licencia |
|---|---|
| Código del visor, núcleo y scripts | [MIT](LICENSE) |
| Datos de investigación (`log/`, `layout.json`) | [CC BY 4.0](LICENSE-DATOS.md) |
| D3 (`vendor/d3.min.js`) | ISC, ver [`vendor/README.md`](vendor/README.md) |

Copyright © 2026 Ricky Gárate.

---

<div align="center">

`·  ·  ·  terra incognita  ·  ·  ·`

</div>