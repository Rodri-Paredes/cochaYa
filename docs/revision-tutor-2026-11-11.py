from docx import Document
from docx.shared import Inches
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph
from docx.enum.text import WD_ALIGN_PARAGRAPH
from pathlib import Path
from copy import deepcopy
src=Path('/home/rodriparedes/Downloads/Proyecto_de_Grado_Reyes_Paredes_Revision_Tutor_V2.docx')
out=Path('docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Correcciones_Tutor_2026-11-11.docx')
ev=Path('docs/evidencias/2026-11-11-tutor')
d=Document(src); P=list(d.paragraphs)
def replace(p,s):
 rs=p.runs
 if rs:
  rs[0].text=s
  for r in rs[1:]:r._element.getparent().remove(r._element)
 else:p.add_run(s)
def picture(p,filename,width=5.85):
 for r in list(p.runs):r._element.getparent().remove(r._element)
 p.add_run().add_picture(str(ev/filename),width=Inches(width));p.alignment=WD_ALIGN_PARAGRAPH.CENTER
 p.paragraph_format.keep_together=True

def after(p,text='',style=None):
 q=OxmlElement('w:p');p._p.addnext(q);q=Paragraph(q,p._parent)
 if style:q.style=style
 if text:q.add_run(text)
 return q
