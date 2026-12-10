"""Correcciones estructurales de la revisión de la tutora (04/12/2026).

Parte de la copia exacta de SharePoint descargada por el estudiante. Conserva
los originales y escribe una nueva versión editable en docs/entrega.
"""

from __future__ import annotations

from copy import deepcopy
from pathlib import Path
import re
import uuid
from zipfile import ZipFile
from lxml import etree

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt
from docx.text.paragraph import Paragraph


ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path('/home/rodriparedes/Downloads/DOCUMENTO_PG - REYES PAREDES ANGEL (2).docx')
OUT = ROOT / 'docs/entrega/revision-tutora-04-12/DOCUMENTO_PG - REYES PAREDES ANGEL.docx'
OUT.parent.mkdir(parents=True, exist_ok=True)
d = Document(SOURCE)
P = d.paragraphs


def replace_text(p: Paragraph, value: str) -> None:
    """Reescribe solo párrafos sin campos complejos."""
    assert not p._p.xpath('./w:fldSimple|./w:hyperlink|.//w:drawing'), p.text[:60]
    if p.runs:
        p.runs[0].text = value
        for run in p.runs[1:]:
            run.text = ''
    else:
        p.add_run(value)


def add_after(p: Paragraph, value: str, style: str = 'Normal') -> Paragraph:
    node = OxmlElement('w:p')
    p._p.addnext(node)
    new = Paragraph(node, p._parent)
    new.style = d.styles[style]
    new.add_run(value)
    return new


def add_citation(p: Paragraph, tag: str, cached: str) -> None:
    terminal = ''
    if p.runs and p.runs[-1].text.rstrip().endswith('.'):
        last = p.runs[-1]
        last.text = last.text.rstrip()[:-1]
        terminal = '.'
    p.add_run(' ')
    field = OxmlElement('w:fldSimple')
    field.set(qn('w:instr'), f' CITATION {tag} \\l 3082 ')
    run = OxmlElement('w:r')
    text = OxmlElement('w:t')
    text.text = cached
    run.append(text)
    field.append(run)
    p._p.append(field)
    if terminal:
        p.add_run(terminal)


def sentence_case(value: str) -> str:
    if not value or value != value.upper():
        return value
    prefix = re.match(r'^((?:\d+(?:\.\d+)*\.?|CUADRO\s+\d+(?:\.\d+)?[:.]?|TABLA\s+\d+(?:\.\d+)?[:.]?|FIGURA\s+\d+(?:\.\d+)?[:.]?|APÉNDICE\s+[A-E]\b|ANEXO\s+[A-D]\b)\s*)', value)
    head = prefix.group(1) if prefix else ''
    tail = value[len(head):].lower()
    if tail:
        tail = tail[0].upper() + tail[1:]
    result = head + tail
    for old, new in {'api':'API','uml':'UML','gps':'GPS','json':'JSON','https':'HTTPS','http':'HTTP','mern':'MERN','scrum':'Scrum','kanban':'Kanban','mongodb':'MongoDB','node.js':'Node.js','cochaya!':'cochaYa!','ios':'iOS','pdf':'PDF','gridfs':'GridFS','expo':'Expo','react native':'React Native','react':'React','vite':'Vite','javascript':'JavaScript','express':'Express'}.items():
        result = re.sub(r'\b'+re.escape(old)+r'\b', new, result, flags=re.I)
    return result


# Formato general indicado en la anotación de la página 17.
for sec in d.sections[1:]:
    sec.left_margin = Cm(3)
    sec.right_margin = Cm(2)
    sec.top_margin = Cm(2.5)
    sec.bottom_margin = Cm(2.5)

