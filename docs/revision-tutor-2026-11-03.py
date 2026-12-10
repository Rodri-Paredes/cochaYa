# Constructor de una versión base: la revisión final incorpora ajustes posteriores de diagramas, tablas, índices y evidencia.
from docx import Document
from docx.shared import Inches,Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
from copy import deepcopy
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1];source=root/'docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Para_Tutor.docx';out=root/'docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Revision_Tutor_Borrador.docx';ev=root/'docs/evidencias/2026-11-03-tutor';diags=ev/'diagramas'
doc=Document(source);P=doc.paragraphs;T=doc.tables

def change(p,text):
 ts=p._p.xpath('.//w:t')
 if not ts:p.add_run(text);return
 ts[0].text=text
 for t in ts[1:]:t.text=''
def before(anchor,text,style='Normal'):
 p=doc.add_paragraph(style=style);p.add_run(text);anchor._p.addprevious(p._p);return p
def picture_before(anchor,path,width=5.85,maxheight=6.8):
 from PIL import Image
 im=Image.open(path);w,h=im.size;p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER
 if h/w*width>maxheight:p.add_run().add_picture(str(path),height=Inches(maxheight))
 else:p.add_run().add_picture(str(path),width=Inches(width))
 anchor._p.addprevious(p._p);p.paragraph_format.keep_with_next=True;return p
def picture_replace(p,path,width=5.85,maxheight=6.8):
 from PIL import Image
 im=Image.open(path);w,h=im.size;p.clear();p.alignment=WD_ALIGN_PARAGRAPH.CENTER
 if h/w*width>maxheight:p.add_run().add_picture(str(path),height=Inches(maxheight))
 else:p.add_run().add_picture(str(path),width=Inches(width))
 p.paragraph_format.keep_with_next=True

def setrows(table,rows):
 template=deepcopy(table.rows[-1]._tr)
 while len(table.rows)>1:table._tbl.remove(table.rows[-1]._tr)
 for row in rows:
  table._tbl.append(deepcopy(template));r=table.rows[-1]
  for c,txt in zip(r.cells,row):
   c.text=txt
   for para in c.paragraphs:
    para.paragraph_format.space_after=Pt(1);para.paragraph_format.space_before=Pt(1)
    for run in para.runs:run.font.name='Arial';run.font.size=Pt(9)

def extra_heading(anchor,title):return before(anchor,title,'Heading 3')
def diagram(anchor,title,name):
 caption=before(anchor,'Figura 2.0: '+title,'Figure Caption');caption.paragraph_format.keep_with_next=True
 picture_before(anchor,diags/(name+'.png'));before(anchor,'Fuente: Elaboración propia a partir de la implementación, 2026.','Source');return caption
