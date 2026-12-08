from pathlib import Path
from docx import Document
from docx.text.paragraph import Paragraph
from docx.oxml import OxmlElement
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches
src=Path('docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Correcciones_Tutor_2026-11-11.docx')
out=Path('docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Revision_Completa_Tutor.docx')
d=Document(src);P=list(d.paragraphs)
def replace(q,s):
 q.runs[0].text=s
 for r in q.runs[1:]:r._element.getparent().remove(r._element)
def after(q,style):
 el=OxmlElement('w:p');q._p.addnext(el);p=Paragraph(el,q._parent);p.style=style;return p
# Mapa conectado de clases, atributos y operaciones permanecen en las dos láminas anteriores.
q=next(x for x in P if x.text.startswith('Relaciones y multiplicidades de la figura 2.5'))
i=P.index(q);pic=P[i+1]
for r in list(pic.runs):r._element.getparent().remove(r._element)
pic.add_run().add_picture('docs/evidencias/2026-11-11-gestion/relaciones-dominio.png',width=Inches(5.7));pic.alignment=WD_ALIGN_PARAGRAPH.CENTER
# Reemplazar la figura de MongoDB por el mapa de referencias y documentos embebidos.
q=next(x for x in P if x.text.startswith('Figura 2.6: Colecciones y referencias documentales'))
picdb=P[P.index(q)+1]
for r in list(picdb.runs):r._element.getparent().remove(r._element)
picdb.add_run().add_picture('docs/evidencias/2026-11-11-gestion/colecciones-relaciones.png',width=Inches(5.85))
# Se complementa el tablero retrospectivo con salida del repositorio, sin presentarlo como una ceremonia.
s=next(x for x in P if x.text.startswith('Fuente: Reconstrucción propia a partir de specs/backlog.md'))
a=after(s,'Normal');a.add_run('Seguimiento de cambios: la siguiente vista reproduce la salida de Git con fecha, identificador y descripción de hitos del repositorio. Estos registros muestran trabajo realizado y no prueban reuniones ni sprints formales.');a.paragraph_format.keep_with_next=True
b=after(a,'Normal');b.alignment=WD_ALIGN_PARAGRAPH.CENTER;b.add_run().add_picture('docs/evidencias/2026-11-11-gestion/seguimiento-git.png',width=Inches(5.85));b.paragraph_format.keep_with_next=True
c=after(b,'Source');c.add_run('Fuente: Salida de git show del repositorio de cochaYa!, consultada el 11 de noviembre de 2026.');c.alignment=WD_ALIGN_PARAGRAPH.CENTER
# Distinguir evidencia original y repetición ampliada con ficheros concretos.
p=next(x for x in P if x.text.startswith('Los registros originales y las respuestas JSON con sus estructuras conservadas'))
replace(p,'Los registros de ambas ejecuciones y sus capturas se conservan en el anexo digital Evidencias_Tecnicas_Tutor_Completas.zip. La repetición con docs/capture-tutor-respuestas-2026-11-11.cjs conserva en api-evidencia.json las estructuras de respuesta y las referencias de imágenes; mongo-documentos.ejson contiene la incidencia, metadatos de GridFS y avisos consultados en la base temporal. ejecucion.log conserva la salida real del proceso. Se omiten las credenciales de autenticación y el contenido de una carga sintética sobredimensionada; las respuestas de autenticación no se incluyen. Las figuras 3.16 y 3.27 corresponden a la cohorte repetida, y las demás capturas de solicitudes a la ejecución indicada en sus fuentes.')
d.save(out);print(out)
