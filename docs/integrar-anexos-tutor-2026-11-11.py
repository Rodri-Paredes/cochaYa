from pathlib import Path
from copy import deepcopy
from zipfile import ZipFile
import json,hashlib,re
from docx import Document
from docx.shared import Inches,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph
root=Path(__file__).resolve().parent.parent
src=root/'docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Final.docx'
out=root/'docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Anexos_Integrados.docx'
ev=root/'docs/evidencias/2026-11-11-evidencia-completa';gestion=root/'docs/evidencias/2026-11-11-capturas-gestion'
d=Document(src);P=list(d.paragraphs)
def replace(p,text):
 if p.runs:
  p.runs[0].text=text
  for r in p.runs[1:]:p._p.remove(r._r)
 else:p.add_run(text)
def picture(p,name,width=5.7):
 ids=p._p.xpath('.//a:blip/@r:embed')
 for r in list(p.runs):p._p.remove(r._r)
 for rid in ids:
  if not d.element.xpath('.//a:blip[@r:embed="'+rid+'"]'):d.part.drop_rel(rid)
 p.add_run().add_picture(str(gestion/name),width=Inches(width));p.alignment=WD_ALIGN_PARAGRAPH.CENTER
 p.paragraph_format.keep_with_next=True
# Capturas de fuentes originales: sustituir las tres láminas sin alterar la figura 2.23.
picture(P[619],'backlog-real.jpg');picture(P[622],'cambios-real.jpg');picture(P[625],'historial-real.jpg')
replace(P[620],'Fuente: Captura de pantalla del archivo specs/backlog.md en un visor local de solo lectura, 11 de noviembre de 2026. Se conserva el contenido del archivo consultado.')
replace(P[621],'(b) Seguimiento de incrementos. Captura del registro docs/CHANGELOG.md conservado en el commit d2635b8 del repositorio; las entradas muestran cambios fechados y sus comprobaciones.')
replace(P[623],'Fuente: Captura de pantalla del archivo docs/CHANGELOG.md recuperado de Git; consulta del 11 de noviembre de 2026. Las fechas interiores corresponden al registro de desarrollo.')
replace(P[624],'(c) Historial de implementación. La captura muestra la salida real de git log para backend, mobile y project, con identificadores, fechas y descripciones de cambios.')
replace(P[626],'Fuente: Captura de pantalla de la salida del comando Git sobre el repositorio local, 11 de noviembre de 2026. Comando y procedencia documentados en el anexo D.')
replace(P[627],'La gestión del proyecto se documenta mediante el backlog, las especificaciones por función, el registro de cambios y el historial Git. Cada incremento identifica su modificación y sus verificaciones mediante códigos CP y commits. Las capturas muestran las fuentes consultadas; el anexo D precisa su procedencia y permite relacionar planificación, implementación y revisión.')
for i in [618,620,621,623,624,626]:P[i].paragraph_format.keep_with_next=i in [618,621,624]
# Alinear metodología con la evidencia efectivamente registrada.
for p in P:
 if p.text.startswith('El objetivo es desarrollar una plataforma'):
  replace(p,p.text.replace('complementado con un tablero Kanban y modelos UML','con prioridades y seguimiento documentados en el repositorio y modelos UML'))
 if p.text.startswith('The objective is to develop'):
  replace(p,p.text.replace('complemented by a Kanban board and UML models','with priorities and progress recorded in the repository and UML models'))
 if p.text.startswith('Los registros de ambas ejecuciones y sus capturas'):
  replace(p,'Las capturas técnicas se integran en este capítulo. Los anexos B y C incorporan las solicitudes y respuestas de la ejecución ampliada del 11 de noviembre, los documentos consultados en MongoDB y los registros de ejecución. El anexo B identifica el ejecutor, las condiciones y el procedimiento de reproducción. Se preservan todos los campos de los registros archivados; se omiten credenciales y se conserva la indicación original de la carga sintética sobredimensionada. Las figuras 3.16 y 3.27 corresponden a la cohorte repetida y las demás figuras mantienen la fecha de su fuente.')