# Antecedentes, delimitación, método y fundamentos.
change(P[259],P[259].text.replace('en la ciudad de Cochabamba','en el municipio de Cochabamba'))
change(P[279],'• El ámbito del proyecto es el municipio de Cochabamba. Para la demostración, el prototipo solo acepta ubicaciones dentro de un rectángulo urbano configurado (latitudes −17,46 a −17,33 y longitudes −66,23 a −66,09). Es una cobertura operativa aproximada: no es un límite administrativo ni representa la totalidad del municipio. Un piloto institucional requeriría validar su delimitación con información oficial.')
change(P[300],'Las respuestas abiertas se leerán y codificarán por temas, como comprensión, navegación, ubicación y seguimiento; se registrarán ejemplos anónimos y se revisarán categorías cuando aparezcan dificultades nuevas. Para cada tarea se calcularán frecuencias de finalización, errores, solicitudes de ayuda y mediana de tiempo, con sus denominadores. Una matriz por rol y tarea relacionará estos resultados con las respuestas cerradas y los temas abiertos: se buscarán coincidencias y discrepancias antes de priorizar mejoras. La interpretación describirá la muestra efectiva y no generalizará los hallazgos al municipio.')
change(P[312],P[312].text+' Como referencia conceptual, NIST (2012) describe la atención de incidentes mediante etapas, registro de decisiones y revisión posterior; aunque su guía se refiere a seguridad informática, estos principios de organización se adaptan aquí al contexto de incidencias urbanas, sin equiparar ambos dominios.')
change(P[316],P[316].text+' En Bolivia, la Constitución reconoce el derecho a la privacidad y a acceder a la información (art. 21) y establece la acción de protección de privacidad frente al tratamiento indebido de datos (art. 130). En este prototipo académico se aplica minimización de datos y acceso por rol; no se afirma que se trate de un servicio público oficial (Estado Plurinacional de Bolivia, 2009).')
change(P[318],'Un mapa de calor comunica la concentración relativa de puntos mediante intensidad cromática; las zonas más intensas agrupan más registros en el conjunto filtrado, mientras que los marcadores facilitan identificar y consultar casos individuales (Esri, s. f.). En cochaYa! la API agrupa coordenadas en celdas aproximadas de 0,002 grados y el panel dibuja gradientes por celda: es una visualización de concentración, no una estimación estadística de densidad continua ni de gravedad. Debe leerse con el período y los filtros, sin interpretar la ausencia de reportes como ausencia de problemas.')
change(P[333],'La autenticación comprueba la identidad y la autorización verifica el permiso sobre cada recurso. La implementación guarda contraseñas con bcrypt y sal, con factor de costo 10; no devuelve el hash al cliente. El JWT firmado expira a los 15 minutos y contiene referencias a usuario y sesión. El token aleatorio de renovación tiene vigencia de siete días y el servidor almacena su hash SHA-256; el cierre marca la sesión como revocada, por lo que el middleware rechaza también los JWT asociados. HTTPS está previsto para el piloto y aún requiere configuración. OWASP Foundation (s. f.-a) recomienda funciones adaptativas para contraseñas y proteger los identificadores de sesión.')
change(P[335],'Git conserva versiones del código y el backlog en archivos del repositorio organiza las tareas y criterios. Se previó el uso de tableros y herramientas de diseño adicionales; su utilización efectiva solo se acreditará con evidencia verificable. Las credenciales permanecen fuera del repositorio y cada entrega debe registrar alcance y limitaciones.')
# Siglas insertadas antes de la primera entrada existente.
for text in ['API REST: Interfaz de programación de aplicaciones con estilo arquitectónico REST.','HTTPS: HTTP protegido mediante TLS.','JWT: Token web JSON.','QA: Aseguramiento de la calidad.','TLS: Seguridad de la capa de transporte.','UTC: Tiempo universal coordinado.']:
 before(P[223],text)
