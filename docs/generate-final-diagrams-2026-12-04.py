"""Láminas de una página para las figuras 2.5 y 2.6 de la tesis."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT=Path(__file__).resolve().parent.parent/'docs/entrega/revision-tutora-04-12/figuras'
OUT.mkdir(parents=True,exist_ok=True)
REG='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=lambda n:ImageFont.truetype(REG,n)
B=lambda n:ImageFont.truetype(BOLD,n)
INK='#172334'; LINE='#52677c'; PALE='#eaf0f5'; WHITE='#ffffff'

def base(title,subtitle):
 im=Image.new('RGB',(1800,2480),WHITE);d=ImageDraw.Draw(im)
 d.text((75,50),title,font=B(49),fill=INK)
 d.text((75,122),subtitle,font=F(31),fill=LINE)
 return im,d

def card(d,x,y,w,h,title,rows):
 d.rounded_rectangle((x,y,x+w,y+h),radius=13,fill=WHITE,outline=LINE,width=3)
 d.rounded_rectangle((x,y,x+w,y+57),radius=13,fill=PALE)
 d.rectangle((x,y+42,x+w,y+57),fill=PALE)
 d.text((x+18,y+11),title,font=B(35),fill=INK)
 for j,row in enumerate(rows):d.text((x+20,y+68+j*35),row,font=F(31),fill=INK)

im,d=base('Clases y relaciones del dominio','Tipos y responsabilidades; los eventos forman parte de cada incidencia.')
classes=[
 ('Usuario',['_id: ObjectId; name, email: String','role: String; active: Boolean','matchPassword(clave): Promise<Boolean>']),
 ('Incidencia',['_id, reportedBy: ObjectId','assignedTo, assignedTeam: ObjectId?','category, status: String; location: Point','history: Evento[]; images: String[]']),
 ('Cuadrilla',['_id: ObjectId; name: String','members: ObjectId[]; active: Boolean','Agrupar técnicos (servicio)']),
 ('Categoría',['_id: ObjectId; code, name: String','active: Boolean','Administrar catálogo (servicio)']),
 ('Sesión',['_id, user: ObjectId','refreshHash: String; expiresAt: Date','revoked: Boolean; renovar / revocar']),
 ('Aviso',['_id, user, incident, event: ObjectId','title, body, status: String','readAt: Date?; marcarLeído']),
 ('Evento de historial',['_id: ObjectId; changedAt: Date','changedBy: ObjectId; status: String','note: String; evidence: String[]']),
 ('Responsabilidades del servicio',['Registrar; revisar; asignar','Añadir avance; resolver; cerrar','Operaciones de controladores, no del modelo']),
]
for i,(name,rows) in enumerate(classes):
 x=75+(i%2)*850;y=210+(i//2)*265
 card(d,x,y,800,244,name,rows)
d.text((75,1298),'Relaciones',font=B(39),fill=INK)
relations=[
 ('Usuario','1','reporta','0..*','Incidencia',False),
 ('Usuario','0..1','atiende','0..*','Incidencia',False),
 ('Cuadrilla','0..1','asignada a','0..*','Incidencia',False),
 ('Cuadrilla','0..*','integra','0..*','Usuario',False),
 ('Usuario','1','posee','0..*','Sesión',False),
 ('Usuario','1','recibe','0..*','Aviso',False),
 ('Incidencia','1','contiene','0..*','Evento',True),
 ('Incidencia','1','origina','0..*','Aviso',False),
 ('Categoría','1','clasifica por código','0..*','Incidencia',False),
]
for i,(left,lc,verb,rc,right,composition) in enumerate(relations):
 y=1365+i*107
 d.rounded_rectangle((75,y,465,y+83),radius=8,fill=PALE,outline=LINE,width=2)
 d.rounded_rectangle((1335,y,1725,y+83),radius=8,fill=PALE,outline=LINE,width=2)
 d.text((92,y+20),left,font=B(31),fill=INK)
 d.text((1350,y+20),right,font=B(31),fill=INK)
 d.line((465,y+42,1335,y+42),fill=LINE,width=4)
 if composition:
  d.polygon([(475,y+42),(502,y+27),(529,y+42),(502,y+57)],fill=INK)
 d.text((560,y+3),lc,font=B(29),fill=INK)
 d.text((1240,y+3),rc,font=B(29),fill=INK)
 bbox=d.textbbox((0,0),verb,font=F(29));d.text((900-(bbox[2]-bbox[0])/2,y+48),verb,font=F(29),fill=INK)
d.text((75,2360),'◆ Composición: history[] está embebido; las demás líneas son asociaciones.',font=F(28),fill=INK)
im.save(OUT/'figura-2-5-clases.png',dpi=(300,300))

im,d=base('Colecciones y documentos de MongoDB','Tipos BSON; las flechas indican referencias y history[] está embebido.')
collections=[
 ('users',['_id: ObjectId; email: String','role: String; active: Boolean']),
 ('incidents',['_id, reportedBy: ObjectId','category, status: String','location: GeoJSON Point','history[]: documento embebido']),
 ('teams',['_id: ObjectId; name: String','members[]: ObjectId']),
 ('categories',['_id: ObjectId; code: String','name: String; active: Boolean']),
 ('sessions',['_id, user: ObjectId','refreshHash: String; expiresAt: Date']),
 ('notifications',['_id, user, incident, event: ObjectId','event = incidents.history._id']),
 ('pushdevices',['_id, user: ObjectId','token: String; active: Boolean']),
 ('pushdeliveries',['_id, notification, device: ObjectId','state: String; attempts: Number']),
 ('GridFS: evidence.files / chunks',['files._id: ObjectId; length: Number','chunks.files_id: ObjectId; data: Binary']),
]
for i,(name,rows) in enumerate(collections):
 x=75+(i%2)*850;y=210+(i//2)*237
 card(d,x,y,800,215,name,rows)
d.text((75,1425),'Referencias y composición',font=B(39),fill=INK)
links=[
 'incidents.reportedBy / assignedTo → users; assignedTeam → teams',
 'teams.members[] → users; sessions.user → users',
 'incidents.category = categories.code (String; sin ObjectId)',
 'notifications.user → users; notifications.incident → incidents',
 'notifications.event = _id de un elemento de incidents.history[]',
 'pushdevices.user → users; pushdeliveries.notification → notifications',
 'pushdeliveries.device → pushdevices',
 'incidents.images[] → GridFS files; chunks.files_id → files._id',
]
for i,line in enumerate(links):
 y=1505+i*101
 d.rounded_rectangle((75,y,1725,y+82),radius=8,fill=PALE,outline=LINE,width=2)
 d.text((94,y+22),line,font=F(29),fill=INK)
d.text((75,2380),'history[] pertenece a incidents: no existe una colección events independiente.',font=F(28),fill=INK)
im.save(OUT/'figura-2-6-mongodb.png',dpi=(300,300))
print(OUT)