for name, after in {
    'Normal': 6, 'Intro Heading': 7, 'Intro Subheading': 4,
    'Heading 1': 7, 'Heading 2': 7, 'Heading 3': 4,
    'List Paragraph': 0, 'Source': 7, 'Figure Caption': 4,
    'Cuadro Caption': 4, 'Table Caption': 4,
    'Appendix Heading': 7, 'Annex Heading': 7,
}.items():
    style = d.styles[name]
    style.font.name = 'Arial'
    if name in ('Normal','Intro Heading','Intro Subheading','Heading 1','Heading 2','Heading 3','List Paragraph','Appendix Heading','Annex Heading'):
        style.font.size = Pt(11)
        style.paragraph_format.line_spacing = 1.5
    style.paragraph_format.space_after = Pt(after)
    if name in ('Intro Heading','Intro Subheading','Heading 1','Heading 2','Heading 3','Appendix Heading','Annex Heading'):
        style.paragraph_format.keep_with_next = True

d.styles['List Paragraph'].paragraph_format.left_indent = Cm(0.55)
d.styles['List Paragraph'].paragraph_format.first_line_indent = Cm(-0.4)
for p in P:
    if p.style.name == 'List Paragraph':
        p.paragraph_format.left_indent = Cm(0.55)
        p.paragraph_format.first_line_indent = Cm(-0.4)
        p.paragraph_format.space_after = Pt(0)
    if p.style.name in ('Heading 1','Heading 2','Heading 3','Intro Heading','Intro Subheading','Appendix Heading','Annex Heading'):
        p.paragraph_format.keep_with_next = True
    if p.style.name in ('Figure Caption','Cuadro Caption','Table Caption'):
        p.paragraph_format.keep_with_next = True
    if p.style.name == 'Source':
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(7)

for ti, table in enumerate(d.tables):
    if ti == 0:
        continue
    for ri, row in enumerate(table.rows):
        trpr=row._tr.get_or_add_trPr()
        if trpr.find(qn('w:cantSplit')) is None:
            trpr.append(OxmlElement('w:cantSplit'))
        if ri == 0 and trpr.find(qn('w:tblHeader')) is None:
            trpr.append(OxmlElement('w:tblHeader'))
        for cell in row.cells:
            for p in cell.paragraphs:
                p.paragraph_format.line_spacing=1.0
                p.paragraph_format.space_after=Pt(0)
                for run in p.runs:
                    run.font.name='Arial'
                    run.font.size=Pt(10 if len(table.rows)<10 else 9.5)

for idx,widths in [(5,[0.79,1.10,4.61]),(6,[0.93,1.20,2.97,1.39])]:
    t=d.tables[idx]
    for col,w in zip(t.columns,widths):col.width=Inches(w)
    for row in t.rows:
        for cell,w in zip(row.cells,widths):cell.width=Inches(w)

# Los casos de uso ya están numerados como 2.2.x; sus pasos se presentan con
# viñetas compactas para no crear un segundo nivel 1, 2, 3 sin jerarquía.
for p in P[497:561]:
    if p.style.name=='Normal' and re.match(r'^\d+\.\s',p.text):
        assert p.runs and not p._p.xpath('.//w:drawing')
        p.runs[0].text=re.sub(r'^\d+\.\s','• ',p.runs[0].text,count=1)
        p.style=d.styles['List Paragraph']
        p.paragraph_format.space_after=Pt(0)
        p.paragraph_format.left_indent=Cm(0.55)
        p.paragraph_format.first_line_indent=Cm(-0.4)

# Portada: logotipo visible y bloque de datos alineado a la izquierda.
cover = d.tables[0]
cover.columns[0].width = Inches(1.32)
cover.columns[1].width = Inches(5.18)
for row in cover.rows:
    row.cells[0].width = Inches(1.32)
    row.cells[1].width = Inches(5.18)
logo = cover.cell(0,0)._tc.xpath('.//wp:inline/wp:extent')[0]
logo.set('cx',str(int(1.2*914400)))
logo.set('cy',str(int(1.2*914400)))
for p in (P[2],P[3]):
    p.paragraph_format.left_indent = Cm(0)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
P[3].paragraph_format.space_before = Pt(12)
P[1].paragraph_format.left_indent = Cm(5.8)