# Reglas y casos de uso.
change(P[411],'4. Para atender, establece prioridad y selecciona un técnico activo; puede añadir una cuadrilla activa que incluya al responsable.')
change(P[412],'5. El servidor comprueba permisos y versión vigente y registra la asignación. El caso conserva el estado recibido hasta que se inicie la atención.')
change(P[418],'Precondiciones: Existe un técnico responsable asignado; el caso está recibido o en proceso.')
change(P[420],'2. Si el caso está recibido, inicia la atención para cambiarlo a en proceso. Después registra observaciones y evidencia cuando corresponda.')
change(P[423],'5. La actualización conserva evidencia, autor y fecha; la finalización técnica cambia el estado a finalizado. La validación administrativa posterior registra el cierre.')
change(P[459],'El dominio comprende usuarios, sesiones, incidencias, cuadrillas, categorías y avisos. La asignación vigente se guarda en la incidencia y sus cambios se agregan a history; los eventos no constituyen una colección independiente. Cada incidencia tiene un reportante, puede tener un responsable y una cuadrilla, y contiene múltiples eventos. Una cuadrilla agrupa técnicos; una cuenta puede registrar numerosas incidencias. Las fotografías se referencian en GridFS. El modelo expresa los objetos y relaciones utilizados por el código.')
change(P[463],'Las fotografías se almacenan en GridFS y se recuperan después de comprobar la autorización. La asignación se representa mediante assignedTo y assignedTeam dentro de incidents, y sus eventos se embeben en history. Los reintentos de creación usan operationKey junto con reportedBy; no existe una colección separada de operaciones.')
change(P[473],'La cuenta activa y la contraseña se validan antes de emitir una sesión. El cliente recibe un JWT de acceso y un token aleatorio de renovación, nunca el hash de contraseña. El cierre revoca la sesión en el servidor; el acceso a cada recurso comprueba sesión activa y rol.')
change(P[478],'La API valida el contenido y guarda las fotografías en GridFS junto con sus referencias en la incidencia. Un reintento con la misma clave del mismo reportante devuelve la incidencia existente. Los avisos internos se sincronizan después de persistir el caso; la entrega push externa requiere configuración adicional.')
change(P[483],'La asignación actualiza responsable, cuadrilla y un evento de historial; no modifica por sí sola el estado recibido. La API comprueba la versión cuando se proporciona y rechaza cambios concurrentes incompatibles. El inicio de atención es una operación posterior.')
change(P[488],'El flujo principal es recibido → en proceso → finalizado por técnico → cierre validado. Rechazado y duplicado son decisiones administrativas aplicables desde recibido. La asignación o reasignación conserva el estado actual; los avances se registran en proceso. El cierre validado exige una decisión administrativa motivada.')
change(P[508],'La API recibe y devuelve JSON. Las rutas protegidas usan Authorization: Bearer <JWT>. Los errores siguen la forma {"message":"descripción"}: 400 por datos inválidos, 401 por sesión ausente o inválida, 403 por rol o recurso no autorizado, 404 por registro inexistente y 409 por conflicto o transición incompatible. La creación correcta responde 201; un reintento idempotente puede devolver 200.')
change(P[510],'El administrador revisa y establece la prioridad de forma explícita. El panel implementado muestra conteos por estado y categoría, promedio de cierre de casos validados, serie diaria y concentración geográfica; la aplicación no calcula automáticamente un porcentaje de cierre de cohorte ni asigna prioridad mediante una fórmula de recurrencia.')
mcap=before(P[518],'Figura 2.0: Registro de trabajo y prioridades del proyecto','Figure Caption');mcap.paragraph_format.keep_with_next=True;picture_before(P[518],ev/'gestion-backlog.png',width=5.85,maxheight=5.8);before(P[518],'Fuente: Extracto del backlog del repositorio de cochaYa!, consultado el 3 de noviembre de 2026.','Source');before(P[518],'El archivo presenta prioridades y trabajo pendiente vinculados con criterios. Constituye evidencia del registro del trabajo; las reuniones y sprints efectivos requieren registros adicionales para documentarse como realizados.')
change(P[513],'Los indicadores implementados se calculan sobre el filtro aplicado. El total y las categorías incluyen los estados presentes en ese conjunto; el promedio de cierre utiliza únicamente casos con estado closed y fecha de cierre. Las métricas adicionales, como el porcentaje de cierre de cohorte, se consideran propuestas o cálculos manuales hasta su implementación.')
# Tablas de implementación real.
setrows(T[7],[('users','_id, name, email, password, role, active','Correo único; contraseña con bcrypt.'),('incidents','title, category, status, location, reportedBy, assignedTo, assignedTeam, history[], images[]','Historial embebido; referencias a usuario y cuadrilla.'),('teams','name, active, members[]','Integrantes técnicos; baja lógica.'),('categories','code, name, active','Código único e inmutable.'),('notifications','user, incident, event, title, readAt','Aviso por usuario y evento.'),('sessions','user, refreshHash, expiresAt, revoked','Sesión de renovación y revocación.'),('pushdevices / pushdeliveries','user, token; entregas y recibos','Registro y seguimiento de envíos push.'),('evidence.files / evidence.chunks','metadatos, bytes y fragmentos','Archivos GridFS referidos por incidents.')])
setrows(T[8],[('incidents.location','2dsphere','Proximidad geográfica.'),('incidents.reportedBy + createdAt','Compuesto','Listado del ciudadano.'),('incidents.assignedTo + createdAt','Compuesto','Tareas asignadas.'),('incidents.status + category + createdAt','Compuesto','Filtros y bandeja.'),('incidents.reportedBy + operationKey','Único parcial','Evitar duplicados por reintento del mismo ciudadano.'),('notifications.user + event','Único','Evitar un segundo aviso del mismo evento.'),('sessions.refreshHash','Único','Localizar una sesión de renovación.')])
setrows(T[9],[('Nuevo registro','Recibido','Ciudadano, datos y fotografía válidos.'),('Recibido','Recibido','Asignación o reasignación por administrador; historial.'),('Recibido','En proceso','Técnico asignado o administrador inicia; responsable activo.'),('Recibido','Rechazado','Administrador y motivo.'),('Recibido','Duplicado','Administrador, motivo y caso principal activo de la misma categoría.'),('En proceso','En proceso','Avance o reasignación; historial.'),('En proceso','Finalizado por técnico','Observación y fotografía de evidencia.'),('Finalizado por técnico','Cierre validado','Administrador con motivo.')])
setrows(T[10],[('POST /api/auth/register','Público','Crear cuenta ciudadana.'),('POST /api/auth/login','Público','Autenticar y abrir sesión.'),('POST /api/incidents','Ciudadano','Crear reporte y guardar evidencia.'),('GET /api/incidents/nearby','Autenticado','Consultar coincidencias cercanas.'),('GET /api/incidents/:id','Propietario o personal autorizado','Consultar detalle e historial.'),('PUT /api/incidents/:id','Administrador o técnico autorizado','Asignar, iniciar, avanzar, finalizar o validar según rol.'),('GET /api/admin/dashboard','Administrador','Consultar agregados e indicadores.'),('GET /api/notifications','Autenticado','Consultar avisos propios.'),('PUT /api/catalogs/teams/:id','Administrador','Editar o desactivar cuadrilla.'),('DELETE /api/incidents/:id','Autenticado','Responde 405; se conserva la incidencia.')])
setrows(T[11],[('Total y estados','Conteo del filtro; estados por separado.','Incluye los estados presentes en el conjunto.'),('Categorías','Conteo agrupado por category.','Distribución de reportes filtrados.'),('Tiempo medio de cierre','Promedio de closedAt − createdAt en casos closed.','Muestra de cierres validados.'),('Serie diaria','Conteos por fecha America/La_Paz.','Registro diario, no reparación diaria.'),('Concentración','Agrupación aproximada en celdas de 0,002 grados.','Intensidad relativa, no gravedad.'),('Cierre de cohorte','Cálculo manual: cerrados / válidos × 100.','Propuesto; no figura como tarjeta calculada.')])
# Corregir expectativas académicas inconsistentes.
for t in T:
 for row in t.rows:
  if row.cells and row.cells[0].text.strip()=='CN-18':
   row.cells[2].text='Con asignación válida: permanece Recibido y aumenta la versión; la atención se inicia por separado. Prioridad sin motivo se rechaza.'
  if row.cells and row.cells[0].text.strip()=='CN-05':
   row.cells[1].text='Solicitar GET /api/admin/dashboard con U-C01.'
