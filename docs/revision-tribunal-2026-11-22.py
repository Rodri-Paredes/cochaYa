from pathlib import Path
from copy import deepcopy
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.text.paragraph import Paragraph
src=Path('docs/entrega/Proyecto_Tribunal_Referencias_Revisadas.docx'); out=Path('docs/entrega/Proyecto_Tribunal_Correcciones_22_Noviembre.docx')
d=Document(src)
for table in d.tables:
 for row in table.rows:
  for cell in row.cells:
   for p in cell.paragraphs:
    for run in p.runs:
     if 'Situación en esta entrega' in run.text or 'Tratamiento en esta entrega' in run.text:
      run.text=run.text.replace('Situación en esta entrega','Situación del proyecto').replace('Tratamiento en esta entrega','Tratamiento en el proyecto')
def find(prefix,style=None):
 found=[p for p in d.paragraphs if p.text.startswith(prefix) and (style is None or p.style.name==style)]
 if len(found)!=1:raise Exception((prefix,style,len(found)))
 return found[0]
def replace(prefix,text):
 p=find(prefix)
 if p._p.xpath('.//w:fldSimple|.//w:drawing|.//w:hyperlink'):raise Exception('Contenido complejo '+prefix)
 runs=p.runs
 if runs:
  runs[0].text=text
  for r in runs[1:]:r._element.getparent().remove(r._element)
 else:p.add_run(text)
 return p
def insert_before(anchor,text,style='Normal'):
 p=OxmlElement('w:p');anchor._p.addprevious(p);obj=Paragraph(p,anchor._parent);obj.style=d.styles[style];obj.add_run(text);return obj