# Resumen y abstract: etiqueta en negrita y palabras clave independientes.
for i, label, items in [
    (17,'Palabras clave: ',['Mantenimiento urbano','Geolocalización','Cochabamba','Participación ciudadana','Sistema multiplataforma','Scrum']),
    (23,'Keywords: ',['Urban maintenance','Geolocation','Cochabamba','Citizen participation','Cross-platform system','Scrum']),
]:
    p=P[i]
    p.clear()
    r=p.add_run(label);r.bold=True
    p.add_run(', '.join(items)+'.')

# Los índices conservan hipervínculos y referencias; solo cambian la caja y el
# aspecto de sus números de página.
for p in P:
    if p.style.name not in ('TOC 1','TOC 2','TOC 3','Index Caption'):
        continue
    texts=p._p.xpath('.//w:hyperlink//w:t')
    if not texts:
        continue
    texts[0].text=sentence_case(texts[0].text or '')
    if len(texts)>1 and texts[-1].text and texts[-1].text.isdigit():
        r=texts[-1].getparent()
        rpr=r.find(qn('w:rPr'))
        if rpr is None:
            rpr=OxmlElement('w:rPr');r.insert(0,rpr)
        for tag in ('b','i'):
            child=rpr.find(qn('w:'+tag))
            if child is None:
                child=OxmlElement('w:'+tag);rpr.append(child)
            child.set(qn('w:val'),'0')
    if p.style.name in ('TOC 1','TOC 2','TOC 3'):
        p.paragraph_format.line_spacing=1.0

# Introducción: situación, alcance, recorrido de lectura y criterio de evidencia.
add_after(P[304], 'La cobertura urbana rectangular de la demostración se encuentra dentro del ámbito de estudio de Cochabamba, pero no representa el límite oficial ni la totalidad del municipio. Esta delimitación permite ensayar el flujo de reporte en un entorno controlado. Para una implantación institucional serían necesarios acuerdos de operación, validación territorial, infraestructura y comprobaciones adicionales con usuarios y dispositivos.', 'Normal')
add_after(P[304], 'El prototipo responde a un problema de coordinación de información, no a la ejecución física del mantenimiento. La localización, la categoría y la fotografía permiten describir cada solicitud con mayor precisión; el historial permite reconocer cuándo se revisó, asignó y atendió. Esta secuencia hace posible contrastar el estado comunicado al ciudadano con los registros de la administración y del equipo técnico.', 'Normal')

# Justificación: beneficio potencial y forma de comprobarlo, sin atribuir
# resultados todavía no medidos.
P[319].add_run(' La separación de responsabilidades también permite cambiar una interfaz sin duplicar la lógica de autorización. Los identificadores de incidencia y el historial reducen la ambigüedad al consultar un caso. Este valor técnico se contrastará con pruebas de autorización, integridad de estados y recuperación ante fallos; la arquitectura por sí sola no demuestra seguridad ni rendimiento.')
P[321].add_run(' Para la comunidad, una constancia y un estado comprensible pueden reducir la incertidumbre sobre el destino de una solicitud. Para el personal responsable, los datos estructurados pueden facilitar la revisión y el traspaso de tareas. La trascendencia social depende de la adopción por una entidad y de que las personas puedan usar el canal; las encuestas y tareas observadas permitirán evaluar comprensión, accesibilidad y utilidad percibida antes de afirmar un impacto real.')
P[323].add_run(' En una operación futura, la consulta por categoría, zona y fecha podría ayudar a agrupar desplazamientos y reconocer tareas repetidas. Para estimar ese efecto se necesitaría comparar un proceso anterior y uno posterior con igual tipo de incidencia, registrar horas de personal y gastos de traslado, y separar variaciones debidas a la demanda o a la capacidad de las cuadrillas. El capítulo IV calcula el costo del desarrollo, no el retorno económico del municipio.')

