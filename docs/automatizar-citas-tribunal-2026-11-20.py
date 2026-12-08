from pathlib import Path
from zipfile import ZipFile
from lxml import etree
from copy import deepcopy
import re,uuid
R=Path(__file__).resolve().parent.parent
src=R/'docs/entrega/Proyecto_Tribunal_Revision_Trabajo.docx'
out=R/'docs/entrega/Proyecto_Tribunal_Citas_Automatizadas.docx'
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';B='http://schemas.openxmlformats.org/officeDocument/2006/bibliography'
w=lambda k:'{%s}%s'%(W,k); b=lambda k:'{%s}%s'%(B,k)
# tag, tipo, título, año, autores personales o corporativo, URL
sources=[
('Esri','DocumentFromInternetSite','Heat map symbology',None,'Esri','https://doc.esri.com/en/arcgis-pro/latest/help/mapping/layer-properties/heat-map.html'),
('Bolivia','Report','Constitución Política del Estado',2009,'Estado Plurinacional de Bolivia','https://www.senapi.gob.bo/normativas/constitucion-politica-del-estado/constitucion-politica-del-estado-plurinacional-de-bolivia'),
('Expo','DocumentFromInternetSite','Location',None,'Expo','https://docs.expo.dev/versions/latest/sdk/location/'),
('Express','DocumentFromInternetSite','Express: Node.js web application framework',None,'Express','https://expressjs.com/'),
('Hernandez2018','Book','Metodología de la investigación: Las rutas cuantitativa, cualitativa y mixta',2018,[('Hernández-Sampieri','Roberto'),('Mendoza Torres','Christian Paulina')],None),
('Hira2024','DocumentFromInternetSite','Software cost estimation explained',2024,[('Hira','Anandi')],'https://doi.org/10.58012/5xsg-jj74'),
('ISO2023','Report','Systems and software engineering — SQuaRE — Product quality model (ISO/IEC 25010:2023)',2023,'International Organization for Standardization e International Electrotechnical Commission','https://www.iso.org/standard/78176.html'),
('ISTQB2024','Report','Certified Tester Foundation Level Syllabus (versión 4.0.1)',2024,'International Software Testing Qualifications Board','https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf'),
('Leaflet','DocumentFromInternetSite','Leaflet API reference',None,'Leaflet','https://leafletjs.com/reference.html'),
('MongoDB','DocumentFromInternetSite','Geospatial queries',None,'MongoDB','https://www.mongodb.com/docs/manual/geospatial-queries/'),
('mySociety','DocumentFromInternetSite','How to FixMyStreet',None,'mySociety','https://fixmystreet.org/how-it-works/'),
('Nelson2025','Report','Incident response recommendations and considerations for cybersecurity risk management: A CSF 2.0 community profile (NIST SP 800-61r3)',2025,[('Nelson','A.'),('Rekhi','S.'),('Souppaya','M.'),('Scarfone','K.')],'https://doi.org/10.6028/NIST.SP.800-61r3'),
('NodeJS','DocumentFromInternetSite','Introduction to Node.js',None,'Node.js','https://nodejs.org/en/learn/getting-started/introduction-to-nodejs'),
('NYC311a','DocumentFromInternetSite','Report problems',None,'NYC311','https://portal.311.nyc.gov/report-problems/'),
('NYC311b','DocumentFromInternetSite','Look up service requests',None,'NYC311','https://portal.311.nyc.gov/check-status/'),
('OMG2017','Report','Unified Modeling Language, version 2.5.1',2017,'Object Management Group','https://www.omg.org/spec/UML/2.5.1'),
('OSM','DocumentFromInternetSite','Copyright y licencia',None,'OpenStreetMap Foundation','https://www.openstreetmap.org/copyright'),
('OWASPa','DocumentFromInternetSite','Password storage cheat sheet',None,'OWASP Foundation','https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'),
('OWASPb','DocumentFromInternetSite','Web Security Testing Guide (versión 4.2)',None,'OWASP Foundation','https://owasp.org/www-project-web-security-testing-guide/v42/'),
('ReactNative','DocumentFromInternetSite','Introduction',None,'React Native','https://reactnative.dev/docs/getting-started'),
('React','DocumentFromInternetSite','Quick start',None,'React','https://react.dev/learn'),
('Reyes2026','Report','Sistema multiplataforma con geolocalización para la gestión y monitoreo del mantenimiento de áreas públicas en el municipio de Cochabamba',2026,[('Reyes Paredes','Angel Rodrigo')],None),
('Scrum2020','Report','La Guía Scrum: La guía definitiva de Scrum, las reglas del juego',2020,[('Schwaber','Ken'),('Sutherland','Jeff')],'https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Spanish-European.pdf'),
('UN2024','Report','UN E-Government Survey 2024: Accelerating digital transformation for sustainable development',2024,'United Nations Department of Economic and Social Affairs','https://desapublications.un.org/publications/un-e-government-survey-2024'),
('Valdivia2025','Report','Sistema multiplataforma para el proceso de evaluación continua de estudiantes: Caso de estudio Escuela Beatriz Hartmann de Bedregal',2025,[('Valdivia Arancibia','D.'),('Choque Calderon','D. E.')],None),
('Kanban2020','Report','The Kanban Guide',2020,[('Vacanti','Daniel S.'),('Carmichael','Andy')],'https://kanbanguides.org/the-kanban-guide/2020.12/'),
('Vite','DocumentFromInternetSite','Getting started',None,'Vite','https://vite.dev/guide/'),
('W3C2023','Report','Web Content Accessibility Guidelines (WCAG) 2.2',2023,'World Wide Web Consortium','https://www.w3.org/TR/2023/REC-WCAG22-20231005/')]
# La palabra clave completa (narrativa o parentética), fuente, texto antes del campo y opciones.
items=[
('(Reyes Paredes, 2026)','Reyes2026','', ''),('(Schwaber y Sutherland, 2020)','Scrum2020','',''),
('Hernández-Sampieri y Mendoza Torres (2018)','Hernandez2018','Hernández-Sampieri y Mendoza Torres ',r' \n'),
('(Hernández-Sampieri y Mendoza Torres, 2018)','Hernandez2018','',''),
('(United Nations Department of Economic and Social Affairs, 2024)','UN2024','',''),
('Nelson et al. (2025)','Nelson2025','Nelson et al. ',r' \n'),('(Expo, s. f.)','Expo','',''),
('(Estado Plurinacional de Bolivia, 2009)','Bolivia','',''),('(Esri, s. f.)','Esri','',''),('(Node.js, s. f.)','NodeJS','',''),('(Express, s. f.)','Express','',''),('(MongoDB, s. f.)','MongoDB','',''),('(React, s. f.)','React','',''),('(Vite, s. f.)','Vite','',''),('(React Native, s. f.)','ReactNative','',''),('(Leaflet, s. f.)','Leaflet','',''),('(OpenStreetMap Foundation, s. f.)','OSM','',''),
('OWASP Foundation (s. f.-a)','OWASPa','OWASP Foundation ',r' \n'),('OWASP Foundation (s. f.-b)','OWASPb','OWASP Foundation ',r' \n'),('(OWASP Foundation, s. f.-a)','OWASPa','',''),
('Object Management Group (2017)','OMG2017','Object Management Group ',r' \n'),('(Object Management Group, 2017)','OMG2017','',''),
('(ISO e IEC, 2023)','ISO2023','',''),('(International Organization for Standardization e International Electrotechnical Commission, 2023)','ISO2023','',''),
('(mySociety, s. f.)','mySociety','',''),('(NYC311, s. f.-a, s. f.-b)','NYC311a','',r' \m NYC311b'),('(Vacanti y Carmichael, 2020)','Kanban2020','',''),('(Hira, 2024)','Hira2024','',''),('(ISTQB, 2024)','ISTQB2024','',''),('(W3C, 2023)','W3C2023','',''),
('Valdivia Arancibia y Choque Calderon (2025, pp. 36 y 120–122)','Valdivia2025','Valdivia Arancibia y Choque Calderon ',r' \n \p "36, 120-122"'),
('Valdivia Arancibia y Choque Calderon (2025)','Valdivia2025','Valdivia Arancibia y Choque Calderon ',r' \n')]
by={v[0]:v for v in sources};regex=re.compile('|'.join(re.escape(x[0]) for x in sorted(items,key=lambda x:-len(x[0]))));lookup={x[0]:x for x in items}
with ZipFile(src) as zin:
 files={n:zin.read(n) for n in zin.namelist()}
