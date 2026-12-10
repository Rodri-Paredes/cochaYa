from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
p=Path('docs/evidencias/2026-11-11-tutor');p.mkdir(exist_ok=True,parents=True)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=lambda n:ImageFont.truetype(font,n)
B=lambda n:ImageFont.truetype(bold,n)
ink='#142b45'; line='#8191a1'; bg='#ffffff'; light='#eaf0f6'
def sheet(h):
 im=Image.new('RGB',(2200,h),bg);return im,ImageDraw.Draw(im)
def title(d,t,s):d.text((70,35),t,font=B(43),fill=ink);d.text((70,95),s,font=F(26),fill='#42566b')
def box(d,x,y,w,h,name,rows):
 d.rounded_rectangle((x,y,x+w,y+h),radius=12,outline=line,width=3,fill='white');d.rounded_rectangle((x,y,x+w,y+53),radius=10,fill=light);d.rectangle((x,y+40,x+w,y+53),fill=light);d.text((x+17,y+9),name,font=B(29),fill=ink)
 for i,row in enumerate(rows):d.text((x+19,y+69+i*39),row,font=F(27),fill=ink)
def footer(d,y,lines):
 for i,row in enumerate(lines):d.text((75,y+39*i),row,font=F(27),fill=ink)
im,d=sheet(2190);title(d,'Modelo de clases del dominio','Atributos tipados y responsabilidades del servicio; esquema basado en la implementación.')
classes=[('Usuario',['_id: ObjectId · name, email: String','password: String (hash) · active: Boolean','role: String · matchPassword(clave): Promise<Boolean>']),('Incidencia',['_id, reportedBy: ObjectId · title: String','category, status: String · latitude, longitude: Number','assignedTo, assignedTeam: ObjectId?','history: Evento[] · images: String[]','registrar / asignar / cambiarEstado / añadirAvance']),('Cuadrilla',['_id: ObjectId · name: String · active: Boolean','members: ObjectId[]','administrarIntegrantes()']),('Categoría',['_id: ObjectId · code, name: String','active: Boolean','administrarCatálogo()']),('Sesión',['_id, user: ObjectId · refreshHash: String','expiresAt: Date · revoked: Boolean','renovar() / revocar()']),('Aviso',['_id, user, incident, event: ObjectId','title, body, status: String','readAt: Date? · marcarLeído()']),('Evento de historial',['_id: ObjectId · event, status, note: String','changedBy, team, assignee: ObjectId?','changedAt: Date · evidence: String[]']),('Entrega push / dispositivo',['user, notification, device: ObjectId','token, state: String · attempts: Number','registrarDispositivo() / procesarEntrega()'])]
for i,(name,rows) in enumerate(classes):box(d,70+(i%2)*1050,160+(i//2)*290,1010,265,name,rows)
footer(d,1350,['Relaciones y multiplicidades (cada extremo indica su cantidad):','Usuario 1 ─── 0..* Incidencia (reporta); Usuario 0..1 ─── 0..* Incidencia (atiende).','Cuadrilla 0..1 ─── 0..* Incidencia (asignada); Cuadrilla 0..* ─── 0..* Usuario (miembros).','Usuario 1 ─── 0..* Sesión; Usuario 1 ─── 0..* Aviso; Incidencia 1 ─── 0..* Aviso.','Incidencia 1 ◆─── 0..* Evento (composición: eventos embebidos).','Aviso 0..* ─── 1 Evento (event identifica history._id de la incidencia).','Incidencia 0..* ─── 1 Categoría (por código String; no referencia ObjectId).','Operaciones: responsabilidades de controladores/servicios, salvo matchPassword del modelo.','◆ composición; ─ asociación. ? indica dato opcional. No se muestran métodos CRUD implícitos.'])
im.save(p/'clases-detalladas.png')
im,d=sheet(1600);title(d,'Modelo documental de MongoDB','Los tipos son BSON. Las flechas indican referencias; history[] está embebido.')
items=[('users',['_id: ObjectId · name, email: String','password, role: String · active: Boolean']),('incidents',['_id, reportedBy: ObjectId · category: String','assignedTo, assignedTeam: ObjectId?','history[]: documento embebido · images: String[]']),('teams / categories',['teams: _id, members[]: ObjectId; name: String','categories: _id: ObjectId; code, name: String']),('sessions',['_id, user: ObjectId · refreshHash: String','expiresAt: Date · revoked: Boolean']),('notifications',['_id, user, incident, event: ObjectId','event = incidents.history._id · readAt: Date?']),('pushdevices / pushdeliveries',['device: user: ObjectId · token: String','delivery: notification, device: ObjectId','state: String · attempts: Number']),('evidence.files / evidence.chunks',['GridFS: _id, files_id: ObjectId','length, n: Number · data: Binary'])]
for i,(name,rows) in enumerate(items):box(d,70+(i%2)*1050,155+(i//2)*220,1010,200,name,rows)
footer(d,1075,['Referencias: incidents.reportedBy / assignedTo → users; assignedTeam → teams.','teams.members[] → users; sessions.user y notifications.user → users.','notifications.incident → incidents; notifications.event identifica history._id en esa incidencia.','pushdevices.user → users; pushdeliveries.notification → notifications; device → pushdevices.','images/evidence contienen referencias String a GridFS; chunks.files_id → evidence.files.','La categoría se vincula por incidents.category = categories.code; no es un ObjectId.','Los documentos history[] pertenecen a incidents: no existe una colección events independiente.'])
im.save(p/'colecciones-detalladas.png')
im,d=sheet(990);title(d,'Componentes de cochaYa!','Organización lógica en un mismo servidor; no implica microservicios.')
box(d,80,160,610,210,'Clientes',['Panel web React / Vite','Aplicación móvil React Native / Expo'])
box(d,770,160,1340,475,'API Node.js / Express',['Autenticación y sesiones  |  incidencias y catálogos','Asignaciones y responsables  |  historial embebido','Avisos internos y entregas push  |  indicadores','Validaciones, autorización y almacenamiento'])
box(d,80,470,610,210,'Persistencia',['MongoDB: colecciones','GridFS: fotografías'])
box(d,770,710,1340,160,'Servicios externos previstos',['Push: Expo / APNs / FCM, sujeto a configuración y prueba'])
footer(d,900,['Clientes → API HTTP local; API → MongoDB/GridFS; entrega push depende de servicios externos.'])
im.save(p/'componentes-detallados.png')
im,d=sheet(980);title(d,'Despliegue de demostración local','Esquema del entorno utilizado durante la demostración; no representa producción.')
box(d,80,160,1040,430,'Equipo de demostración',['Vite: servidor web de desarrollo','Node.js / Express: API local','MongoDB: proceso local y GridFS','Comunicación local: HTTP'])
box(d,1190,160,920,230,'Cliente web',['Navegador en el equipo','HTTP a Vite y API'])
box(d,1190,460,920,230,'Teléfono de prueba',['Expo Go en la misma red local','HTTP hacia la API del equipo'])
footer(d,770,['Entorno de piloto previsto: HTTPS con TLS; configuración y validación pendientes.','Red local de demostración distinta de una instalación institucional o un servicio publicado.'])
im.save(p/'despliegue-local.png')
im,d=sheet(1100);title(d,'Tablero retrospectivo del trabajo','Reconstrucción del 11/11/2026 a partir del backlog y registros fechados; no es un tablero histórico.')
cols=[('PENDIENTE',['Pruebas nativas completas','Push real y credenciales','Validación con participantes']),('VERIFICACIÓN',['Flujos físicos en iPhone','Conectividad y recuperación','Documentación de versiones']),('REGISTROS COMPLETADOS',['Integración API: 139 pruebas','Panel y cohorte controlada','Asignación y actualizaciones web'])]
for i,(name,rows) in enumerate(cols):box(d,70+i*710,170,670,380,name,rows)
footer(d,650,['Fuentes consultables: specs/backlog.md y docs/CHANGELOG.md.','16/10: medición de rendimiento; 17/10: 139 comprobaciones de integración.','03/11: ejecución de API y cohorte; 09/11: mejoras de asignación y sincronización.','Estas fechas documentan cambios y pruebas; no prueban reuniones ni sprints de dos semanas.'])
im.save(p/'tablero-retrospectivo.png')
im=Image.open(p/'clases-detalladas.png');im.crop((0,0,2200,1735)).save(p/'clases-detalladas.png')
im=Image.open(p/'colecciones-detalladas.png');im.crop((0,0,2200,1400)).save(p/'colecciones-detalladas.png')
im,d=sheet(1600);title(d,'Relaciones entre clases','Asociaciones del dominio y composición de los eventos embebidos.')
relations=[('Usuario','1','0..*','Incidencia','reporta',False),('Usuario','0..1','0..*','Incidencia','atiende',False),('Cuadrilla','0..1','0..*','Incidencia','se asigna',False),('Cuadrilla','0..*','0..*','Usuario','integra',False),('Usuario','1','0..*','Sesión','posee',False),('Usuario','1','0..*','Aviso','recibe',False),('Incidencia','1','0..*','Evento','contiene',True),('Incidencia','1','0..*','Aviso','origina',False),('Evento','1','0..*','Aviso','identifica',False),('Categoría','1','0..*','Incidencia','clasifica por código',False)]
for i,(a,ma,mb,b,desc,composite) in enumerate(relations):
 y=155+i*125
 for x,label in [(75,a),(1580,b)]:
  d.rounded_rectangle((x,y,x+540,y+78),radius=9,fill=light,outline=line,width=3);d.text((x+22,y+20),label,font=B(30),fill=ink)
 d.line((615,y+39,1580,y+39),fill=ink,width=4)
 if composite:d.polygon([(615,y+39),(636,y+26),(657,y+39),(636,y+52)],fill=ink)
 d.text((670,y+3),ma,font=B(26),fill=ink);d.text((1480,y+3),mb,font=B(26),fill=ink);d.text((910,y-4),desc,font=F(26),fill=ink)
footer(d,1450,['◆ composición; línea: asociación. Un aviso identifica un evento embebido de su incidencia.','Las operaciones se representan como responsabilidades del dominio implementadas en servicios.'])
im.save(p/'clases-relaciones.png')
# Dos láminas para que los atributos y operaciones se lean al imprimir.
def class_page(part, classes):
 im=Image.new('RGB',(1650,1370),'white');d=ImageDraw.Draw(im)
 d.text((60,30),'Clases del dominio · '+part,font=B(43),fill=ink)
 d.text((60,90),'Tipos BSON y responsabilidades de los servicios',font=F(28),fill='#42566b')
 for i,(name,rows) in enumerate(classes):
  y=155+i*290;d.rounded_rectangle((60,y,1590,y+265),radius=10,fill='white',outline=line,width=3)
  d.rectangle((60,y,1590,y+55),fill=light);d.text((80,y+9),name,font=B(31),fill=ink)
  for j,row in enumerate(rows):d.text((80,y+70+j*38),row,font=F(30),fill=ink)
 return im
class_page('atributos y operaciones (1/2)',classes[:4]).save(p/'clases-parte-1.png')
class_page('atributos y operaciones (2/2)',classes[4:]).save(p/'clases-parte-2.png')
# Conectores explícitos entre los componentes; líneas representan comunicación lógica.
im=Image.open(p/'componentes-detallados.png');d=ImageDraw.Draw(im)
d.line((690,260,770,260),fill=ink,width=5);d.polygon([(770,260),(750,250),(750,270)],fill=ink)
d.line((770,550,690,550),fill=ink,width=5);d.polygon([(690,550),(710,540),(710,560)],fill=ink)
d.line((1460,635,1460,710),fill=ink,width=5);d.polygon([(1460,710),(1450,690),(1470,690)],fill=ink)
im.save(p/'componentes-detallados.png')
im=Image.open(p/'despliegue-local.png');d=ImageDraw.Draw(im)
for y in (285,545):
 d.line((1120,y,1190,y),fill=ink,width=5);d.polygon([(1120,y),(1140,y-10),(1140,y+10)],fill=ink)
im.save(p/'despliegue-local.png')