# Estilos de anexos: contenido editable y legible, distinto del cuerpo académico.
for name,size,font in [('Registro técnico',8.5,'Courier New'),('Título de registro',11,'Arial')]:
 style=d.styles.add_style(name,WD_STYLE_TYPE.PARAGRAPH) if name not in d.styles else d.styles[name]
 style.base_style=d.styles['Normal'];style.font.name=font;style.font.size=Pt(size);style.font.color.rgb=RGBColor(0,0,0)
 f=style.paragraph_format;f.space_before=Pt(0);f.space_after=Pt(0 if name=='Registro técnico' else 7);f.line_spacing=1;f.left_indent=Pt(0);f.right_indent=Pt(0);f.first_line_indent=Pt(0);f.widow_control=True
 if name=='Título de registro':style.font.bold=True;f.space_before=Pt(10);f.keep_with_next=True
bookid=max(int(x.get(qn('w:id'))) for x in d.element.xpath('.//w:bookmarkStart') if x.get(qn('w:id'),'').isdigit())+1
index_anchor=next(p for p in P if p.style.name=='Index Caption' and p.text.startswith('ANEXO A'))
def bookmark(p,name):
 global bookid
 a=OxmlElement('w:bookmarkStart');a.set(qn('w:id'),str(bookid));a.set(qn('w:name'),name)
 b=OxmlElement('w:bookmarkEnd');b.set(qn('w:id'),str(bookid));bookid+=1
 p._p.insert(1 if p._p.pPr is not None else 0,a);p._p.append(b)
def index_add(title,name):
 global index_anchor
 el=deepcopy(index_anchor._p);index_anchor._p.addnext(el);index_anchor=Paragraph(el,index_anchor._parent)
 h=el.xpath('./w:hyperlink')[0];h.set(qn('w:anchor'),name);ts=h.xpath('.//w:t');ts[0].text=title;ts[-1].text='0'
 for inst in h.xpath('.//w:instrText'):
  if 'PAGEREF' in (inst.text or ''):inst.text=' PAGEREF '+name+' \\h '
def annex(letter,title):
 title='ANEXO '+letter+'  '+title
 p=d.add_paragraph(title,'Annex Heading');p.paragraph_format.page_break_before=True;p.paragraph_format.keep_with_next=True
 name='AnexoDoc12'+letter;bookmark(p,name);index_add(title,name)
def body(text):return d.add_paragraph(text,'Normal')
def heading(text):return d.add_paragraph(text,'Título de registro')
def code(text):
 # Conservar caracteres y líneas; el motor Word ajusta visualmente líneas largas.
 lines=text.splitlines()
 for i,line in enumerate(lines):
  p=d.add_paragraph(line or '','Registro técnico');p.alignment=WD_ALIGN_PARAGRAPH.LEFT
  if i+1<len(lines) and lines[i+1].strip() in ('}', '},', ']', '],'):p.paragraph_format.keep_with_next=True
  w=OxmlElement('w:wordWrap');w.set(qn('w:val'),'0');p._p.get_or_add_pPr().append(w)
def pretty(obj,level=0):
 flat=json.dumps(obj,ensure_ascii=False,separators=(', ', ': '))
 if len(flat)+level*2<=90 or not isinstance(obj,(dict,list)):return flat
 indent='  '*(level+1);end='  '*level
 if isinstance(obj,dict):return '{\n'+',\n'.join(indent+json.dumps(k,ensure_ascii=False)+': '+pretty(v,level+1) for k,v in obj.items())+'\n'+end+'}'
 return '[\n'+',\n'.join(indent+pretty(v,level+1) for v in obj)+'\n'+end+']'
def jsonblock(obj):
 text=pretty(obj)
 assert json.loads(text)==obj
 code(text)
