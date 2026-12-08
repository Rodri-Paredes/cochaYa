from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
p=Path('docs/evidencias/2026-11-11-gestion/colecciones-relaciones.png')
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
B=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
im=Image.new('RGB',(2200,1450),'white');d=ImageDraw.Draw(im);ink='#18314c';blue='#e8f1f9';tan='#fff2d6'
d.text((50,20),'Referencias y documentos embebidos en MongoDB',font=B(40),fill=ink)
d.text((50,75),'Campos relevantes con tipos BSON y relaciones según los modelos Mongoose.',font=F(25),fill=ink)
def box(x,y,title,rows):
 d.rectangle((x,y,x+540,y+185),fill='white',outline=ink,width=3);d.rectangle((x,y,x+540,y+48),fill=blue)
 d.text((x+15,y+7),title,font=B(28),fill=ink)
 for i,t in enumerate(rows):d.text((x+15,y+62+i*34),t,font=F(24),fill=ink)
box(65,180,'sessions',['user: ObjectId','refreshHash: String','expiresAt: Date'])
box(65,580,'users',['_id: ObjectId','name, email, role: String','active: Boolean'])
box(65,980,'teams',['_id: ObjectId','members: ObjectId[]','name: String'])
box(830,180,'categories',['code: String','name: String','active: Boolean'])
box(830,580,'incidents',['reportedBy, assignedTo: ObjectId','assignedTeam: ObjectId; category: String'])
d.rectangle((845,710,1355,755),fill=tan,outline=ink,width=2);d.text((860,718),'history[]: documentos embebidos',font=F(23),fill=ink)
box(830,980,'evidence.files / chunks',['_id, files_id: ObjectId','datos binarios por fragmentos'])
box(1595,180,'pushdevices',['user: ObjectId','token: String','active: Boolean'])
box(1595,580,'notifications',['user, incident, event: ObjectId','event identifica history._id'])
box(1595,980,'pushdeliveries',['notification, device: ObjectId','state: String · attempts: Number'])
def conn(points,label,x,y):
 d.line(points,fill=ink,width=4,joint='curve');d.text((x,y),label,font=F(23),fill=ink)
 # La punta se ubica en el último extremo: referencia hacia la entidad destino.
 a,b=points[-2:];dx=b[0]-a[0];dy=b[1]-a[1]
 if abs(dx)>abs(dy):
  direction=1 if dx>0 else -1;d.polygon([(b[0],b[1]),(b[0]-direction*16,b[1]-9),(b[0]-direction*16,b[1]+9)],fill=ink)
 else:
  direction=1 if dy>0 else -1;d.polygon([(b[0],b[1]),(b[0]-9,b[1]-direction*16),(b[0]+9,b[1]-direction*16)],fill=ink)
conn([(335,365),(335,580)],'user',350,455)
conn([(335,980),(335,765)],'members[]',350,845)
conn([(830,665),(605,665)],'usuario',650,630)
conn([(900,765),(900,870),(500,870),(500,980)],'assignedTeam',620,835)
conn([(1100,580),(1100,365)],'category = code',1115,455)
conn([(1100,765),(1100,980)],'images / evidence',1115,845)
conn([(1595,665),(1370,665)],'incident / event',1380,630)
conn([(1860,980),(1860,765)],'notification',1875,845)
conn([(2070,1070),(2140,1070),(2140,270),(2135,270)],'device',2070,900)
# Referencia user de dispositivo, conducida por fuera de los cuadros.
conn([(1860,180),(1860,135),(30,135),(30,670),(65,670)],'user',1350,103)
d.text((55,1260),'Línea con flecha: referencia hacia otra colección; el código de categoría es una vinculación lógica.',font=F(27),fill=ink)
d.text((55,1300),'Recuadro interior: history[]; notifications.event guarda el _id de uno de esos eventos.',font=F(27),fill=ink)
d.text((55,1340),'notifications.user refiere a users. La entrega push real requiere configuración externa.',font=F(27),fill=ink)
im.save(p)