for row in T[30].rows[1:3]:row.cells[2].text='Cierre validado'
# Datos de cohorte y validación.
change(P[710],'La consulta controlada contiene cinco registros: un duplicado, un recibido, uno en proceso y dos con cierre validado. El panel muestra cinco reportes, un caso en proceso, dos cierres y una media de 1,50 días (36 horas). El 50 % de cierre se calcula manualmente como 2 / (5 − 1 duplicado) × 100; esa tasa no está implementada como indicador propio.')
change(P[711],'El total de cinco registros incluye el duplicado; el denominador manual de cuatro casos válidos lo excluye. Los conteos por categoría del panel se calculan sobre los cinco registros, de acuerdo con el filtro aplicado. La comparación se efectuó con datos sintéticos en MongoDB temporal aislado.')
change(P[713],'Para la ejecución del 3 de noviembre se contrastaron los cinco documentos persistidos con GET /api/admin/dashboard y la vista web filtrada del 1 al 3 de septiembre. Se verificaron total, estados, categoría, muestra de cierre y media. El porcentaje de cierre se conserva como cálculo manual; tiempos de primera asignación y mediana no se presentan como funciones existentes del panel.')
picture_replace(P[716],ev/'panel-cohorte.png',width=5.85,maxheight=6.8)
change(P[717],'Fuente: Captura de cochaYa! web, 3 de noviembre de 2026; cohorte sintética en MongoDB temporal aislado.')
change(P[718],'La captura muestra cinco reportes, un caso en proceso, dos cierres validados y un tiempo medio de 1,50 días. El gráfico por categoría presenta dos baches, una luminaria, un caso de áreas verdes y uno de agua; el duplicado está incluido en el total. La capa de concentración se superpone a la cartografía de OpenStreetMap disponible durante la captura.')
change(P[719],'La respuesta de la API coincidió con los conteos y la media calculados para esta cohorte. El resultado no demuestra validación con usuarios ni el porcentaje de cierre como indicador implementado. La disponibilidad de teselas de mapa depende de conectividad externa.')
change(P[743],'Se definen 72 casos académicos planificados: 28 de caja negra, 5 de caja blanca, 7 unitarios, 6 de integración y sistema, 7 de seguridad, 5 de rendimiento, 6 de compatibilidad y accesibilidad, 5 de recuperación y 3 de usabilidad. El 3 de noviembre se ejecutaron 139 comprobaciones automatizadas de integración sobre MongoDB temporal aislado; estas verificaciones no equivalen a la ejecución ni aprobación de los 72 casos académicos.')
change(P[747],'La asignación conserva el estado recibido. Posteriormente el técnico autorizado inicia la atención, registra avances y finaliza con observación y evidencia; el administrador valida el cierre. La versión web adaptable no se presenta como una prueba nativa. La apertura y un envío desde iPhone fueron comunicados por el usuario, pero falta documentar la versión exacta de iOS, Expo Go y la evidencia de esa ejecución.')
# Diagramas y reorganización de los apartados.
extra_heading(P[455],'2.3.2. DIAGRAMA DE COMPONENTES');diagram(P[455],'Componentes de cochaYa!','componentes')
extra_heading(P[455],'2.3.3. DIAGRAMA DE DESPLIEGUE');diagram(P[455],'Despliegue local y servicios previstos','despliegue')
change(P[455],'2.3.4. DIAGRAMA DE CLASES DEL DOMINIO');picture_replace(P[457],diags/'clases.png')
change(P[460],'2.3.5. DISEÑO DOCUMENTAL DE LA BASE DE DATOS');diagram(P[461],'Colecciones y referencias documentales de MongoDB','colecciones')
change(P[464],'2.3.6. ÍNDICES Y VALIDACIONES DE DATOS')
for title,name,caption in [('2.4.1. DIAGRAMA GENERAL DE ACTIVIDADES','actividad-general','Actividades generales de gestión'),('2.4.2. ACTIVIDADES DEL REGISTRO DE INCIDENCIAS','actividad-registro','Actividades del registro ciudadano'),('2.4.3. ACTIVIDADES DE REVISIÓN Y ASIGNACIÓN','actividad-asignacion','Actividades de revisión y asignación'),('2.4.4. ACTIVIDADES DE ATENCIÓN Y CIERRE','actividad-atencion','Actividades de atención y validación')]:
 extra_heading(P[469],title);diagram(P[469],caption,name)