# Metodología: pasado para decisiones y trabajo documentados; futuro solo para
# instrumentos aún no aplicados, expresados como alcance previsto.
P[353].runs[0].text='Se tomó Scrum como referencia para organizar incrementos y Kanban como apoyo visual. La Guía Scrum define responsabilidades, eventos y artefactos '
P[353].runs[1].text='. En el trabajo individual, el postulante desarrolló incrementos y contrastó los resultados con observaciones académicas. El repositorio conserva tareas, cambios y pruebas fechadas. El tablero de GitHub Projects se organizó después como representación del backlog; no acredita ceremonias ni iteraciones históricas.'
replace_text(P[354], 'Se vinculó cada tarea registrada con un requerimiento, un criterio de aceptación y la evidencia disponible. La planificación propuso ciclos de dos semanas y un límite de dos tareas de desarrollo simultáneas; los registros no permiten confirmar que todos esos ciclos y límites se cumplieran. Por ello, el seguimiento se presenta mediante hitos verificables y fechas de registro, sin convertir la planificación en actividad ejecutada.')
add_after(P[355], 'Las herramientas se seleccionaron para compartir una API y conservar un flujo consistente entre la aplicación web y la móvil. El cuadro siguiente resume su función en el prototipo y distingue el cliente, el servidor, la persistencia y la representación cartográfica.')
add_after(P[358], 'La investigación se estructuró a partir del perfil aprobado y de la evidencia técnica disponible. Se definieron los instrumentos de diagnóstico y validación; su aplicación con participantes se mantiene como fase de evaluación y no se presenta como resultado observado.')
P[360].runs[0].text='Se definió un enfoque mixto para relacionar respuestas cerradas y observaciones abiertas sobre el uso de la plataforma. El componente cuantitativo quedó descrito mediante tareas completadas, tiempos, errores y valoraciones; el cualitativo, mediante dificultades y sugerencias. El estudio se planteó como aplicado, porque desarrolla una solución informática, y descriptivo, porque caracteriza necesidades e interacción. Se siguió la distinción de rutas de investigación expuesta por '
P[360].runs[2].text='.'
replace_text(P[362], 'Se empleó análisis documental para ordenar antecedentes y decisiones técnicas. Se preparó un protocolo de observación para registrar tareas de reporte, consulta y asignación, con tiempos, errores y solicitudes de ayuda. Se diseñaron cuestionarios digitales de diagnóstico y validación con preguntas cerradas y abiertas; los apéndices conservan los instrumentos. La aplicación de esos instrumentos con participantes quedó delimitada como evaluación posterior, por lo que no se atribuyen respuestas ni tiempos de campo a esta etapa.')
replace_text(P[364], 'La población de interés se definió como residentes de Cochabamba que utilizan áreas públicas y personal relacionado con su mantenimiento. El perfil aprobó una meta de 70 participantes por conveniencia: 50 ciudadanos y 20 funcionarios o representantes técnicos. Esa cantidad se conservó como plan de reclutamiento, no como muestra efectivamente encuestada.')
replace_text(P[365], 'Se establecieron criterios de invitación para personas mayores de edad, residentes o vinculadas al mantenimiento local, que aceptaran participar. El instrumento previó registrar experiencia digital y rol. Si el acceso al personal institucional resultara menor al previsto, la muestra real y su limitación se comunicarían sin sustituir perfiles de manera silenciosa. Los resultados se interpretarían solo para el grupo observado, sin atribuir representatividad estadística al municipio.')
replace_text(P[367], 'Se diseñó un procedimiento para leer y codificar las respuestas abiertas por temas de comprensión, navegación, ubicación y seguimiento, conservando ejemplos anónimos y nuevas categorías cuando fueran necesarias. Para cada tarea se definieron frecuencias de finalización, errores, solicitudes de ayuda y mediana de tiempo, con sus denominadores. Una matriz por rol y tarea relacionaría esas medidas con respuestas cerradas y temas cualitativos, buscando coincidencias y discrepancias antes de priorizar mejoras. El procedimiento quedó preparado; no se presentan hallazgos de participantes que aún no se reclutaron.')
replace_text(P[368], 'Se incorporó a los instrumentos una explicación del propósito académico y el uso de códigos de participante. Se definió la presentación agrupada de resultados y la exclusión de fotografías de personas o datos personales innecesarios en la demostración. La ubicación se solicita para registrar una incidencia, sin seguimiento continuo del desplazamiento ciudadano.')

