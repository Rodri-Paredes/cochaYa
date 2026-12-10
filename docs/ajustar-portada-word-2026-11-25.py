from zipfile import ZipFile
from pathlib import Path
from lxml import etree as E
src=Path('docs/entrega/documento-portada-revisada/DOCUMENTO_PG - REYES PAREDES ANGEL.docx')
out=Path('docs/entrega/documento-word-verificado/DOCUMENTO_PG - REYES PAREDES ANGEL.docx')
w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';q=lambda s:'{'+w+'}'+s;ns={'w':w}
with ZipFile(src) as z:parts={i.filename:(i,z.read(i.filename)) for i in z.infolist()}
r=E.fromstring(parts['word/document.xml'][1]);count=0
for child in r.find(q('body')):
 for run in child.findall('.//'+q('r')):
  if run.find(q('t')) is None:continue
  rp=run.find(q('rPr'))
  if rp is None:rp=E.Element(q('rPr'));run.insert(0,rp)
  for name in ('spacing','kern','w','rFonts'):
   for item in rp.findall(q(name)):rp.remove(item)
  fonts=E.Element(q('rFonts'))
  for a in ('ascii','hAnsi','cs','eastAsia'):fonts.set(q(a),'Arial')
  rp.insert(0,fonts)
  for name,val in [('spacing','0'),('w','100'),('kern','2')]:E.SubElement(rp,q(name),{q('val'):val})
  # Sort run properties into the OOXML schema order.
  order=['rStyle','rFonts','b','bCs','i','iCs','caps','smallCaps','strike','dstrike','outline','shadow','emboss','imprint','noProof','snapToGrid','vanish','webHidden','color','spacing','w','kern','position','sz','szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath']
  for c in sorted(list(rp),key=lambda e:order.index(E.QName(e).localname) if E.QName(e).localname in order else 99):rp.append(c)
  count+=1
 if child.find('./'+q('pPr')+'/'+q('sectPr')) is not None:break
parts['word/document.xml']=(parts['word/document.xml'][0],E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True))
with ZipFile(out,'w') as z:
 for info,data in parts.values():z.writestr(info,data)
print('Runs de portada ajustados:',count)
print(out)