# Anexo B: datos originales completos por solicitud.
annex('B','SOLICITUDES Y RESPUESTAS DE LA API')
body('Este anexo incorpora los registros de la ejecución ampliada del 11 de noviembre de 2026. Cada entrada conserva método, URL, código, cuerpo enviado y respuesta archivada. Su contenido permite revisar las pruebas directamente en el documento. Los identificadores, cuentas e incidencias pertenecen a un entorno sintético aislado.')
heading('B.1. Herramienta y procedimiento de reproducción')
body('Se utilizó un ejecutor propio de Node.js, basado en fetch y aserciones, contra Express y MongoDB temporal. El archivo original es docs/capture-tutor-respuestas-2026-11-11.cjs; la variante docs/capture-tutor-respuestas-portable.cjs permite repetir el ensayo en otra carpeta de evidencias. El código de la aplicación se organiza en backend, project y mobile. La ejecución requiere Node.js compatible, dependencias del proyecto, MongoMemoryServer, Playwright y Google Chrome.')
body('Desde la raíz de una copia del repositorio, instalar las dependencias y ejecutar la variante portable. Se deben dejar libres los puertos locales 5199 (API) y 5198 (web de ensayo); el ejecutor crea y destruye su propia base temporal y utiliza datos de prueba. No utiliza la base de demostración.')
code('npm ci --prefix backend\nnpm ci --prefix project\nnpm install --no-save --prefix backend playwright\nnode docs/capture-tutor-respuestas-portable.cjs')
body('La variante portable busca Chrome en /usr/bin/google-chrome; CHROME_BIN permite indicar otra ruta y PLAYWRIGHT_MODULE permite indicar el módulo Playwright. La salida se guarda en docs/evidencias/repeticion-portable. La ejecución archivada se obtuvo con el archivo original; la variante portable se comprobó con dependencias locales disponibles, según su registro de reproducción.')
body('El procedimiento inicia MongoDB y Express, prepara las cuentas, autentica los roles y ejecuta seguridad, validación, creación, reintento, asignación concurrente, avance, cierre, avisos e indicadores. Antes de finalizar consulta directamente MongoDB y GridFS. La moderación de la imagen sintética se simula para esta prueba de integración; las pruebas del clasificador se evalúan por separado.')
data=json.loads((ev/'api-evidencia.json').read_text())
body('El registro de consola contabiliza 27 solicitudes HTTP y una consulta de persistencia. Este anexo contiene las 22 solicitudes conservadas y la consulta; los cinco accesos de preparación se excluyen por contener credenciales. Se mantiene la sustitución registrada de la carga mayor de 5 MiB por su longitud y la indicación «credencial omitida». No se añaden resultados nuevos.')
heading('B.2. Identificación de la ejecución')
jsonblock({k:v for k,v in data.items() if k not in ['requests','persistence','indicators']})
for i,r in enumerate(data['requests'],1):
 heading(f'B.{i+2}. {r["label"]}')
 jsonblock(r)
heading('B.26. Comparación de los indicadores con el conjunto controlado')
jsonblock(data['indicators'])
# Anexo C: conservar los documentos originales, no resumen de sus campos.
annex('C','PERSISTENCIA Y REGISTROS DE EJECUCIÓN')
body('Los documentos de C.1 fueron consultados directamente en MongoDB antes de eliminar la instancia temporal. Incluyen la incidencia con su historial embebido, los metadatos de la fotografía en GridFS y los avisos relacionados. El formato Extended JSON conserva los tipos ObjectId, fechas y números del registro archivado. Las referencias coinciden con las respuestas del anexo B.')
heading('C.1. Documentos consultados en MongoDB')
mongo=json.loads((ev/'mongo-documentos.ejson').read_text());jsonblock(mongo)
heading('C.2. Comprobaciones de persistencia y unicidad');jsonblock(data['persistence'])
heading('C.3. Salida original del ejecutor, 11 de noviembre de 2026');code((ev/'ejecucion.log').read_text())
heading('C.4. Registro de reproducción de la variante portable');jsonblock(json.loads((ev/'reproduccion-portable.json').read_text()))
for label,rel in [('C.5. Integración del backend, 3 de noviembre de 2026','docs/evidencias/2026-11-03-tutor/integracion.log'),('C.6. Pruebas unitarias del backend, 3 de noviembre de 2026','docs/evidencias/2026-11-03-tutor/unitarias.log')]:
 heading(label);body('Transcripción íntegra del registro original '+rel+'. Se conservan los identificadores técnicos de paquetes y los tiempos de esa ejecución.');code((root/rel).read_text())