# Marco teórico: el estado del arte precede a los conceptos, como indicó la
# tutora. Los rótulos se renumeran en cuerpo e índice sin cambiar sus citas.
body=d.element.body
nodes=[p._p for p in P[412:422]]
target=P[373]._p
for node in nodes:
    body.remove(node)
    target.addprevious(node)
for p in d.paragraphs:
    if p.style.name not in ('Heading 2','Heading 3','TOC 2','TOC 3'):
        continue
    t=p.text
    m=re.match(r'^1\.([1-4])(?=(?:\.|\s))',t)
    if not m:continue
    mapping={'1':'2','2':'3','3':'4','4':'1'}
    new='1.'+mapping[m.group(1)]+t[m.end():]
    if p.style.name.startswith('TOC'):
        texts=p._p.xpath('.//w:hyperlink//w:t')
        if texts:texts[0].text=re.sub(r'^1\.([1-4])(?=(?:\.|\s))',lambda x:'1.'+mapping[x.group(1)],texts[0].text)
    else:
        p.runs[0].text=new

# El índice de capítulo I debe seguir la nueva secuencia de secciones.
toc=d.paragraphs
toc_blocks=[toc[27:34],toc[34:43],toc[43:48],toc[48:51]]
first=toc[27]._p
for block in toc_blocks[-1]:
    body.remove(block._p)
    first.addprevious(block._p)

chapter=next(p for p in d.paragraphs if p.style.name=='Heading 1' and p.text.startswith('CAPÍTULO I'))
overview=add_after(chapter,'El capítulo examina primero experiencias de reporte urbano y luego los conceptos, tecnologías y criterios de ingeniería que orientaron el prototipo. Las fuentes se emplean para fundamentar decisiones de diseño; las funciones implementadas y sus pruebas se describen por separado en los capítulos II y III.')
for title, paragraph in [
    ('1.1. ESTADO DEL ARTE','Los antecedentes permiten comparar cómo otros servicios reciben solicitudes, ubican problemas y comunican cambios. La comparación se limita a funciones documentadas por sus responsables y no traslada sus resultados institucionales al prototipo.'),
    ('1.2. MARCO CONCEPTUAL','Se precisan los términos utilizados para describir el reporte ciudadano, la gestión de incidencias y la lectura de información geográfica. Estas definiciones delimitan el significado de las entidades y de los indicadores del sistema.'),
    ('1.3. MARCO TÉCNICO','Las tecnologías se presentan según su responsabilidad en la arquitectura: cliente web, aplicación móvil, servidor, almacenamiento, mapas e identidad. Su selección no sustituye la verificación de desempeño o seguridad.'),
    ('1.4. MARCO METODOLÓGICO','Las referencias metodológicas orientaron el orden del backlog, el modelado y las pruebas. La evidencia de su aplicación se diferencia de las ceremonias o validaciones que no quedaron registradas.'),
]:
    heading=next(p for p in d.paragraphs if p.style.name=='Heading 2' and p.text.startswith(title))
    add_after(heading,paragraph)

# Fuentes en los subtítulos cuya primera definición carecía de atribución.
for prefix,tag,cached in [
    ('Un sistema de información organiza','mySociety','(mySociety, s. f.)'),
    ('MERN reúne','MongoDB','(MongoDB, s. f.)'),
    ('Git conserva versiones','GitBook','(Chacon y Straub, 2014)'),
    ('La ingeniería de software organiza','ISO2023','(ISO e IEC, 2023)'),
    ('Los requerimientos expresan','ISO2023','(ISO e IEC, 2023)'),
    ('Las pruebas unitarias examinan','ISTQB2024','(ISTQB, 2024)'),
    ('La seguridad persigue','OWASPb','(OWASP Foundation, s. f.-b)'),
    ('Una estimación de costos relaciona','Hira2024','(Hira, 2024)'),
]:
    hit=next((p for p in d.paragraphs if p.style.name=='Normal' and p.text.startswith(prefix)),None)
    if hit is not None:add_citation(hit,tag,cached)

