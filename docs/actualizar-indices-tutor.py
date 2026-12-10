from pathlib import Path
from docx import Document
from docx.oxml.ns import qn
from pypdf import PdfReader
import pdfplumber,sys,re,unicodedata
file=Path('docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Revision_Tutor.docx');pdf=Path(sys.argv[2]);mode=sys.argv[1]
D=Document(file);reader=PdfReader(pdf)
def norm(s):
 s=unicodedata.normalize('NFKD',s or '');s=''.join(c for c in s if not unicodedata.combining(c));return re.sub(r'[^A-Z0-9]+',' ',s.upper()).strip()
if mode=='sections':
 texts=[norm(p.extract_text() or '') for p in reader.pages]
 intro=next(i for i,t in enumerate(texts) if t.startswith('1 INTRODUCCION EL MANTENIMIENTO'))
 keys=['CAPITULO I MARCO TEORICO','CAPITULO II INGENIERIA DEL PROYECTO','CAPITULO III PRUEBAS Y CALIDAD DE SOFTWARE','CAPITULO IV ESTIMACION DE COSTOS','CONCLUSIONES Y RECOMENDACIONES','REFERENCIAS BIBLIOGRAFICAS','APENDICES','ANEXOS']
 divs=[]
 for key in keys:
  matches=[i for i,t in enumerate(texts) if t==key and i>intro];assert len(matches)==1,(key,matches);divs.append(matches[0])
 starts=[intro]+[i+1 for i in divs];numbers=[1]
 for i,div in enumerate(divs):numbers.append(numbers[-1]+div-starts[i])
 for idx,num in zip([2,4,6,8,10,12,14,16,18],numbers):
  pg=D.sections[idx]._sectPr.find(qn('w:pgNumType'));assert pg is not None;pg.set(qn('w:start'),str(num))
 D.save(file);print('Secciones, página física y número:',list(zip(starts,numbers)))
elif mode=='index':
 idmap={p.indirect_reference.idnum:i for i,p in enumerate(reader.pages)}
 labels=[]
 for p in reader.pages:
  t=(p.extract_text() or '').strip().splitlines();labels.append(t[0].strip() if t and re.fullmatch(r'\d+',t[0].strip()) else None)
 matches={}
 with pdfplumber.open(str(pdf)) as pl:
  for i in range(min(18,len(reader.pages))):
   page=reader.pages[i];ph=pl.pages[i]
   for obj in page.get('/Annots',[]):
    a=obj.get_object();dest=a.get('/Dest');rect=a.get('/Rect')
    if not(dest and rect and hasattr(dest[0],'idnum')):continue
    target=idmap.get(dest[0].idnum);number=labels[target] if target is not None else None
    if not number:continue
    x0,y0,x1,y1=map(float,rect)
    try:content=ph.crop((x0,ph.height-y1,x1,ph.height-y0)).extract_text(x_tolerance=1,y_tolerance=2) or ''
    except ValueError:continue
    content=re.sub(r'\.{2,}\s*\d+\s*$','',content.strip());key=norm(content)
    if key:matches.setdefault(key,[]).append(number)
 missing=[];updated=[]
 for p in D.paragraphs:
  if p.style.name not in ('TOC 1','TOC 2','TOC 3','Index Caption'):continue
  links=p._p.xpath('./w:hyperlink')
  if not links:continue
  title=p.text.split('\t')[0].strip();key=norm(title);vals=matches.get(key,[])
  if not vals:
   candidates=[v for k,v in matches.items() if len(key)>20 and (k.startswith(key) or key.startswith(k)) and len(k)>20]
   if len(candidates)==1:vals=candidates[0]
  if vals:
   ts=links[0].xpath('.//w:t');old=ts[-1].text;ts[-1].text=vals[0];updated.append((title,old,vals[0]))
  else:missing.append(title)
 D.save(file);print('Actualizados:',len(updated),'sin correspondencia:',len(missing));print('\n'.join(missing))
else:raise ValueError(mode)
