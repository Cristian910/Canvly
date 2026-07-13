# Canvly — Creative Project Studio

**🔗 Demo en vivo:** [Canvly.app](https://canvly.vercel.app/) &nbsp;·&nbsp; **Repo:** [github.com/Cristian910/Canvly](https://github.com/Cristian910/Canvly)

**Una plataforma de gestión de proyectos creativos, pensada para freelancers y agencias que necesitan algo más profesional que una hoja de cálculo y más simple que Jira.**

Canvly resuelve un problema real: un diseñador o agencia que maneja varios proyectos con clientes distintos necesita una forma de planificar fases, subir entregas, recibir feedback puntual sobre una imagen, facturar y mantener al cliente informado — todo sin que el cliente tenga que aprender una herramienta compleja. Canvly separa esa experiencia en dos interfaces que comparten el mismo motor de datos: un **panel de agencia** denso y potente, y un **portal de cliente** minimalista pensado para aprobar en dos clics.

---

## Demo

| Rol | Usuario | Qué ve |
|---|---|---|
| **Agencia** | Sofía Herrera | Panel completo: dashboard, proyectos, timeline interactivo, calendario, clientes, facturación, plantillas, integraciones |
| **Cliente** | Valentina Pérez | Portal simplificado: sus proyectos, progreso, entregas para aprobar, espacio para dejar feedback |

No requiere backend — corre 100% en el navegador con datos de ejemplo. Los datos de la demo (fechas de fases, facturas, notificaciones) se recalculan automáticamente contra la fecha real del día en que se abre la app, así que **la demo nunca se ve "vieja"**, sin importar cuándo la mires.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 54 tests
npm run build    # build de producción
```

---

## Funcionalidades

### Panel de agencia

**Dashboard.** Pantalla de inicio con saludo contextual, métricas clave (proyectos activos, aprobaciones pendientes, entregas vencidas esta semana, facturas atrasadas, comentarios abiertos, notificaciones sin leer), un gráfico de dona de facturación construido en SVG puro, progreso de cada proyecto con barras animadas, próximos vencimientos y un feed de actividad agregado de todos los proyectos.

**Timeline interactivo.** El corazón del producto. Cada fase de un proyecto es un bloque que se arrastra para moverse en el tiempo o se redimensiona para cambiar su duración — con física de resorte (spring physics) en vez de animaciones lineales. Al mover una fase que se superpone con otra, un algoritmo de resolución de conflictos empuja en cascada las fases siguientes automáticamente, sin que el usuario tenga que reordenar nada a mano. Soporta zoom entre vista de día / semana / mes, pan con inercia, y funciona igual con mouse que con gestos táctiles (Pointer Events unificados). Clic derecho — o long-press en tablet — abre un menú contextual para editar, duplicar o eliminar una fase.

**Entregas con feedback posicionado.** En vez de un cuadro de comentarios genérico, el cliente puede hacer clic en cualquier punto exacto de una imagen entregada y dejar un comentario anclado a esa coordenada — "el azul acá se ve muy oscuro" apuntando literalmente al pixel en cuestión. Cada entrega mantiene historial de versiones, y tanto los comentarios posicionados como los generales admiten hilos de respuesta entre agencia y cliente.

**Calendario.** Vista de mes con todas las fases de todos los proyectos, y una vista de semana en formato agenda para ver el detalle día por día. Ambas muestran vencimientos próximos y sirven como una segunda forma de navegar el mismo timeline.

**Clientes, facturación, plantillas e integraciones.** Gestión de contactos, facturas con estados (borrador / enviada / pagada / vencida), plantillas de proyecto reutilizables para no arrancar de cero cada vez, y una pantalla de integraciones (Slack, Figma, Google Drive, Zapier) que documenta el patrón de conexión aunque no ejecute llamadas reales.

**Generador de propuestas.** Arma una propuesta con el detalle de fases y presupuesto lista para imprimir o exportar a PDF desde el diálogo nativo del navegador.

### Portal de cliente

Una experiencia deliberadamente reducida: el cliente ve sus proyectos, el progreso de cada uno, un banner cuando hay algo esperando su aprobación, y puede aprobar entregas o dejar feedback — sin la complejidad del panel de agencia. Misma base de datos, misma lógica de negocio, permisos distintos.

### Transversales

- **Bilingüe de verdad (ES/EN).** El selector de idioma en la barra lateral no es cosmético: cubre absolutamente todo el copy de la aplicación, incluidos los nombres de mes y día del eje del timeline, que se formatean con el locale correcto en vez de quedar hardcodeados.
- **Modo oscuro** con paleta propia — no es un filtro de inversión, cada superficie (incluyendo las tarjetas de color pastel de las métricas y los badges de estado) tiene su propio tratamiento para modo oscuro.
- **Responsive real, no "que no se rompa".** Sidebar de escritorio se convierte en un drawer deslizable en mobile, las pestañas con overflow scrollean en vez de desbordar la pantalla, los popups con posición absoluta (comentarios anclados, notificaciones, hints de onboarding) detectan el borde de la pantalla y se acomodan solos. Usa unidades de viewport dinámico (`dvh`) para no sufrir el clásico bug de `100vh` en navegadores móviles cuando la barra de direcciones se expande o colapsa.
- **Sistema de permisos por capacidad, no por rol.** En vez de tener `if (role === 'agent')` repartido por todo el código, cada componente pregunta `canEditTimeline`, `canApproveDelivery`, `canManageInvoices`, etc. (19 capacidades en total). Agregar un tercer rol el día de mañana implica tocar un solo archivo.
- **Command palette (⌘K)** para saltar a cualquier página o proyecto sin usar el mouse.
- **Tour de onboarding** en el primer login más hints contextuales que aparecen la primera vez que el usuario ve una función nueva (arrastrar fases, anclar comentarios, agregar una fase) y no vuelven a molestar una vez cerrados.

---

## Por qué destaca

La mayoría de los proyectos de portafolio de este tipo se quedan en un CRUD con tablas y formularios. Canvly apuesta por tres cosas que sí importan en un producto real:

1. **Una interacción difícil, bien resuelta.** El timeline con drag-and-drop, detección de colisiones y push en cascada no es un componente que se instala con `npm install`; la lógica de conflictos vive en `core/timeline/collision.ts` con tests dedicados, separada de la capa visual.
2. **Dos experiencias, un solo motor.** No hay dos apps ni dos bases de código — el mismo store y las mismas reglas de negocio alimentan un panel denso para power users y un portal simplificado para clientes, diferenciados únicamente por capacidades.
3. **Terminado de verdad, no solo la pantalla principal.** Estados vacíos, validación de formularios, confirmaciones antes de borrar, accesibilidad (roles ARIA, focus trap en modales, navegación por teclado), i18n completo y modo oscuro en cada rincón — el tipo de pulido que normalmente se sacrifica primero cuando el tiempo apremia, y que es precisamente lo que un reclutador técnico nota.

---

## Stack técnico

| Categoría | Tecnología |
|---|---|
| Framework | React 19 + TypeScript (strict) + Vite |
| Estado | Zustand, con slices por dominio y persistencia en `localStorage` |
| Animación | Framer Motion — drag con física de resorte, layout transitions, animaciones de entrada/salida |
| Internacionalización | react-i18next (namespaces tipados) + un sistema propio de `locale` para el resto de la app, sincronizados |
| Estilos | Tailwind CSS v4 |
| Listas grandes | TanStack Virtual — virtualización de altura variable con medición real post-render |
| Drag & drop | dnd-kit (reordenamiento de fases) |
| Testing | Vitest + Testing Library — 54 tests (permisos, detección de colisiones, snapping del timeline, navegación por teclado del Combobox) |
| Enrutamiento | React Router v7, con code-splitting por ruta (`lazy()`) |

---

## Arquitectura

```
src/
├── app/           → Interfaz de agencia (panel denso, todas las funciones)
├── portal/        → Interfaz de cliente (portal simplificado)
├── features/      → Un módulo por funcionalidad (timeline, deliveries, projects, billing...)
├── headless/      → 5 componentes headless propios, con ARIA completo:
│                    Combobox, Modal (focus trap), Tabs, Tooltip (viewport-aware), ContextMenu
├── core/          → Lógica de dominio sin JSX: permisos, i18n, algoritmos del timeline
├── store/         → Estado global (Zustand) por dominio
├── mocks/         → Datos de ejemplo + sistema de desplazamiento de fechas
└── types/         → Tipos compartidos
```

`app/` y `portal/` comparten exactamente el mismo `store` y las mismas reglas de negocio — la única diferencia es qué capacidades tiene cada rol y qué pantallas se montan. Clean Architecture aplicada a un frontend: la lógica de negocio (`core/`) no sabe nada de React.

---

## Calidad

- **0 errores de TypeScript** en modo estricto.
- **54 tests** pasando (Vitest + Testing Library).
- **Build de producción limpio**, con code-splitting por ruta.
- **0px de overflow horizontal** verificado en las 8 páginas principales, en mobile (375px) y tablet (768px).
- Accesibilidad: roles ARIA en todos los componentes interactivos, focus-visible en cada control, focus trap en modales, navegación completa por teclado en el Combobox y el menú contextual.

---

## Próximos pasos

Documentado con honestidad, porque un roadmap también dice algo del criterio de quien lo escribe:

- Exportación real de propuestas a PDF con `jsPDF` (ya está como dependencia, hoy se usa impresión del navegador).
- Tests de componentes para el Dashboard y el Calendario (los algoritmos core ya están cubiertos; falta la capa de UI).
- Terminar de migrar el sistema de traducciones a `react-i18next` en todos los módulos — hoy convive con un sistema más simple basado en `localStorage` que cubre el 100% del copy pero duplica un poco de lógica.

---