# Sustituir el ejemplo de incidentes de ciberseguridad por antecedentes de
# incidencias urbanas que sí describen reporte, actualización y seguimiento.
incident=next(p for p in d.paragraphs if p.style.name=='Normal' and p.text.startswith('Una incidencia es un registro'))
incident.clear()
incident.add_run('Una incidencia es el registro de una situación que requiere evaluación o atención. Su seguimiento conserva el vínculo entre la solicitud original, sus responsables y los cambios de estado. El historial incorpora actor, fecha, estado anterior, estado nuevo y observación, de manera que las correcciones no borren la secuencia de decisiones. FixMyStreet documenta reportes por ubicación y categoría, actualizaciones y avisos; NYC311 permite consultar el estado mediante un número de solicitud. Estas experiencias respaldan la trazabilidad como criterio de diseño para incidencias urbanas.')
add_citation(incident,'mySociety','(mySociety, s. f.)')
add_citation(incident,'NYC311b','(NYC311, s. f.-b)')

# Corrección de sigla y frase de control de versiones.
git=next(p for p in d.paragraphs if p.style.name=='Normal' and p.text.startswith('Git conserva versiones'))
git.runs[0].text=git.runs[0].text.replace('y el backlog en archivos del repositorio organiza','; el backlog en archivos del repositorio organiza')

# La referencia normativa se cita por el título oficial, no por el país.
for p in d.paragraphs:
    if p.style.name=='Normal' and p.text.startswith('Estado Plurinacional de Bolivia. (2009). Constitución'):
        replace_text(p,'Constitución Política del Estado [CPE]. (2009). Arts. 21 y 130. 7 de febrero de 2009. Bolivia. https://www.senapi.gob.bo/normativas/constitucion-politica-del-estado/constitucion-politica-del-estado-plurinacional-de-bolivia')
    for f in p._p.xpath('./w:fldSimple'):
        if 'CITATION Bolivia' in f.get(qn('w:instr'),''):
            for t in f.iter(qn('w:t')):
                t.text=(t.text or '').replace('Estado Plurinacional de Bolivia','Constitución Política del Estado')

refs=next(p for p in d.paragraphs if p.style.name=='Heading 1' and p.text=='REFERENCIAS BIBLIOGRÁFICAS')
add_after(refs,'Chacon, S., y Straub, B. (2014). Pro Git (2.ª ed.). Apress. Recuperado de https://git-scm.com/book/en/v2')
constitution=next(p for p in d.paragraphs if p.style.name=='Normal' and p.text.startswith('Constitución Política del Estado [CPE].'))
esri=next(p for p in d.paragraphs if p.style.name=='Normal' and p.text.startswith('Esri.'))
constitution._p.getparent().remove(constitution._p)
esri._p.addprevious(constitution._p)
obsolete=next(p for p in d.paragraphs if p.style.name=='Normal' and p.text.startswith('Nelson, A., Rekhi'))
obsolete._p.getparent().remove(obsolete._p)
for p in d.paragraphs:
    if p.style.name!='Normal' or not p.text.startswith(('Coleman,','Constitución Política','Esri.','Expo.','Express.','Hernández-Sampieri,','Hira,','International','Leaflet.','MongoDB.','mySociety.','Nelson,','Node.js.','NYC311.','Object Management','OpenStreetMap','OWASP','React.','React Native.','Reyes Paredes,','Schwaber,','United Nations','Valdivia','Vite.','World Wide Web')):
        continue
    if 'https://' in p.text and 'Recuperado' not in p.text:
        for run in p.runs:
            if 'https://' in run.text:
                run.text=run.text.replace('https://','Recuperado de https://',1)

