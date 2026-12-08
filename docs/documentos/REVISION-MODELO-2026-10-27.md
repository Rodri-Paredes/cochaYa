# Revisión del modelo docente — DOC-04

Fecha: 27 de octubre de 2026. Alcance: formato y ampliación de evidencias del avance hasta el capítulo IV.

## Documento vigente

- Entrega integrada: [Proyecto_de_Grado_Reyes_Paredes_Para_Tutor.docx](../entrega/Proyecto_de_Grado_Reyes_Paredes_Para_Tutor.docx).
- Fuente anterior conservada: `docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Con_Capitulo_IV.docx`.
- Modelo: `/home/rodriparedes/Downloads/PG - MODELO_ITERATIVO 1.pdf`, 219 páginas.
- SHA-256 del modelo: `e2d1f50fb9f9f20a5734459b894d8bcdbd683163fe76d176da28b561a5b28da5`.
- SHA-256 de la entrega: `85696ed728868b1336ed55f29c3bd1eaf00929ceef2c5a37a71885019334de2e`.

Esta revisión sustituye el formato A4 y la numeración de figuras de DOC-03. No modifica el software, los archivos originales de Descargas ni la entrega integrada anterior. No se realizaron nuevas pruebas funcionales ni capturas de navegador durante esta revisión: se incorporaron evidencias auténticas archivadas, con su fecha y alcance.

## Comparación de formato

Se inspeccionó el PDF de referencia visualmente y mediante medición de fuentes, posiciones y tamaño de página; las páginas físicas 1, 6–10, 15, 30–31, 61, 122, 126 y 138 sirvieron para contrastar portada, índices, cuerpo, separadores, cuadros y fórmulas.

| Elemento | Aplicación en el Word |
| --- | --- |
| Papel | Carta, 612 × 792 puntos, en todas las páginas |
| Cuerpo | Arial 11, justificado, interlineado 1,5 |
| Márgenes | Preliminares/introducción: aproximadamente 3 cm a izquierda y 2 cm a derecha; capítulos: 2,54 cm; superior/inferior: 2,54 cm |
| Jerarquía | Apartados principales en negrita y mayúscula; subapartados en cursiva y mayúscula |
| Portadillas | Títulos centrados Arial 26 en negrita; sin número visible |
| Numeración | Arábiga superior derecha desde la introducción; preliminares y separadores sin número visible |
| Índices | Capítulos centrados; apartados en negrita; subapartados en cursiva; guías de puntos y páginas verificadas |
| Listas | Contenido, cuadros, tablas, figuras, apéndices y anexos separados |
| Cuadros y figuras | Numeración por capítulo, pies y fuentes centrados en cursiva; rejillas negras en cuadros/tablas |
| Identidad | Datos propios del autor, tutor y proyecto; logotipo de la misma universidad extraído del modelo |

Se reproduce el sistema de formato del ejemplo sobre el contenido propio. La cantidad de páginas y la longitud de los capítulos difieren del proyecto usado como modelo.

## Capturas del capítulo III

Se amplió de ocho a dieciséis capturas reales de interfaz. Las vistas estrechas se identifican como web adaptable; no se presentan como pantallas nativas de Expo. El entorno de demostración usa datos sintéticos. Se preservan los estados vacíos y la atribución de OpenStreetMap.

Directorio base B: `docs/evidencias/2026-10-18T213107918Z/tema/`.