root=etree.fromstring(files['word/document.xml']);ns={'w':W};report=[]
for para in root.xpath('.//w:body//w:p',namespaces=ns):
 # Evitar manipular textos en dibujos, referencias en campos preexistentes o contenido ajeno a párrafos normales.
 if para.xpath('./w:hyperlink|./w:fldSimple|./w:sdt|./w:r/w:fldChar|./w:r/w:drawing',namespaces=ns):continue
 direct=para.xpath('./w:r',namespaces=ns)
 if not direct:continue
 segments=[];offset=0
 for run in direct:
  text=''.join(run.xpath('./w:t/text()',namespaces=ns))
  if not text:continue
  segments.append((offset,offset+len(text),run,text));offset+=len(text)
 whole=''.join(s[3] for s in segments);hits=list(regex.finditer(whole))
 if not hits:continue
 for _,_,run,_ in segments:
  if any(e.tag not in (w('rPr'),w('t')) for e in run):raise ValueError('Elemento no textual en cita candidata: '+whole[:100])
 for c in list(para):
  if c.tag!=w('pPr'):para.remove(c)
 def plain(start,end):
  for a,z,run,txt in segments:
   lo=max(start,a);hi=min(end,z)
   if hi<=lo:continue
   clone=etree.Element(w('r'));rp=run.find(w('rPr'))
   if rp is not None:clone.append(deepcopy(rp))
   t=etree.SubElement(clone,w('t'));t.set('{http://www.w3.org/XML/1998/namespace}space','preserve');t.text=txt[lo-a:hi-a];para.append(clone)
 cursor=0
 for hit in hits:
  literal,tag,prefix,opts=lookup[hit.group()];plain(cursor,hit.start())
  if prefix:plain(hit.start(),hit.start()+len(prefix))
  cached=literal[len(prefix):]
  f=etree.SubElement(para,w('fldSimple'));f.set(w('instr'),' CITATION '+tag+opts+r' \l 3082 ')
  rr=etree.SubElement(f,w('r'));rrp=next((run.find(w('rPr')) for a,z,run,t in segments if a<=hit.start()<z),None)
  if rrp is not None:rr.append(deepcopy(rrp))
  tt=etree.SubElement(rr,w('t'));tt.text=cached
  report.append((tag,literal));cursor=hit.end()
 plain(cursor,len(whole))