# APA 7: referencias alineadas a la izquierda y con sangría francesa. La
# justificación anterior abría huecos entre autores y direcciones web.
inside_references=False
for p in d.paragraphs:
    if p.style.name=='Heading 1' and p.text=='REFERENCIAS BIBLIOGRÁFICAS':
        inside_references=True
        continue
    if inside_references and p.style.name=='Heading 1':
        break
    if inside_references and p.text.strip():
        p.alignment=WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.left_indent=Cm(1.27)
        p.paragraph_format.first_line_indent=Cm(-1.27)
        p.paragraph_format.space_after=Pt(0)
        p.paragraph_format.line_spacing=1.5

# Numeración solicitada para apéndices y anexos; se actualizan encabezados,
# entradas del índice y referencias textuales, sin alterar nombres de archivos.
for p in d.paragraphs:
    if p.style.name in ('Appendix Heading','Annex Heading'):
        for a,b in [('APÉNDICE A ','APÉNDICE A1 '),('APÉNDICE B ','APÉNDICE A2 '),('APÉNDICE C ','APÉNDICE A3 '),('APÉNDICE D ','APÉNDICE A4 '),('APÉNDICE E ','APÉNDICE A5 '),('ANEXO A ','ANEXO A1 '),('ANEXO B ','ANEXO A2 '),('ANEXO C ','ANEXO A3 '),('ANEXO D ','ANEXO A4 ')]:
            if p.text.startswith(a):p.runs[0].text=p.runs[0].text.replace(a,b,1)
    if p.style.name=='Index Caption':
        ts=p._p.xpath('.//w:hyperlink//w:t')
        if ts:
            t=ts[0]
            for a,b in [('APÉNDICE A ','APÉNDICE A1 '),('APÉNDICE B ','APÉNDICE A2 '),('APÉNDICE C ','APÉNDICE A3 '),('APÉNDICE D ','APÉNDICE A4 '),('APÉNDICE E ','APÉNDICE A5 '),('ANEXO A ','ANEXO A1 '),('ANEXO B ','ANEXO A2 '),('ANEXO C ','ANEXO A3 '),('ANEXO D ','ANEXO A4 ')]:
                if (t.text or '').startswith(a):t.text=t.text.replace(a,b,1)

# Referencias internas y subtítulos de los anexos, con la misma numeración
# visible que figura en sus encabezados.
for p in d.paragraphs:
    if p.style.name in ('Appendix Heading','Annex Heading'):
        continue
    if p.style.name=='Título de registro':
        for run in p.runs:
            if not run.text or run._r.xpath('.//w:drawing|.//w:pict'): continue
            run.text=re.sub(r'^([BCD])\.(\d+)',lambda m:{'B':'A2','C':'A3','D':'A4'}[m.group(1)]+'.'+m.group(2),run.text)
    if p.style.name=='Index Caption':
        ts=p._p.xpath('.//w:hyperlink//w:t')
        if ts:
            ts[0].text=ts[0].text.replace('Cuadro A.1:', 'Cuadro A3.1:').replace('Cuadro A.2:', 'Cuadro A5.1:').replace('Cuadro B.1:', 'Cuadro A1.1:')
        continue
    for run in p.runs:
        if not run.text or run._r.xpath('.//w:drawing|.//w:pict'): continue
        if p.style.name=='Cuadro Caption':
            run.text=run.text.replace('Cuadro A.1:', 'Cuadro A3.1:').replace('Cuadro A.2:', 'Cuadro A5.1:').replace('Cuadro B.1:', 'Cuadro A1.1:')
        run.text=re.sub(r'\banexos B y C\b','anexos A2 y A3',run.text,flags=re.I)
        run.text=re.sub(r'\banexo B\b','anexo A2',run.text,flags=re.I)
        run.text=re.sub(r'\banexo D\b','anexo A4',run.text,flags=re.I)
        run.text=re.sub(r'\bapéndice B\b','apéndice A2',run.text,flags=re.I)
        run.text=re.sub(r'\bapéndice D\b','apéndice A4',run.text,flags=re.I)
        run.text=re.sub(r'\bde C\.1\b','de A3.1',run.text)
        run.text=re.sub(r'\ben los anexos B y C\b','en los anexos A2 y A3',run.text,flags=re.I)