| Figura | Evidencia archivada | Tratamiento |
| --- | --- | --- |
| 3.1 Acceso | `docs/evidencias/2026-10-17/auth/login-keyboard-390.png` | Imagen íntegra; contraseña enmascarada |
| 3.2 Registro | B + `public-register-390.png` | Recorte (0, 0, 378, 678) |
| 3.3 Panel ciudadano | B + `citizen-dashboard-1366.png` | Imagen íntegra |
| 3.4 Formulario | Captura recortada ya integrada en DOC-03, fechada 18/10 | Se conserva el recorte de ubicación, datos y fotografías |
| 3.5 Mapa | B + `citizen-map-1366.png` | Imagen íntegra |
| 3.6 Marcador | B + `citizen-city-map-popup-390.png` | Recorte (10, 400, 370, 1095) |
| 3.7 Administración | `docs/evidencias/2026-10-16/tema/admin-admin-1366.png` | Imagen íntegra |
| 3.8 Usuarios | B + `admin-catalogs-1366.png` | Recorte (280, 190, 1325, 585) |
| 3.9 Catálogos y cuadrillas | B + `admin-catalogs-1366.png` | Recorte (280, 605, 1325, 1350) |
| 3.10 Trabajo técnico | B + `technician-technician-1366.png` | Imagen íntegra |
| 3.11 Historial | B + `citizen-my-reports-detail-1366.png` | Imagen íntegra |
| 3.12 Avisos | B + `citizen-notifications-1366.png` | Imagen íntegra |
| 3.13 Perfil | B + `citizen-profile-1366.png` | Imagen íntegra |
| 3.14 Detalle adaptable | B + `citizen-my-reports-detail-390.png` | Imagen íntegra |
| 3.15 Error de ruta | `docs/evidencias/2026-10-16/route-loading/CP-42-recuperacion-pantalla.png` | Imagen íntegra |
| 3.16 Indicadores | B + `admin-analytics-1366.png` | Imagen íntegra; gráfica vacía expresamente descrita |

Los recortes añadidos solo seleccionan una región de la captura original; no se alteraron controles, textos ni resultados. Las figuras del capítulo II conservan su carácter de modelos y prototipos de diseño.

## Verificación realizada

- Render final de **119 páginas**: 15 preliminares, 8 portadillas y 96 páginas numeradas.
- Inspección visual de todas las páginas; segunda comprobación de índices y páginas afectadas tras compactar la conclusión del capítulo IV para eliminar una página con cuatro líneas aisladas.
- **192 destinos** de índice: 118 de contenido, 36 cuadros, 6 tablas, 26 figuras, 5 apéndices y 1 anexo. Los cuatro capítulos se muestran sin página en su rótulo, como en el ejemplo.
- **188 referencias PAGEREF** contrastadas con la paginación final; cero discrepancias. Ningún enlace interno apunta a un marcador inexistente.
- **96 encabezados numerados** comprobados contra el orden del documento; cero discrepancias. Capítulos I, II, III y IV comienzan en páginas 9, 14, 39 y 77.
- **26 figuras**, de las cuales 16 son capturas del capítulo III; 42 tablas/cuadros de contenido y una tabla sin bordes para componer la portada.
- **10 expresiones matemáticas nativas editables** conservadas; capítulo IV con método pragmático. Comprobación aritmética: 720 × 35 = 25.200; base 28.860; reserva 2.886; total 31.746; desembolso con reserva 2.706; sensibilidad 26.202–37.290.
- Documento ZIP/OOXML íntegro. No hay texto con la marca anterior ni el término vetado en sus partes XML. No se detectaron caracteres fuera de los límites revisados del render.
- La revisión visual se realizó mediante el render local; no se comprobó esta copia en Microsoft Word del tutor. Un cambio posterior de texto, fuente o impresora puede requerir actualizar y revisar los campos de página.

## Límites académicos y siguiente paso

Las 139 comprobaciones técnicas del 17/10 y las mediciones locales del 16/10 se registran con fecha y alcance. No equivalen a la aprobación de los 72 casos académicos ni a la participación de 70 personas. Continúan pendientes la aceptación con participantes, el recorrido nativo completo, el push físico y la comprobación del conjunto controlado de indicadores. El documento queda preparado como avance hasta el capítulo IV; no afirma aprobación del tutor ni finalización integral del software.

Mantener el DOCX y este registro en el repositorio privado. Para continuar, editar esta versión y volver a renderizar y conciliar los índices; no partir de la copia histórica del capítulo IV separado.
