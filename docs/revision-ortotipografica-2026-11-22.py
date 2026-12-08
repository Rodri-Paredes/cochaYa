from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree
import re
src=Path('docs/entrega/Proyecto_Tribunal_Correcciones_22_Noviembre.docx')
out=Path('docs/entrega/Proyecto_Tribunal_Revision_Ortografica.docx')
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}; w='{'+ns['w']+'}'
with ZipFile(src) as z:files={n:z.read(n) for n in z.namelist()}
root=etree.fromstring(files['word/document.xml']);changes=[]
replacements={
'Desarrollar una plataforma multiplataforma para la gestión':'Desarrollar un sistema multiplataforma para la gestión',
'En cochaYa! las necesidades se organizan':'En cochaYa!, las necesidades se organizan',
'En el proyecto el historial forma parte':'En el proyecto, el historial forma parte',
'las tarjetas de GitHub Projects (figura 2.23 y anexo D), y los registros':'las tarjetas de GitHub Projects (figura 2.23 y anexo D) y los registros',
'El servidor valida la estructura y limita intentos repetidos.':'El servidor valida la estructura de la solicitud.',
}
for old,new in replacements.items():
 found=root.xpath('//w:t[contains(text(),$v)]',namespaces=ns,v=old)
 if len(found)!=1:raise ValueError((old,len(found)))
 found[0].text=found[0].text.replace(old,new);changes.append((old,new))
# En títulos de capítulos y cinco rótulos de tablas, conservar un espacio
# antes del salto de línea explícito para evitar palabras pegadas al copiar.
header_targets={'TarifaBs/h','EsfuerzoBs','Total conreserva Bs','Costoimputado Bs','UnitarioBs','ImporteBs'}
count=0
for p in root.xpath('//w:p',namespaces=ns):
 text=''.join(p.xpath('.//w:t/text()',namespaces=ns));
 if not (re.match(r'^CAPÍTULO (?:I|II|III|IV)(?:MARCO|INGENIERÍA|PRUEBAS|ESTIMACIÓN)',text) or text in header_targets):continue
 children=p.xpath('.//w:t|.//w:br',namespaces=ns)
 for i,item in enumerate(children):
  if item.tag != w+'br' or i==0 or i+1>=len(children):continue
  prev,nxt=children[i-1],children[i+1]
  if prev.tag==w+'t' and nxt.tag==w+'t' and prev.text and nxt.text and not prev.text.endswith((' ','\t')):
   prev.text+=' ';prev.set('{http://www.w3.org/XML/1998/namespace}space','preserve');count+=1
files['word/document.xml']=etree.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for name,data in files.items():z.writestr(name,data)
print('Correcciones de texto:',len(changes),'Separaciones en títulos y tablas:',count,'Salida:',out)
for old,new in changes:print(old,'→',new)
