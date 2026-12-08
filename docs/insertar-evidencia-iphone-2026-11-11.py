from pathlib import Path
from copy import deepcopy
from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph
src=Path('docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Revision_Completa_Tutor.docx')
out=Path('docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Con_Evidencia_iPhone.docx')
ev=Path('docs/evidencias/2026-11-11-iphone')
d=Document(src);P=list(d.paragraphs)
def replace(p,s):
 if p.runs:
  p.runs[0].text=s
  for r in p.runs[1:]:r._element.getparent().remove(r._element)
 else:p.add_run(s)
def after(p,style,text=''):
 element=OxmlElement('w:p');p._p.addnext(element);q=Paragraph(element,p._parent);q.style=style
 if text:q.add_run(text)
 return q
existing=[int(x.get(qn('w:id'))) for x in d.element.xpath('.//w:bookmarkStart') if (x.get(qn('w:id')) or '').isdigit()]
base=max(existing,default=0)+1
def bookmark(p,name,id):
 start=OxmlElement('w:bookmarkStart');start.set(qn('w:id'),str(id));start.set(qn('w:name'),name)
 end=OxmlElement('w:bookmarkEnd');end.set(qn('w:id'),str(id))
 pos=1 if p._p.pPr is not None else 0;p._p.insert(pos,start);p._p.append(end)
def index_clone(p,name,title):
 elem=deepcopy(p._p);p._p.addnext(elem);link=elem.xpath('./w:hyperlink')[0];link.set(qn('w:anchor'),name);texts=link.xpath('.//w:t');texts[0].text=title;texts[-1].text='0'
 for inst in link.xpath('.//w:instrText'):
  if 'PAGEREF' in (inst.text or ''):inst.text=' PAGEREF '+name+' \\h '
# Actualizar los párrafos que ya hablaban de la prueba física.
p=next(x for x in P if x.text.startswith('La asignación conserva el estado recibido. Posteriormente'))
replace(p,'La asignación conserva el estado recibido. Posteriormente el técnico autorizado o un administrador puede iniciar la atención, registrar avances y finalizar con observación y evidencia; el administrador valida el cierre. El 11 de noviembre de 2026 el usuario ejecutó un envío desde un iPhone 17 y proporcionó capturas del proceso y de la confirmación «Reporte recibido» (figura 3.31). El dispositivo y las versiones de iOS 26.6 y Expo Go 58.0.5 fueron informados por el usuario; la aplicación tiene configurada la versión 1.0.0. Las imágenes documentan la respuesta visible de la interfaz, sin verificar por sí solas la persistencia en MongoDB. La evaluación nativa completa en iOS y Android permanece pendiente; las vistas web adaptables no se presentan como pruebas nativas.')
# Mantener el cuadro de estado consistente sin cambiar el formato de su celda.
cell=d.tables[34].rows[5].cells[1]
replace(cell.paragraphs[0],'iPhone 17: capturas del envío y del mensaje de confirmación, facilitadas por el usuario el 11/11/2026; ver figura 3.31. Recorrido nativo completo pendiente. Android físico y entrega push real requieren comprobación adicional.')
# Agregar sección y figura después de la evidencia técnica, antes del salto de sección.
p=next(x for x in P if x.text.startswith('La creación y el reintento conservaron un solo documento.'))
h=after(p,'Heading 2','3.20. PRUEBA DE ENVÍO EN IPHONE');bookmark(h,'TutorIphone20261111',base);h.paragraph_format.keep_with_next=True
t=after(h,'Normal','El 11 de noviembre de 2026 se abrió cochaYa! mediante Expo Go y el usuario realizó un envío de prueba desde un iPhone 17. Según la información facilitada, el teléfono tenía iOS 26.6 y Expo Go cliente 58.0.5, compatible con SDK 58.0.0; la configuración del proyecto identifica la aplicación como versión 1.0.0. Las capturas de la figura 3.31 fueron proporcionadas por el usuario durante esta revisión.')
t.paragraph_format.keep_together=True
cap=after(t,'Figure Caption','Figura 3.31: Envío y confirmación de reporte en iPhone');cap.paragraph_format.keep_with_next=True;bookmark(cap,'TutorIphoneFigura331',base+1)
pics=after(cap,'Normal');pics.alignment=WD_ALIGN_PARAGRAPH.CENTER;pics.paragraph_format.keep_with_next=True
pics.add_run().add_picture(str(ev/'envio-en-proceso.png'),width=Inches(2.1));pics.add_run('    ');pics.add_run().add_picture(str(ev/'reporte-recibido.png'),width=Inches(2.1))
labels=after(pics,'Source','(a) Envío en proceso.                                (b) Confirmación de recepción.');labels.alignment=WD_ALIGN_PARAGRAPH.CENTER;labels.paragraph_format.keep_with_next=True
source=after(labels,'Source','Fuente: Capturas proporcionadas por el usuario desde el iPhone, 11 de noviembre de 2026.');source.alignment=WD_ALIGN_PARAGRAPH.CENTER
q=after(source,'Normal','Las capturas documentan el envío y la confirmación visible. No demuestran por sí solas la persistencia en MongoDB ni el recorrido completo en iOS y Android; esas comprobaciones siguen pendientes.')
# Registro reproducible de la observación y guía de evidencias.
p=next(x for x in P if x.text.startswith('E-IN-02. Integración técnica'))
after(p,'Normal','E-MOV-01. Envío de prueba en iPhone, 11 de noviembre de 2026. Entorno comunicado: iPhone 17 con iOS 26.6, Expo Go 58.0.5 compatible con SDK 58.0.0 y cochaYa! configurada como versión 1.0.0. Procedimiento: abrir la aplicación, completar el reporte, confirmar el punto y enviarlo. Resultado visible: mensajes de envío y «Reporte recibido». Evidencia: figura 3.31 y archivos originales de la carpeta docs/evidencias/2026-11-11-iphone. Límite: la captura no verifica por sí sola el registro en MongoDB ni la evaluación móvil completa.')
p=next(x for x in P if x.text.startswith('Las figuras 3.1 a 3.15 proceden'))
replace(p,'Las figuras 3.1 a 3.15 proceden de sesiones web registradas entre el 16 y el 18 de octubre de 2026; las figuras 3.16 y 3.27 muestran la cohorte controlada repetida el 11 de noviembre. La figura 3.31 recoge capturas de una ejecución en iPhone aportadas por el usuario. Las demás figuras técnicas documentan solicitudes y resultados con datos sintéticos. Las capturas web adaptables no son ejecuciones nativas.')
p=next(x for x in P if x.text.startswith('Los registros de ambas ejecuciones y sus capturas'))
replace(p,p.text.replace('Evidencias_Tecnicas_Tutor_Completas.zip','Evidencias_Tecnicas_Tutor_Con_iPhone.zip'))
# Entradas navegables para los nuevos apartados y figuras.
toc=next(x for x in P if x.text.startswith('3.19. EVIDENCIA TÉCNICA') and x.style.name=='TOC 2');index_clone(toc,'TutorIphone20261111','3.20. PRUEBA DE ENVÍO EN IPHONE')
idx=next(x for x in P if x.text.startswith('FIGURA 3.30:') and x.style.name=='Index Caption');index_clone(idx,'TutorIphoneFigura331','FIGURA 3.31: ENVÍO Y CONFIRMACIÓN DE REPORTE EN IPHONE')
d.save(out);print(out)
