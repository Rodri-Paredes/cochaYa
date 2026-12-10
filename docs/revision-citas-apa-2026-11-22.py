from docx import Document
from copy import deepcopy
from pathlib import Path
from docx.oxml.ns import qn
src=Path('docs/entrega/Proyecto_Tribunal_Revision_Ortografica.docx');dst=Path('docs/entrega/Proyecto_Tribunal_Citas_Referencias_Revisadas.docx')
d=Document(src)
def one(prefix):
 r=[p for p in d.paragraphs if p.text.startswith(prefix)]
 assert len(r)==1,(prefix,len(r));return r[0]
a=one('NYC311. (s. f.-a). Report problems.')
b=one('NYC311. (s. f.-b). Look up service requests.')
assert len(a.runs)==len(b.runs)==1
# Cambiar etiquetas en cada entrada, conservando la cita conjunta de ambas fuentes.
a.runs[0].text=a.runs[0].text.replace('(s. f.-a)','(s. f.-b)')
b.runs[0].text=b.runs[0].text.replace('(s. f.-b)','(s. f.-a)')
a._p.addprevious(b._p)
model=one('Node.js. (s. f.). Introduction to Node.js.')
for prefix,title in [
 ('Hira, A. (2024, 17 de junio).','Software cost estimation explained'),
 ('mySociety. (s. f.).','How to FixMyStreet'),
 ('NYC311. (s. f.-a).','Look up service requests'),
 ('NYC311. (s. f.-b).','Report problems'),
 ('Vacanti, D. S., y Carmichael, A. (2020).','The Kanban Guide')]:
 p=one(prefix); assert len(p.runs)==1 and not p._p.xpath('.//w:fldSimple|.//w:hyperlink|.//w:drawing')
 text=p.text;assert text.count(title)==1
 pre,post=text.split(title);p.runs[0].text=pre;rr=p.add_run(title);rr.italic=True;p.add_run(post)
 # Igualar sangría francesa y espaciado con las entradas preexistentes.
 pp=p._p.get_or_add_pPr();mp=model._p.pPr
 for tag in ('ind','spacing'):
  old=pp.find(qn('w:'+tag))
  if old is not None:pp.remove(old)
  source=mp.find(qn('w:'+tag))
  if source is not None:pp.append(deepcopy(source))
d.save(dst);print(dst)
