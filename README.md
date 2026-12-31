# misoftware360-web
Website of Mi Software 360 (misoftware360.com)

## Demos (/demos)
Cada demo es una carpeta con su propio link, por ejemplo `misoftware360.com/demos/restaurante`. No usan servidor ni base de datos: los datos son inventados, se guardan en el navegador de cada visitante y se renuevan solos cada día.

- `demos/kit/`: lo que comparten todos (estilo base, guía paso a paso, cobros, recibos, íconos, letras).
- `demos/<demo>/index.html`: colores y estilo propio. `demos/<demo>/app.js`: datos de ejemplo y pantallas.
- `demos/<demo>/og.jpg`: imagen que aparece al compartir el link por WhatsApp.
- `demos/cortinas/` no usa el kit: es una app instalable de un solo archivo, con `sw.js` para abrir sin internet, y guarda lo que el visitante cambia. Al cambiarla, subir la versión en `sw.js`.
- `decorsanc/`: el mismo sistema preparado para un cliente. No aparece en los listados ni en buscadores.
- `migineco/`: demo preparado para un cliente (bandeja de WhatsApp con asistente y agenda). Un solo archivo, datos inventados, no guarda nada. No aparece en los listados ni en buscadores.
- `ideco/`: el mismo tipo de demo, preparado para una empresa de diseño y remodelación. No aparece en los listados ni en buscadores.
- `lasdelicias/`: demo preparado para una distribuidora de gas y agua (pedidos, repartidores, inventario, cuadre). Datos inventados que se guardan solo en el navegador del visitante. No aparece en los listados ni en buscadores.
- Otros demos preparados para un cliente, sin listar y fuera de buscadores: `eoysa/`, `chavarria/`, `fierronorte/` (archivos propios) y `flavitec/`, `cmsoccer/`, `ceinesfut/`, `esppnjosos/`, `reparacionesdiaz/`, `inversionesmori/`, `perurey/`, `kricos/`, `masiasys/` (usan una ficha del portafolio con el nombre del cliente; se crean con `pagina()` de `.github/scripts/links.mjs`).
- `demos/galletas/`, `demos/ingeniero-civil/`, `demos/agencia-de-viajes/`: páginas web de muestra, un solo archivo cada una.
- Para mostrar un demo con el nombre de un cliente: `misoftware360.com/demos/restaurante/?negocio=Nombre`.

- `demos/ver/?d=<codigo>`: demos que salen de una ficha (JSON) y no de programación. `kit/motor.js` convierte la ficha en pantallas (panel, lista, marcar, tablero, venta, agenda, chat, mapa, pedir, maquinas y precio). Cada ficha del portafolio tiene además su link limpio, `demos/<id>/`: después de agregar fichas, correr `node .github/scripts/links.mjs`. En `lista.json`, `cat` es el rubro del filtro y `img` indica que existe la portada `demos/<id>.webp`. Las del portafolio están en `demos/ver/fichas/`. Las de un cliente (con su nombre, logo y precio) no se guardan aquí, porque este repositorio es público: se piden por su código a la base de El Causa.
- Quien pide un software por WhatsApp recibe su demo solo: la IA escribe la ficha (función `demos` del repositorio de El Causa). La versión sin datos del cliente entra al portafolio con `.github/workflows/demos.yml`, cada 3 horas.

Fotos de Unsplash, productos de Fluent Emoji (MIT), banderas de circle-flags (MIT), íconos de Lucide (ISC), letras con licencia OFL.

## Agenda (/agenda)
`misoftware360.com/agenda`: el visitante elige llamada o videoconferencia, día y hora. La cita queda guardada en Google Calendar; también puede enviar la solicitud ya escrita por WhatsApp o correo. Si la conexión con Google Calendar no responde, se usa este modo y el equipo confirma la hora en el mismo chat.