if len(report)<30:raise ValueError('Demasiadas pocas citas detectadas: '+str(len(report)))
files['word/document.xml']=etree.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
base=etree.fromstring(files['customXml/item1.xml']);assert base.tag==b('Sources') and not list(base)
for tag,kind,title,year,author,url in sources:
 s=etree.SubElement(base,b('Source'))
 def field(name,value):
  e=etree.SubElement(s,b(name));e.text=str(value)
 field('Tag',tag);field('SourceType',kind);field('Guid','{'+str(uuid.uuid5(uuid.NAMESPACE_URL,'cochaya-bibliografia-'+tag)).upper()+'}')
 a=etree.SubElement(etree.SubElement(s,b('Author')),b('Author'))
 if isinstance(author,str):etree.SubElement(a,b('Corporate')).text=author
 else:
  lst=etree.SubElement(a,b('NameList'))
  for last,first in author:
   person=etree.SubElement(lst,b('Person'));etree.SubElement(person,b('Last')).text=last;etree.SubElement(person,b('First')).text=first
 field('Title',title)
 if year:field('Year',year)
 if url:field('URL',url)
files['customXml/item1.xml']=etree.tostring(base,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(out,'w') as zout:
 for n,v in files.items():zout.writestr(n,v,compress_type=8)
print('Documento:',out);print('Fuentes:',len(sources),'Campos de cita:',len(report));print('Citas por fuente:',{tag:sum(x[0]==tag for x in report) for tag in by if any(x[0]==tag for x in report)})