replace(P[433],'2. El cliente envía la solicitud por HTTP en la demostración local; para el piloto se prevé HTTPS con TLS, aún pendiente de configuración. El servidor valida la estructura y limita intentos repetidos.')
replace(P[497],'La arquitectura cliente-servidor desacopla el panel web y la aplicación móvil de una API común que intercambia datos JSON. La demostración local utiliza HTTP en la red de prueba; se prevé HTTPS con TLS para el piloto, todavía pendiente de configuración y validación. La API concentra la validación de entradas, el control de acceso y las operaciones del dominio. Los clientes no acceden directamente a MongoDB ni obtienen credenciales del almacenamiento de evidencias.')
picture(P[502],'componentes-detallados.png'); picture(P[506],'despliegue-local.png')
picture(P[510],'clases-parte-1.png')
class2=after(P[510],style=P[510].style);picture(class2,'clases-parte-2.png')
q=after(P[511],'Relaciones y multiplicidades de la figura 2.5 (continuación).',P[511].style)
r=after(q,style=P[510].style);picture(r,'clases-relaciones.png',5.7)
replace(P[512],'El dominio comprende usuarios, sesiones, incidencias, cuadrillas, categorías y avisos. El diagrama expresa atributos y tipos del modelo y responsabilidades que ejecutan sus controladores y servicios; salvo matchPassword, las operaciones representadas no se atribuyen como métodos de los documentos Mongoose. Una incidencia pertenece a un reportante, admite responsable y cuadrilla opcionales y compone eventos de historial embebidos. La categoría se identifica por su código de texto; las fotografías se referencian en GridFS.')
picture(P[515],'colecciones-detalladas.png')
replace(P[519],'Las fotografías se almacenan en GridFS y se recuperan después de comprobar la autorización. La asignación se representa mediante assignedTo y assignedTeam dentro de incidents, y sus eventos se embeben en history. El campo notifications.event guarda el ObjectId del elemento incidents.history._id; notifications.incident identifica la incidencia que lo contiene. No existe una colección independiente de eventos. Las colecciones pushdevices y pushdeliveries están implementadas para registrar dispositivos y entregas, pero la entrega push real todavía requiere configuración y validación. Los reintentos de creación usan operationKey junto con reportedBy; no existe una colección separada de operaciones.')
replace(P[812],'La ejecución del 11 de noviembre contrastó cinco documentos sintéticos persistidos con GET /api/admin/dashboard y la vista web filtrada del 1 al 3 de septiembre. Se sustituyó la categoría agua del ensayo anterior por áreas verdes, dentro del alcance inicial; se verificaron total, estados, categoría, muestra de cierre y media. El porcentaje de cierre se conserva como cálculo manual; tiempos de primera asignación y mediana no se presentan como funciones existentes del panel.')
picture(P[815],'panel-cohorte.png')
replace(P[816],'Fuente: Captura de cochaYa! web, 11 de noviembre de 2026; cohorte sintética en MongoDB temporal aislado.')
replace(P[817],'La captura muestra cinco reportes, un caso en proceso, dos cierres validados y un tiempo medio de 1,50 días. El gráfico presenta dos baches, una luminaria y dos casos de áreas verdes; el duplicado está incluido en el total. La capa de concentración se superpone a la cartografía de OpenStreetMap disponible durante la captura.')
replace(P[846],'La asignación conserva el estado recibido. Posteriormente el técnico autorizado o un administrador puede iniciar la atención, registrar avances y finalizar con observación y evidencia; el administrador valida el cierre. El usuario comunicó la apertura de la aplicación y el envío de un reporte desde un iPhone 17. El 11 de noviembre el usuario informó que su iPhone 17 tiene iOS 26.6 y Expo Go cliente 58.0.5, compatible con SDK 58.0.0. No se dispone de captura del ensayo anterior ni consta que se realizara con esas mismas versiones. La evaluación nativa completa en iOS y Android también está pendiente; las vistas web adaptables no se presentan como pruebas nativas.')
replace(P[849],'Las siguientes capturas muestran campos seleccionados de solicitudes reales ejecutadas contra Express y MongoDB temporal con datos sintéticos; no son capturas de Postman. Se utilizó un ejecutor propio en Node.js: desde la raíz del proyecto se ejecuta node docs/capture-tutor-api.cjs para el ensayo del 3 de noviembre, o node docs/capture-tutor-2026-11-11.cjs para la cohorte corregida. Requiere dependencias instaladas de backend y web, MongoMemoryServer, Chrome y Playwright disponibles en el entorno. El análisis de la foto sintética se simuló, por lo que no se evaluó la precisión de moderación.')
q=after(P[849],'Los registros originales y las respuestas JSON con sus estructuras conservadas se incluyen en la carpeta de evidencias y en el anexo digital: api-evidencia.json, ejecucion.log y capturas de cada fecha. Por seguridad se omiten tokens y contraseñas y se sustituyen los datos binarios de imágenes por una descripción; por ello no son volcados íntegros byte a byte. La comprobación de persistencia consulta incidents y GridFS en la misma base temporal. Las capturas antiguas corresponden al 3 de noviembre; las figuras 3.16 y 3.27 corresponden a la repetición del 11 de noviembre.',P[849].style)
picture(P[883],'api-11.png');replace(P[884],'Fuente: Ejecución local de cochaYa! con datos sintéticos, 11 de noviembre de 2026.')
replace(P[1065],'Las figuras 3.1 a 3.15 proceden de sesiones web registradas entre el 16 y el 18 de octubre de 2026; las figuras 3.16 y 3.27 muestran la cohorte controlada repetida el 11 de noviembre. Las demás figuras técnicas documentan solicitudes y resultados con datos sintéticos. Las capturas web adaptables no son ejecuciones nativas.')
replace(P[1068],'Las capturas conservan los valores de sus sesiones. Las figuras 3.16 y 3.27 y su consulta de API corresponden a la cohorte corregida de indicadores; las demás pantallas emplean conjuntos de demostración separados. Las pruebas pendientes requieren conservar entradas, respuestas y resultados persistidos por escenario.')
# La figura 2.23 original ya muestra el backlog; se añade una reconstrucción explícita sin inventar un tablero histórico.
q=after(P[615],'Tablero retrospectivo construido el 11 de noviembre a partir del backlog y de los registros fechados; representa el estado documentado y no una captura histórica de ceremonias Scrum.',P[616].style)
r=after(q,style=P[614].style);picture(r,'tablero-retrospectivo.png',5.85)
s=after(r,'Fuente: Reconstrucción propia a partir de specs/backlog.md y docs/CHANGELOG.md, 11 de noviembre de 2026.',P[615].style)
replace(P[616],'El backlog conserva prioridades y criterios de aceptación. El tablero retrospectivo agrupa pendientes, verificación física y resultados registrados; la cronología documenta cambios y pruebas fechados. Estos registros evidencian seguimiento del trabajo, pero no acreditan reuniones ni iteraciones formales de dos semanas: esa información debe respaldarse con actas o registros contemporáneos si están disponibles.')
# Aclara el enlace documental en el cuadro de colecciones.
t=d.tables[7]
for row in t.rows:
 if row.cells[0].text.strip()=='notifications':row.cells[2].text='Aviso por usuario y evento; event identifica incidents.history._id.'
 if row.cells[0].text.strip()=='pushdevices / pushdeliveries':row.cells[1].text='user, token; notification, device, state, attempts';row.cells[2].text='Dispositivos y entregas implementados; push real pendiente de validación.'
d.save(out);print(out)
