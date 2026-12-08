from pypdf import PdfReader
import pdfplumber,re,sys
path=sys.argv[1];r=PdfReader(path);ids={p.indirect_reference.idnum:i for i,p in enumerate(r.pages)}
def label(i):
 t=(r.pages[i].extract_text() or '').strip().splitlines();return t[0].strip() if t and re.fullmatch(r'\d+',t[0].strip()) else None
errors=[];checked=0
with pdfplumber.open(path) as p:
 for i in range(min(16,len(r.pages))):
  page=r.pages[i];pp=p.pages[i]
  for ref in page.get('/Annots',[]):
   a=ref.get_object();dest=a.get('/Dest');rect=a.get('/Rect')
   if not(dest and rect and hasattr(dest[0],'idnum')):continue
   n=ids.get(dest[0].idnum);expected=label(n) if n is not None else None
   if not expected:continue
   x0,y0,x1,y1=map(float,rect)
   try:txt=pp.crop((x0,pp.height-y1,x1,pp.height-y0)).extract_text(x_tolerance=1,y_tolerance=2) or ''
   except ValueError:continue
   m=re.search(r'\.{2,}\s*(\d+)\s*$',txt.strip())
   if not m:continue
   checked+=1
   if m.group(1)!=expected:errors.append((i+1,txt[:80],m.group(1),expected))
print('Referencias de página comprobadas:',checked,'Diferencias:',len(errors))
for e in errors:print(e)
if errors:sys.exit(1)