replace('El presente avance, desarrollado hasta el capítulo IV,','El proyecto presenta el diseño y la implementación de cochaYa!, un sistema multiplataforma con geolocalización para gestionar y monitorear incidencias de mantenimiento de áreas públicas en Cochabamba. La solución reúne reportes ciudadanos, ubicación, fotografías e historial de atención para relacionar la participación ciudadana con el trabajo administrativo y técnico.')
replace('El avance comprende la especificación','El proyecto comprende la especificación del sistema, el prototipo funcional, pruebas técnicas locales y la estimación de costos mediante el método pragmático. El recorrido web registrado verifica recepción, asignación, atención técnica y cierre administrativo con datos sintéticos. La aceptación ciudadana y la reducción de tiempos de atención requieren medición con los instrumentos previstos y no constituyen resultados empíricos de estas pruebas.')
replace('This progress report, developed through Chapter IV,','This project presents the design and implementation of cochaYa!, a cross-platform geolocation system for managing and monitoring public-area maintenance incidents in Cochabamba. The solution combines citizen reports, location, photographs and an activity history to connect citizen participation with administrative and technical work.')
replace('Esta entrega corresponde al desarrollo documental','Los modelos y especificaciones establecen las decisiones de diseño del sistema. Las pruebas técnicas descritas se realizaron en entornos controlados; la operación institucional y los beneficios para la comunidad requieren evaluación con usuarios y evidencia de aplicación real.')
replace('• Desarrollar un tablero de control gerencial','• Desarrollar un tablero de control gerencial que presente indicadores de gestión y la distribución geográfica de los reportes, como apoyo a la priorización realizada por el administrador y al análisis del tiempo de respuesta de las unidades de mantenimiento.')
replace('El alcance comprende el panel web en React,','El alcance comprende el panel web en React, la aplicación móvil implementada en React Native y Expo, la API en Node.js y Express, la persistencia en MongoDB y las integraciones de mapas, archivos y notificaciones. Se comprueban los roles Ciudadano, Administrador y Técnico definidos en el capítulo II. La evidencia móvil incluye el envío y la confirmación en iPhone descritos en la sección 3.20.')
replace('• Para OE-05, se separaron los avisos internos','• Para OE-05, se separaron los avisos internos de la entrega push. La comprobación de notificaciones push en dispositivos continúa pendiente y no se considera un resultado validado.')
replace('• Para OE-06, se definieron indicadores','• Para OE-06, el tablero presenta indicadores y distribución geográfica que apoyan la revisión y la priorización manual de incidencias. La cohorte sintética permitió contrastar conteos y tiempos; el porcentaje de cierre calculado manualmente no se presenta como un indicador automatizado. La interpretación de mejoras requiere observaciones reales y períodos comparables.')
replace('• Completar la evaluación con participantes antes','• Completar la evaluación con participantes antes de afirmar reducción de tiempos, satisfacción o adopción institucional. Conservar las evidencias técnicas como línea de comparación para las siguientes versiones.')
insert_before(find('2.6.2. PRIORIZACIÓN E INDICADORES','Heading 3'),'En la implementación actual las fotografías se envían en Base64 dentro del JSON de creación; el servidor valida su contenido, almacena los binarios en GridFS y guarda referencias en la incidencia. La consulta con view=summary excluye imágenes e historial; las respuestas completas y el detalle autorizado recuperan las imágenes desde GridFS y las incluyen nuevamente en Base64. Este intercambio incrementa el tamaño transferido y el consumo de memoria, en particular con redes móviles. Como mejora se plantea entregar las imágenes mediante recursos protegidos y carga bajo demanda, con mediciones comparativas; esta optimización no se considera implementada.')
insert_before(find('2.6.2. PRIORIZACIÓN E INDICADORES','Heading 3'),'Los identificadores internos de estado se conservan en inglés en la API y MongoDB: pending corresponde a Recibido; in_progress a En proceso; resolved a Finalizado por técnico; closed a Cierre validado; rejected a Rechazado y duplicate a Duplicado. Las interfaces muestran las etiquetas en español. Los identificadores técnicos históricos y dominios de cuentas de demostración con el nombre anterior identifican entornos y registros existentes; no son la denominación comercial del sistema ni direcciones municipales oficiales.')
a=find('4.5. CONCLUSIONES DEL CAPÍTULO','Heading 2'); h=insert_before(a,'4.4.4. EVALUACIÓN DE VIABILIDAD','Heading 3')
start=OxmlElement('w:bookmarkStart');start.set(qn('w:id'),'59000');start.set(qn('w:name'),'ViabilidadTribunal2026');h._p.insert(1,start)
end=OxmlElement('w:bookmarkEnd');end.set(qn('w:id'),'59000');h._p.append(end)
for text in [
'Viabilidad técnica. La implementación integra clientes web y móvil con una API, MongoDB y almacenamiento GridFS. El recorrido web y las pruebas locales descritas en el capítulo III muestran la factibilidad del flujo principal en el entorno de ensayo. La operación en redes móviles, la entrega push, la seguridad y la disponibilidad bajo una infraestructura de piloto requieren verificaciones adicionales antes de un despliegue institucional.',
'Viabilidad económica. Con los supuestos del método pragmático, el costo económico referencial es de Bs 31.746, incluyendo Bs 2.886 de contingencia. El desembolso previsto con reserva es de Bs 2.706 y está comprendido en ese total. Las cifras dependen de 720 horas valoradas a Bs 35, del uso imputado de equipos y de servicios estimados; no equivalen a pagos ejecutados ni a cotizaciones confirmadas. La disponibilidad financiera y los gastos posteriores deberán comprobarse con los responsables.',
'Viabilidad operativa e institucional. La solución requiere responsables para revisar y asignar reportes, atender incidencias, validar cierres, administrar usuarios y mantener los datos. La capacitación, las políticas de privacidad, el soporte y la participación de una entidad responsable son condiciones para un piloto. El prototipo permite ensayar estas actividades con datos de demostración, pero no acredita adopción, financiamiento ni autorización municipal. En consecuencia, la viabilidad para operación institucional es condicionada y debe evaluarse con dichos actores.'
]:insert_before(a,text)
entry=find('4.4.3. OPERACIÓN Y SOSTENIBILIDAD','TOC 3'); new=deepcopy(entry._p);entry._p.addnext(new)
link=new.xpath('./w:hyperlink')[0];link.set(qn('w:anchor'),'ViabilidadTribunal2026');ts=link.xpath('.//w:t');ts[0].text='4.4.4. EVALUACIÓN DE VIABILIDAD';ts[-1].text='133'
for instr in link.xpath('.//w:instrText'):
 if instr.text:instr.text=instr.text.replace('Modelo176','ViabilidadTribunal2026')
# Preservar separaciones entre líneas incluso al extraer el texto de la carátula.
cover=find('PROYECTO DE GRADO PARA OPTAR','Cover Text')
for r in cover.runs:
 for t in r._r.xpath('./w:t'):
  if t.text in ('PROYECTO DE GRADO PARA OPTAR','AL TÍTULO EN LICENCIATURA EN'):
   t.text=t.text+' ';t.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
d.save(out);print(out)
