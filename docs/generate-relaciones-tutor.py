from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
p=Path('docs/evidencias/2026-11-11-gestion/relaciones-dominio.png')
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
B=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
im=Image.new('RGB',(2000,1540),'white');d=ImageDraw.Draw(im);ink='#182b42';blue='#e9f0f8'
d.text((70,30),'Relaciones entre las clases del dominio',font=B(42),fill=ink)
d.text((70,90),'Cada rectángulo representa una clase; multiplicidades junto a los extremos.',font=F(28),fill=ink)
def node(x,y,w,h,name):
 d.rectangle((x,y,x+w,y+h),fill=blue,outline=ink,width=3);d.text((x+25,y+28),name,font=B(38),fill=ink)
node(110,210,480,120,'Usuario');node(110,660,480,120,'Sesión');node(110,1100,480,120,'Cuadrilla')
node(780,660,440,120,'Incidencia');node(1430,210,480,120,'Categoría');node(1430,660,480,120,'Evento de historial');node(1430,1100,480,120,'Aviso')
def line(pts):d.line(pts,fill=ink,width=4,joint='curve')
def txt(x,y,s):d.text((x,y),s,font=F(28),fill=ink)
# Usuario a sesión
line([(320,330),(320,660)]);txt(260,345,'1');txt(248,620,'0..*');txt(335,475,'posee')
# Usuario a incidencia, ruta por arriba
line([(525,330),(525,490),(890,490),(890,660)]);txt(535,345,'1');txt(900,620,'0..*');txt(625,447,'reporta')
# Responsable técnico opcional y usuario destinatario de avisos
line([(590,270),(690,270),(690,720),(780,720)]);txt(598,230,'0..1');txt(700,680,'0..*');txt(600,550,'atiende')
line([(500,210),(500,160),(1960,160),(1960,1160),(1910,1160)]);txt(510,175,'1');txt(1820,1170,'0..*');txt(1050,165,'recibe aviso')
# Cuadrilla a incidencia, ruta por debajo
line([(560,1100),(560,970),(870,970),(870,780)]);txt(570,1060,'0..1');txt(875,793,'0..*');txt(600,925,'se asigna')
# Integración entre cuadrillas y usuarios
line([(110,1160),(55,1160),(55,270),(110,270)]);txt(62,1060,'0..*');txt(62,300,'0..*');txt(62,870,'miembros')
# Categoría a incidencia
line([(1500,330),(1500,490),(1080,490),(1080,660)]);txt(1510,345,'1');txt(1090,620,'0..*');txt(1180,447,'código')
# Composición de historial
line([(1220,720),(1430,720)]);d.polygon([(1220,720),(1240,708),(1260,720),(1240,732)],fill=ink);txt(1250,675,'1');txt(1360,675,'0..*')
# Incidencia a aviso
line([(1100,780),(1100,970),(1580,970),(1580,1100)]);txt(1110,793,'1');txt(1590,1060,'0..*');txt(1250,925,'origina')
# Evento identificado por aviso
line([(1780,780),(1780,1100)]);txt(1790,793,'1');txt(1790,1060,'0..*');txt(1600,880,'identifica')
d.text((70,1320),'◆ composición (el historial está embebido en la incidencia).',font=F(30),fill=ink)
d.text((70,1370),'Línea: asociación. La categoría se vincula por código, no por ObjectId.',font=F(30),fill=ink)
d.text((70,1420),'Atributos y responsabilidades: láminas anteriores de la figura 2.5.',font=F(30),fill=ink)
im.save(p)