change(P[469],'2.4.5. SECUENCIA DE AUTENTICACIÓN');picture_replace(P[471],diags/'secuencia-autenticacion.png')
change(P[474],'2.4.6. SECUENCIA DE REGISTRO DE INCIDENCIA');picture_replace(P[476],diags/'secuencia-registro.png')
change(P[479],'2.4.7. SECUENCIA DE ASIGNACIÓN DE CUADRILLA');picture_replace(P[481],diags/'secuencia-asignacion.png')
extra_heading(P[484],'2.4.8. SECUENCIA DE ATENCIÓN Y CIERRE');diagram(P[484],'Secuencia de atención técnica','secuencia-atencion');diagram(P[484],'Secuencia de validación de cierre','secuencia-cierre');diagram(P[484],'Secuencia de rechazo motivado','secuencia-rechazo');diagram(P[484],'Secuencia de identificación de duplicado','secuencia-duplicado');diagram(P[484],'Secuencia de consulta de indicadores','secuencia-indicadores')
extra_heading(P[484],'2.4.9. SECUENCIA DE NOTIFICACIONES');diagram(P[484],'Secuencia de avisos internos','secuencia-avisos')
change(P[484],'2.4.10. CICLO DE VIDA DE UNA INCIDENCIA');picture_replace(P[486],diags/'estados.png')
# Contratos de ejemplo abreviados y verificables.
before(P[509],'Ejemplo abreviado de creación: POST /api/incidents con {\"title\":\"Bache de prueba\",\"description\":\"Deterioro en vía pública\",\"category\":\"potholes\",\"latitude\":-17.3895,\"longitude\":-66.1568,\"images\":[\"data:image/png;base64,<contenido>\"],\"operationKey\":\"ensayo-001\"}. Una respuesta 201 incluye {\"_id\":\"<id>\",\"status\":\"pending\",...}; los marcadores entre ángulos representan valores abreviados.')
before(P[509],'Ejemplo de asignación: PUT /api/incidents/{id} con {"assignedTo":"<id-técnico>","assignedTeam":"<id-cuadrilla>","note":"Asignación revisada","version":0}. Respuesta 200: {"_id":"<id>","status":"pending","__v":1, ...}. El identificador y las fotografías son datos del caso; los valores mostrados son esquemáticos.')
before(P[509],'Ejemplo de error: GET /api/admin/dashboard sin credenciales responde 401 con {"message":"Inicia sesión para continuar"}; una sesión ciudadana recibe 403. El servidor rechaza DELETE /api/incidents/{id} con 405, por lo que los catálogos se desactivan mediante PUT y los reportes conservan su historial.')
# Evidencias HTTP reales y su relación con los casos.
head=before(P[749],'3.19. EVIDENCIA TÉCNICA DE API Y PERSISTENCIA','Heading 2')
before(P[749],'Las siguientes capturas son registros del ejecutor de solicitudes HTTP utilizado el 3 de noviembre de 2026 contra Express y MongoDB temporal. Muestran datos sintéticos y campos seleccionados; no son capturas de Postman. El análisis de imágenes se simuló exclusivamente para la fotografía de prueba; esta ejecución no evalúa la precisión del clasificador. Las respuestas completas y la consulta de persistencia se conservan con la evidencia técnica.')
mapcap=before(P[749],'Cuadro 3.21: Correspondencia entre casos y evidencias ejecutadas','Cuadro Caption');mapcap.paragraph_format.keep_with_next=True
mapping=doc.add_table(rows=1,cols=2);mapping.style=T[34].style;mapping.cell(0,0).text='Caso';mapping.cell(0,1).text='Evidencia de ejecución'
setrows(mapping,[('CN-02','Comprobación automatizada de contraseña incorrecta; figura de integración.'),('CN-07 y CN-18','Registro POST y asignación PUT; figura 3.18.'),('CN-20','Conflicto de versión 409; figura 3.19.'),('CN-24','Cierre técnico con evidencia y rechazo sin fotografía; figuras 3.20 y 3.21.'),('CN-26','Comprobación automatizada de acceso ajeno y fotografías en integración.'),('CN-27','Consulta de avisos e historial; figura 3.26.'),('CN-28','Consulta de indicadores controlados; figura 3.27.')]);P[749]._p.addprevious(mapping._tbl);before(P[749],'Fuente: Elaboración propia a partir de las ejecuciones de prueba, 2026.','Source')
labels=['Consultas de usuarios y cuadrillas','Registro y asignación de una incidencia','Conflicto de versión e inicio de atención','Avance técnico y validación de evidencia','Finalización técnica y cierre administrativo','Autenticación ausente e inválida','Permisos y validación de entrada','Identificador inexistente y tamaño de fotografía','Borrado no admitido y persistencia en MongoDB','Historial de incidencia y avisos','Consulta de indicadores con cohorte controlada']
newfig=[]
for n,label in enumerate(labels,1):
 cap=before(P[749],f'Figura 3.{16+n}: {label}','Figure Caption');cap.paragraph_format.keep_with_next=True;newfig.append(cap)
 picture_before(P[749],ev/f'api-{n:02}.png',width=5.85,maxheight=6.6)
 before(P[749],'Fuente: Ejecución local de cochaYa! con datos sintéticos, 3 de noviembre de 2026.','Source')