- Horario, feriados, anticipación mínima, WhatsApp y correo: al inicio del `<script>` de `agenda/index.html`.
- Las horas se muestran en la zona horaria del visitante y el mensaje siempre lleva la hora de Lima.
- Links directos: `/agenda/?tipo=llamada` abre en llamada; `/agenda/?demo=hotel` llega con el tema ya escrito (los demos lo usan al terminar los pasos).

### Conexión con Google Calendar (activa desde el 25 de diciembre de 2026)
`agenda/google-calendar.gs` muestra solo las horas libres y guarda la cita al instante, con invitación por correo en las videoconferencias. Funciona como el proyecto "Agenda Mi Software 360" de script.google.com, en la cuenta cuyo calendario guarda las citas. Su enlace está en `SERVICIO`, en `agenda/index.html`.

- **Cambiar horario, feriados o límites:** editar `google-calendar.gs` y también el inicio del `<script>` de `agenda/index.html`; pegar el archivo en el proyecto y en Implementar, Gestionar implementaciones, editar la misma implementación con "Nueva versión" (así el enlace no cambia).
- El proyecto tiene agregado el servicio "Google Calendar API": hace que el botón de Meet de cada cita abra el enlace fijo del equipo.
- **Agregar a otra persona:** que comparta su calendario ("ver solo libre u ocupado") con esa cuenta, sumarla en la propiedad `EQUIPO` y ejecutar `preparar`.
- Las citas se guardan en el calendario de reuniones del equipo (propiedad `CALENDARIO`), y también se respeta lo que haya en el calendario principal de la cuenta.
- Las propiedades `EQUIPO`, `CALENDARIO` y `MEET` están en la configuración del proyecto, no en este repositorio, que es público.
- **Desactivar:** dejar `SERVICIO` vacío. Si el servicio falla o no responde, la página vuelve sola a la solicitud por WhatsApp.

## Sistemas de clientes (/app)
`misoftware360.com/app/?n=<nombre>` es el sistema real de un cliente (el básico): la misma ficha y las mismas pantallas de su demo, pero con usuarios, clave y datos guardados en un servidor. Nada del cliente está en este repositorio, que es público.

- `app/real.js`: entrar, primera clave, guardar, trabajar sin internet (los cambios esperan en el equipo y se envían solos), personas que usan el sistema, traer y descargar listas de Excel. `app/sw.js` permite abrir sin internet. `app/config.js`: dirección de la base; vacía = todavía no hay base creada y la página dice "Muy pronto".
- `kit/motor.js` recibe `R` cuando es un sistema real; sin `R` se comporta como demo. Al cambiar el motor, probar los dos casos y subir el número `?v=` en `demos/ver/index.html` y `app/index.html`.
- La base (tablas, permisos, copias diarias) y sus pruebas están en el repositorio de El Causa, `scripts/software/base/`.

## Precios
Están en la sección `#precios` de `index.html` (solo en la versión en español) y se mencionan en la portada y en `demos/index.html`. `/agenda/?plan=basico`, `estandar` o `avanzado` abre la agenda con el plan ya escrito.

## Visitas (/visitas)
`medir.js` suma, por día, visitas, demos abiertos y completados, clics a WhatsApp y citas. No usa cookies ni identifica a nadie, y no envía nada desde Europa. `misoftware360.com/visitas` muestra los números con un enlace que lleva la clave.

- Los totales se guardan en el proyecto "Visitas Mi Software 360" de script.google.com (`visitas/contador.gs`), que no pide permisos de la cuenta. Conserva 400 días.
- Su enlace está en `SERVICIO`, en `medir.js` y en `visitas/index.html`. La clave está en la propiedad `CLAVE` del proyecto, no en este repositorio, que es público. Para cambiarla: borrar esa propiedad y ejecutar `preparar`.
- Abrir `/visitas` marca ese equipo para que sus propias visitas no se cuenten.
- Para saber qué anuncio funciona, agregar `?utm_source=facebook` (o `instagram`, `tiktok`, `google`...) al link.
- **Desactivar:** dejar `SERVICIO` vacío en `medir.js`.