heading('C.7. Medición sostenida de rendimiento, 16 de octubre de 2026');jsonblock(json.loads((root/'docs/evidencias/rendimiento-20261016T165809Z.json').read_text()))
heading('C.8. Recuperación de datos, 16 de octubre de 2026');jsonblock(json.loads((root/'docs/evidencias/recuperacion-20261016T162146Z.json').read_text()))
# Anexo D: procedencia y captura adicional del flujo de especificaciones.
annex('D','FUENTES DE PLANIFICACIÓN Y SEGUIMIENTO')
body('La figura 2.23 contiene capturas reales del navegador al consultar archivos del proyecto y la salida de Git. Se utilizó un visor local de solo lectura para consultar los textos originales. Las capturas se tomaron el 11 de noviembre de 2026. Las fechas de los commits y de las entradas internas identifican el momento registrado de cada cambio.')
body('El backlog organiza prioridad, trabajo, criterio de cierre y estado. El registro de cambios describe los incrementos y las comprobaciones mediante códigos CP. El historial Git permite relacionar esas entradas con modificaciones del código. Estas son las herramientas documentales empleadas para el seguimiento individual del proyecto.')
heading('D.1. Procedencia de las capturas')
manifest=json.loads((gestion/'fuentes.json').read_text())
for path,meta in manifest['files'].items():
 body(path+(': versión '+meta['git_commit'] if 'git_commit' in meta else ': archivo consultado del repositorio local')+'.')
 code('SHA-256: '+meta['sha256'])
body('Comandos para consultar el registro fechado y obtener la versión mostrada:')
code(manifest['git_command']+'\n'+manifest['files']['docs/CHANGELOG.md']['command'])
heading('D.2. Organización de las especificaciones')
body('La captura siguiente muestra el archivo specs/README.md, que organiza las especificaciones por función y establece la relación entre criterios de aceptación, implementación y matriz de pruebas.')
d.paragraphs[-1].paragraph_format.keep_with_next=True
p=d.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run().add_picture(str(gestion/'especificaciones-real.jpg'),width=Inches(5.7));p.paragraph_format.keep_with_next=True
p=d.add_paragraph('Fuente: Captura de pantalla del archivo specs/README.md en el visor local, 11 de noviembre de 2026.','Source');p.alignment=WD_ALIGN_PARAGRAPH.CENTER
heading('D.3. Historial consultado de cambios del software');code((gestion/'git-log.txt').read_text())
heading('D.4. Integridad de los registros técnicos incorporados')
body('Los siguientes SHA-256 identifican los archivos originales incorporados en los anexos B y C. El JSON se presenta con sangría uniforme, conservando las claves, valores y tipos del registro. Las capturas del capítulo III facilitan la lectura visual; los anexos conservan los datos para su revisión detallada.')
for base,names in [(ev,['api-evidencia.json','mongo-documentos.ejson','ejecucion.log','reproduccion-portable.json']),(root/'docs/evidencias/2026-11-03-tutor',['integracion.log','unitarias.log'])]:
 for name in names:code(name+'\nSHA-256: '+hashlib.sha256((base/name).read_bytes()).hexdigest())
# Revisiones finales estructurales.
assert not any('.zip' in p.text.lower() for p in d.paragraphs)
assert not any('Tablero retrospectivo' in p.text for p in d.paragraphs)
d.save(out)
print(out)
print('Registros:',len(data['requests']),'incluye consulta Mongo; documentos avisos:',len(mongo['notifications']))