for i,(path,label) in enumerate([('pruebas-integracion.png','Resultados de integración y salida del servidor'),('pruebas-unitarias.png','Resultados de las pruebas unitarias'),('rendimiento-recuperacion.png','Medición de rendimiento y restauración')],28):
 cap2=before(P[749],f'Figura 3.{i}: {label}','Figure Caption');cap2.paragraph_format.keep_with_next=True;newfig.append(cap2);picture_before(P[749],ev/path,width=5.85,maxheight=6.6);before(P[749],'Fuente: Registros de ejecución local, 2026.','Source')
before(P[749],'La creación y el reintento conservaron un solo documento; la asignación guardó técnico y cuadrilla, y el historial registró inicio, avance, finalización y cierre. La consulta directa verificó la referencia GridFS. Las respuestas 401, 403, 400, 404, 409 y 405 corresponden a los escenarios identificados en las capturas; las pruebas automatizadas se ejecutaron en un entorno aislado.')
# Tabla de conclusiones de costo, sin sumar doble el desembolso.
cap=before(P[815],'Tabla 4.6: Resumen del costo económico referencial','Table Caption');cap.paragraph_format.keep_with_next=True
cost=doc.add_table(rows=1, cols=2);cost.style=T[36].style;cost.cell(0,0).text='Concepto';cost.cell(0,1).text='Importe (Bs)';setrows(cost,[('Trabajo propio imputado','25.200'),('Uso de equipos imputado','1.200'),('Servicios y gastos previstos','2.460'),('Subtotal económico','28.860'),('Contingencia del 10 %','2.886'),('Total económico referencial','31.746'),('Desembolso previsto con reserva, incluido en el total','2.706')]);
for j,row in enumerate(cost.rows):
 trPr=row._tr.get_or_add_trPr();cant=OxmlElement('w:cantSplit');trPr.append(cant)
 for cell in row.cells:
  for par in cell.paragraphs:par.paragraph_format.keep_with_next=(j<len(cost.rows)-1)