# Recomendaciones en página propia, conservando conclusiones antes de ellas.
recommend=next(p for p in d.paragraphs if p.style.name=='Heading 2' and p.text=='RECOMENDACIONES')
recommend.paragraph_format.page_break_before=True

# Las figuras 2.5 y 2.6 se sustituyen por láminas legibles de una página.
# Se conservan las leyendas originales y se eliminan únicamente las
# ampliaciones que antes repartían cada figura en tres páginas.
figdir=OUT.parent/'figuras'
for caption,image,keep,remove in [
    (P[577],P[578],P[580],[P[579],P[581],P[582]]),
    (P[585],P[586],P[587],[P[588],P[589],P[590],P[591],P[592],P[593],P[594]]),
]:
    caption.paragraph_format.page_break_before=False
    image.clear()
    image.alignment=WD_ALIGN_PARAGRAPH.CENTER
    image.paragraph_format.line_spacing=1.0
    image.paragraph_format.space_after=Pt(0)
    image.paragraph_format.keep_with_next=True
    name='figura-2-5-clases.png' if caption is P[577] else 'figura-2-6-mongodb.png'
    image.add_run().add_picture(str(figdir/name),width=Inches(5.62),height=Inches(7.74))
    keep.paragraph_format.keep_with_next=False
    for p in remove:
        p._p.getparent().remove(p._p)
# La explicación de las clases precede a la lámina y mantiene el encabezado
# con contenido, en vez de dejarlo solo al pie de la página anterior.
explanation=P[583]._p
explanation.getparent().remove(explanation)
P[577]._p.addprevious(explanation)
replace_text(P[583],'El diagrama reúne las clases del dominio, sus tipos y relaciones. El historial se compone dentro de cada incidencia. Las operaciones de atención corresponden a controladores y servicios, salvo matchPassword.')
add_after(P[587],'El cuadro 2.6 resume las colecciones implementadas, sus campos y restricciones.')

d.save(OUT)
# Añadir a la biblioteca nativa de Word la nueva fuente citada.
with ZipFile(OUT) as zin:
    files={name:zin.read(name) for name in zin.namelist()}
B='http://schemas.openxmlformats.org/officeDocument/2006/bibliography'
b=lambda name:f'{{{B}}}{name}'
sources=etree.fromstring(files['customXml/item1.xml'])
for source in list(sources.findall(b('Source'))):
    tag=source.find(b('Tag'))
    if tag is not None and tag.text=='Nelson2025':
        sources.remove(source)
for source in sources.findall(b('Source')):
    tag=source.find(b('Tag'))
    if tag is not None and tag.text=='Bolivia':
        corporate=source.find('.//'+b('Corporate'))
        if corporate is not None: corporate.text='Constitución Política del Estado'
if not any(e.find(b('Tag')) is not None and e.find(b('Tag')).text=='GitBook' for e in sources):
    source=etree.SubElement(sources,b('Source'))
    for key,value in [('Tag','GitBook'),('SourceType','Book'),('Guid','{'+str(uuid.uuid5(uuid.NAMESPACE_URL,'cochaya-bibliografia-GitBook')).upper()+'}')]:
        etree.SubElement(source,b(key)).text=value
    names=etree.SubElement(etree.SubElement(etree.SubElement(source,b('Author')),b('Author')),b('NameList'))
    for last,first in [('Chacon','Scott'),('Straub','Ben')]:
        person=etree.SubElement(names,b('Person'))
        etree.SubElement(person,b('Last')).text=last
        etree.SubElement(person,b('First')).text=first
    for key,value in [('Title','Pro Git'),('Year','2014'),('Edition','2'),('Publisher','Apress'),('URL','https://git-scm.com/book/en/v2')]:
        etree.SubElement(source,b(key)).text=value
    files['customXml/item1.xml']=etree.tostring(sources,xml_declaration=True,encoding='UTF-8',standalone=True)
    with ZipFile(OUT,'w') as zout:
        for name,value in files.items():zout.writestr(name,value,compress_type=8)
print(OUT)
