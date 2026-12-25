# misoftware360-web
Website of Mi Software 360 (misoftware360.com)

## Demos (/demos)
Cada demo es una carpeta con su propio link, por ejemplo `misoftware360.com/demos/restaurante`. No usan servidor ni base de datos: los datos son inventados, se guardan en el navegador de cada visitante y se renuevan solos cada día.

- `demos/kit/`: lo que comparten todos (estilo base, guía paso a paso, cobros, recibos, íconos, letras).
- `demos/<demo>/index.html`: colores y estilo propio. `demos/<demo>/app.js`: datos de ejemplo y pantallas.
- `demos/<demo>/og.jpg`: imagen que aparece al compartir el link por WhatsApp.
- Para mostrar un demo con el nombre de un cliente: `misoftware360.com/demos/restaurante/?negocio=Nombre`.

Fotos de Unsplash, productos de Fluent Emoji (MIT), banderas de circle-flags (MIT), íconos de Lucide (ISC), letras con licencia OFL.

## Agenda (/agenda)
`misoftware360.com/agenda`: el visitante elige llamada o videoconferencia, día y hora, y la solicitud sale por WhatsApp (o correo) ya escrita. No usa servidor ni guarda datos: el equipo confirma la hora en el mismo chat, así que la página no sabe qué horas ya están ocupadas.

- Horario, feriados, anticipación mínima, WhatsApp y correo: al inicio del `<script>` de `agenda/index.html`.
- Las horas se muestran en la zona horaria del visitante y el mensaje siempre lleva la hora de Lima.
- Links directos: `/agenda/?tipo=llamada` abre en llamada; `/agenda/?demo=hotel` llega con el tema ya escrito (los demos lo usan al terminar los pasos).