if cost._tbl.tblPr is not None:
 borders=OxmlElement('w:tblBorders')
 for side in ('top','left','bottom','right','insideH','insideV'):
  e=OxmlElement('w:'+side);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'000000');borders.append(e)
 cost._tbl.tblPr.append(borders)
P[815]._p.addprevious(cost._tbl);before(P[815],'Fuente: Elaboración propia con base en la estimación pragmática, 2026.','Source')
# Fuentes primarias y especializadas.
for text in ['Estado Plurinacional de Bolivia. (2009). Constitución Política del Estado, arts. 21 y 130. Servicio Nacional de Propiedad Intelectual. https://www.senapi.gob.bo/normativas/constitucion-politica-del-estado/constitucion-politica-del-estado-plurinacional-de-bolivia','Esri. (s. f.). Heat map symbology. ArcGIS Pro documentation. https://doc.esri.com/en/arcgis-pro/latest/help/mapping/layer-properties/heat-map.html','National Institute of Standards and Technology [NIST]. (2012). Computer security incident handling guide (NIST SP 800-61 Rev. 2). https://doi.org/10.6028/NIST.SP.800-61r2','OWASP Foundation. (s. f.-a). Password storage cheat sheet. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html']:
 before(P[858],text)
for pp in list(doc.paragraphs):
 if pp.text.startswith('Estado Plurinacional de Bolivia.'):P[841]._p.addprevious(pp._p)
 elif pp.text.startswith('Esri. (s. f.). Heat'):P[841]._p.addprevious(pp._p)
 elif pp.text.startswith('National Institute of Standards'):P[848]._p.addprevious(pp._p)
 elif pp.text.startswith('OWASP Foundation. (s. f.-a).'):P[851]._p.addprevious(pp._p)
# Volver a numerar figuras del capítulo II en su orden real.
fig2=[p for p in doc.paragraphs if p.style.name=='Figure Caption' and re.match(r'^Figura 2\.\d+:',p.text)]
for i,p in enumerate(fig2,1):change(p,re.sub(r'^Figura 2\.\d+:',f'Figura 2.{i}:',p.text))
# Cambiar textos de los índices existentes sin alterar campos ni vínculos.
for p in P[:220]:
 for a,b in [('2.3.2. DIAGRAMA DE CLASES DEL DOMINIO','2.3.4. DIAGRAMA DE CLASES DEL DOMINIO'),('2.3.3. DISEÑO DOCUMENTAL DE LA BASE DE DATOS','2.3.5. DISEÑO DOCUMENTAL DE LA BASE DE DATOS'),('2.3.4. ÍNDICES Y VALIDACIONES DE DATOS','2.3.6. ÍNDICES Y VALIDACIONES DE DATOS'),('2.4.1. SECUENCIA DE AUTENTICACIÓN','2.4.5. SECUENCIA DE AUTENTICACIÓN'),('2.4.2. SECUENCIA DE REGISTRO DE INCIDENCIA','2.4.6. SECUENCIA DE REGISTRO DE INCIDENCIA'),('2.4.3. SECUENCIA DE ASIGNACIÓN DE CUADRILLA','2.4.7. SECUENCIA DE ASIGNACIÓN DE CUADRILLA'),('2.4.4. CICLO DE VIDA DE UNA INCIDENCIA','2.4.10. CICLO DE VIDA DE UNA INCIDENCIA')]:
  for t in p._p.xpath('.//w:hyperlink//w:t'):
   if t.text and a in t.text:t.text=t.text.replace(a,b)
# Bookmarks para entradas nuevas y reconstrucción del índice de figuras del capítulo II.
bookmark_id=7000
def bookmark(p):
 global bookmark_id
 bookmark_id+=1;name=f'Tutor{bookmark_id}';start=OxmlElement('w:bookmarkStart');start.set(qn('w:id'),str(bookmark_id));start.set(qn('w:name'),name);end=OxmlElement('w:bookmarkEnd');end.set(qn('w:id'),str(bookmark_id));p._p.insert(1 if p._p.pPr is not None else 0,start);p._p.append(end);return name

def index_entry(template,title,anchor,position):
 node=deepcopy(template._p);link=node.xpath('.//w:hyperlink')[0];link.set(qn('w:anchor'),anchor)
 ts=link.xpath('.//w:t');ts[0].text=title.upper();ts[-1].text='0'
 for inst in link.xpath('.//w:instrText'):inst.text=' PAGEREF '+anchor+' \\h '
 # Eliminar marcadores propios para evitar duplicados.
 for x in list(node.xpath('.//w:bookmarkStart | .//w:bookmarkEnd')):x.getparent().remove(x)
 position._p.addprevious(node)
 return node
# Nuevos encabezados de índice, antes del primer encabezado existente que les sigue.
newheads=[p for p in doc.paragraphs if p.style.name in ('Heading 2','Heading 3') and re.match(r'^(2\.3\.[23]\.|2\.4\.[123489]\.|3\.19\.)',p.text)]
# Selección exacta para evitar duplicar encabezados anteriores renumerados.
newtitles=['2.3.2. DIAGRAMA DE COMPONENTES','2.3.3. DIAGRAMA DE DESPLIEGUE','2.4.1. DIAGRAMA GENERAL DE ACTIVIDADES','2.4.2. ACTIVIDADES DEL REGISTRO DE INCIDENCIAS','2.4.3. ACTIVIDADES DE REVISIÓN Y ASIGNACIÓN','2.4.4. ACTIVIDADES DE ATENCIÓN Y CIERRE','2.4.8. SECUENCIA DE ATENCIÓN Y CIERRE','2.4.9. SECUENCIA DE NOTIFICACIONES','3.19. EVIDENCIA TÉCNICA DE API Y PERSISTENCIA']
headingmap={p.text:p for p in doc.paragraphs if p.text in newtitles}
for title in newtitles:
 target=headingmap[title];name=bookmark(target)
 if title.startswith('2.3.'):position=P[65]
 elif title.startswith(('2.4.1.','2.4.2.','2.4.3.','2.4.4.')):position=P[69]
 elif title.startswith(('2.4.8.','2.4.9.')):position=P[72]
 else:position=P[123]
 index_entry(P[65] if not title.startswith('3.19') else P[122],title,name,position)
# Figuras del capítulo II: reemplazar sus entradas antiguas por las actuales.
for p in P[189:198]:p._p.getparent().remove(p._p)
for p in fig2:index_entry(P[198],p.text,bookmark(p),P[198])
for p in newfig:index_entry(P[198],p.text,bookmark(p),P[214])
# Índices de la tabla de evidencias y de la tabla de costos.
index_entry(P[176],mapcap.text,bookmark(mapcap),P[177])
index_entry(P[181],cap.text,bookmark(cap),P[187])
# Las actualizaciones son explícitas tras renderizar; mantener los campos de página navegables.
settings=doc.settings._element;uf=settings.find(qn('w:updateFields'))
if uf is None:uf=OxmlElement('w:updateFields');settings.append(uf)
uf.set(qn('w:val'),'true')
out.parent.mkdir(parents=True,exist_ok=True);doc.save(out);print(out,'figuras II:',len(fig2),'figuras nuevas III:',len(newfig))
