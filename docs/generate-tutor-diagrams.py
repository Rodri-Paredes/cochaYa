from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import textwrap, math
out=Path('docs/evidencias/2026-11-03-tutor/diagramas');out.mkdir(parents=True,exist_ok=True)
font='/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf';bold='/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf'
F=ImageFont.truetype(font,27);B=ImageFont.truetype(bold,30);S=ImageFont.truetype(font,23)
def canvas(w=1500,h=1050):
 im=Image.new('RGB',(w,h),'white');return im,ImageDraw.Draw(im)
def box(d,xy,title,body='',fill='#f5f7fa'):
 x,y,x2,y2=xy;d.rounded_rectangle(xy,8,fill=fill,outline='#273b51',width=3);d.text((x+16,y+12),title,font=B,fill='#13273d');yy=y+52
 for line in body.split('\n'):
  for bit in textwrap.wrap(line,width=max(12,int((x2-x)/15))):d.text((x+16,yy),bit,font=F,fill='#202d39');yy+=33
 return yy
def arrow(d,a,b,label=None):
 d.line((a,b),fill='#26394e',width=3);angle=math.atan2(b[1]-a[1],b[0]-a[0]);L=14
 pts=[b,(b[0]-L*math.cos(angle-.5),b[1]-L*math.sin(angle-.5)),(b[0]-L*math.cos(angle+.5),b[1]-L*math.sin(angle+.5))];d.polygon(pts,fill='#26394e')
 if label:d.text(((a[0]+b[0])//2+6,(a[1]+b[1])//2-30),label,font=S,fill='#26394e',stroke_width=3,stroke_fill='white')
def save(im,name):im.save(out/(name+'.png'),optimize=True)
# Estructura de clases de dominio, referencias y objetos embebidos.
im,d=canvas();box(d,(40,40,470,245),'Usuario','_id, nombre, correo\nrol, activo\ncontraseña bcrypt');box(d,(540,40,990,300),'Incidencia','_id, título, categoría\nestado, prioridad, ubicación\nreportante, responsable, cuadrilla\nhistorial [eventos], fotografías');box(d,(1060,40,1460,245),'Cuadrilla','_id, nombre, activa\nintegrantes: Usuario[]');box(d,(40,455,470,650),'Categoría','código, nombre, activa');box(d,(540,455,990,700),'Evento embebido','tipo, estado, observación\nautor, fecha, evidencia[]');box(d,(1060,455,1460,650),'Aviso','usuario, incidencia, evento\ntítulo, estado de lectura');box(d,(280,825,700,1000),'Sesión','usuario, hash de renovación\nvencimiento, revocación');box(d,(810,825,1230,1000),'Archivo GridFS','identificador, MIME, bytes\nreferenciado desde incidencia');arrow(d,(470,135),(540,135));arrow(d,(1060,135),(990,135));arrow(d,(470,540),(540,270));arrow(d,(765,300),(765,455));arrow(d,(990,560),(1060,560));arrow(d,(900,700),(990,825));save(im,'clases')
# Componentes
im,d=canvas();box(d,(40,130,380,340),'Cliente web','React + Leaflet\nciudadano y gestión');box(d,(40,570,380,780),'Cliente móvil','Expo / React Native\nciudadano y técnico');box(d,(530,185,1010,740),'API Express','autenticación y permisos\nincidencias y validaciones\ncatálogos y asignación\navisos e indicadores\nmoderación fotográfica');box(d,(1170,180,1460,380),'MongoDB','documentos\nGridFS');box(d,(1170,550,1460,750),'Notificaciones push','Expo / APNs / FCM\nconfiguración pendiente');arrow(d,(380,230),(530,300));arrow(d,(380,675),(530,620));arrow(d,(1010,280),(1170,280));arrow(d,(1010,650),(1170,650));d.text((45,940),'Los clientes consultan las teselas de OpenStreetMap por separado.',font=F,fill='#13273d');save(im,'componentes')
# Despliegue
im,d=canvas();box(d,(40,150,435,420),'Navegador','cliente web\nen equipo o teléfono');box(d,(40,610,435,870),'Teléfono','Expo Go o compilación\nde desarrollo');box(d,(540,280,1020,710),'Equipo de demostración','Vite y API Node.js\nMongoDB y GridFS locales\ncomunicación por red local');box(d,(1130,110,1460,370),'Cartografía','servidor de teselas\nOpenStreetMap');box(d,(1130,650,1460,900),'Push previsto','Expo / APNs / FCM\naún sin configuración real');arrow(d,(435,285),(540,410),'HTTP');arrow(d,(435,740),(540,580),'HTTP');arrow(d,(435,210),(1130,200),'teselas');arrow(d,(1020,600),(1130,725),'futuro');save(im,'despliegue')
# Colecciones
im,d=canvas();box(d,(70,70,570,310),'users','_id, name, email, role\nactive, password (hash)');box(d,(660,70,1430,425),'incidents','_id, title, category, status, priority\nreportedBy → users; assignedTo → users\nassignedTeam → teams; duplicateOf → incidents\nlocation: Point; images[] → GridFS\nhistory[] embebido: evento, actor, fecha');box(d,(70,440,570,635),'teams','_id, name, active\nmembers[] → users');box(d,(660,500,1030,715),'notifications','user → users\nincident → incidents\nevent, readAt');box(d,(1080,500,1430,715),'categories','code, name, active');box(d,(70,780,570,970),'sessions','user → users, refreshHash\nexpiresAt, revoked');box(d,(660,795,1430,970),'evidence.files / evidence.chunks','archivos y fragmentos GridFS; referencia en images[]');arrow(d,(660,175),(570,175));arrow(d,(660,285),(570,530));arrow(d,(850,500),(850,425));arrow(d,(1240,425),(1240,500));d.line([(70,860),(25,860),(25,190),(70,190)],fill='#26394e',width=3);arrow(d,(1430,300),(1480,300));d.line([(1480,300),(1480,880)],fill='#26394e',width=3);arrow(d,(1480,880),(1430,880));save(im,'colecciones')
# Actividades: decisiones expresas; ramas alternativas explicadas dentro de la figura.
def activity(name,steps):
 im,d=canvas(1400,1580);center=630;d.ellipse((610,20,650,60),fill='#13273d');arrow(d,(center,60),(center,80))
 box(d,(180,80,1080,210),*steps[0]);arrow(d,(center,210),(center,250));box(d,(180,250,1080,380),*steps[1]);arrow(d,(center,380),(center,410))
 questions={'actividad-general':('¿Se atenderá?','Rechazo o duplicado'), 'actividad-registro':('¿Datos válidos?','Corregir o consultar'), 'actividad-asignacion':('¿Asignación válida?','Corregir o recargar'), 'actividad-atencion':('¿Acceso permitido?','Denegar acceso')}
 question,alternative=questions[name];d.polygon([(630,410),(810,475),(630,540),(450,475)],fill='white',outline='#273b51',width=3);bounds=d.textbbox((0,0),question,font=F);d.text((630-(bounds[2]-bounds[0])/2,459),question,font=F,fill='#13273d')
 arrow(d,(810,475),(1000,475));d.text((845,438),'No',font=S,fill='#13273d');box(d,(1000,405,1370,535),'Alternativa',alternative);arrow(d,(1185,535),(1185,575));d.ellipse((1165,575,1205,615),outline='#13273d',width=3);d.ellipse((1174,584,1196,606),fill='#13273d');arrow(d,(630,540),(630,575));d.text((650,545),'Sí',font=S,fill='#13273d')
 y=575
 for i,item in enumerate(steps[2:]):
  box(d,(180,y,1080,y+145),*item)
  if i<len(steps[2:])-1:arrow(d,(630,y+145),(630,y+190))
  y+=190
 arrow(d,(630,y-45),(630,y-10));d.ellipse((607,y-10,653,y+36),outline='#13273d',width=3);d.ellipse((616,y-1,644,y+27),fill='#13273d');save(im,name)
activity('actividad-general',[('1. Registro ciudadano','Datos, fotos y punto dentro de cobertura'),('2. Revisión administrativa','Decisión: atender, rechazar o marcar duplicado'),('3. Asignación','Responsable y cuadrilla; estado continúa recibido'),('4. Atención técnica','Iniciar, registrar avance y finalizar con evidencia'),('5. Validación administrativa','Cerrar con motivo; ciudadano consulta historial')])
activity('actividad-registro',[('1. Captura','Título, descripción, categoría y fotografía'),('2. Ubicación','Confirmar punto y consultar coincidencias'),('3. Decisión del ciudadano','Si es diferente, enviar; si no, consultar'),('4. Validación de API','Error: conservar datos y permitir corrección'),('5. Guardado','Persistir reporte, fotografía e historial inicial')])
activity('actividad-asignacion',[('1. Revisar caso','Administrador consulta datos y posibles coincidencias'),('2. Decidir','Rechazo o duplicado: motivo y fin; atender: continuar'),('3. Seleccionar responsable','Técnico activo; cuadrilla activa opcional'),('4. Validar versión','Si existe conflicto, recargar; no sobrescribir'),('5. Guardar asignación','Mantiene recibido; se registra evento y avisos')])
activity('actividad-atencion',[('1. Abrir tarea asignada','Técnico autorizado consulta detalle'),('2. Iniciar','Recibido pasa a en proceso'),('3. Registrar avances','Observación y evidencia opcional'),('4. Finalizar técnicamente','Observación y fotografía obligatorias'),('5. Validar cierre','Administrador confirma cierre con motivo')])
# Secuencias compactas: cada mensaje refleja una ruta o acción real.
def sequence(name,lanes,msgs):
 im,d=canvas(1500,1100);xs=[130,530,940,1350]
 for x,label in zip(xs,lanes):
  box(d,(x-115,30,x+115,112),label,'',fill='#fff');d.line((x,112,x,1050),fill='#778493',width=2)
 y=165
 for src,dst,label in msgs:
  if src==dst:
   x=xs[src];d.line([(x,y),(x+170,y),(x+170,y+35)],fill='#26394e',width=3);arrow(d,(x+170,y+35),(x,y+35));d.text((x+8,y-33),label,font=F,fill='#12243a')
  else:
   arrow(d,(xs[src],y),(xs[dst],y));tw=d.textbbox((0,0),label,font=F)[2];d.text(((xs[src]+xs[dst]-tw)//2,y-36),label,font=F,fill='#12243a')
  y+=95
 save(im,name)
sequence('secuencia-autenticacion',['Usuario','Cliente','API','MongoDB'],[(0,1,'Correo y contraseña'),(1,2,'POST /api/auth/login'),(2,3,'Buscar cuenta activa'),(3,2,'Hash bcrypt'),(2,3,'Crear sesión'),(2,1,'JWT y token de renovación'),(1,0,'Acceso según rol')])
sequence('secuencia-registro',['Ciudadano','Cliente','API','MongoDB'],[(0,1,'Datos, foto y ubicación'),(1,2,'POST /api/incidents'),(2,2,'Validar y analizar imagen'),(2,3,'Guardar GridFS y reporte'),(3,2,'Identificador y evento inicial'),(2,1,'201: reporte recibido'),(1,0,'Confirmación')])
sequence('secuencia-asignacion',['Administrador','Cliente','API','MongoDB'],[(0,1,'Seleccionar responsable'),(1,2,'PUT /api/incidents/:id'),(2,3,'Verificar cuenta, cuadrilla y versión'),(3,2,'Datos válidos'),(2,3,'Guardar asignación e historial'),(2,1,'200: estado sigue pending'),(1,0,'Asignación registrada')])
sequence('secuencia-atencion',['Técnico','Cliente','API','MongoDB'],[(0,1,'Iniciar atención'),(1,2,'PUT status: in_progress'),(2,3,'Verificar asignación; guardar'),(0,1,'Registrar avance'),(1,2,'PUT note y evidencia opcional'),(0,1,'Finalizar con foto y nota'),(1,2,'PUT status: resolved'),(2,3,'Guardar evento y GridFS'),(2,1,'Confirmar finalización')])
sequence('secuencia-avisos',['Actor','Cliente','API','MongoDB'],[(0,1,'Consultar avisos'),(1,2,'GET /api/notifications'),(2,3,'Buscar avisos propios'),(3,2,'Avisos y no leídos'),(2,1,'200: lista paginada'),(0,1,'Marcar como leído'),(1,2,'PUT /api/notifications/:id/read'),(2,3,'Actualizar readAt')])
sequence('secuencia-decisiones',['Administrador','Cliente','API','MongoDB'],[(0,1,'Rechazar o identificar duplicado'),(1,2,'PUT status y motivo'),(2,3,'Validar caso principal si duplicado'),(2,3,'Guardar decisión e historial'),(2,1,'200 o error 400/409'),(0,1,'Consultar indicadores'),(1,2,'GET /api/admin/dashboard'),(2,3,'Agregar estados y categorías'),(2,1,'200: conteos y promedios')])
# Ciclo de estados.
im,d=canvas(1600,950);box(d,(40,150,340,305),'Recibido','pending');box(d,(440,150,750,305),'En proceso','in_progress');box(d,(850,150,1160,305),'Finalizado','resolved');box(d,(1260,150,1560,305),'Cierre validado','closed');box(d,(180,570,490,740),'Rechazado','rejected');box(d,(630,570,940,740),'Duplicado','duplicate');arrow(d,(340,225),(440,225));arrow(d,(750,225),(850,225));arrow(d,(1160,225),(1260,225));arrow(d,(220,305),(310,570));arrow(d,(300,305),(720,570));d.text((45,20),'Asignar o reasignar conserva el estado y agrega un evento al historial.',font=B,fill='#13273d');d.text((60,800),'El técnico inicia y finaliza; administración rechaza, vincula duplicados y valida el cierre.',font=F,fill='#13273d');d.text((60,850),'Los avances se registran en proceso y no representan un estado nuevo.',font=F,fill='#13273d');save(im,'estados')
print('Diagramas generados en',out)
sequence('secuencia-cierre',['Administrador','Cliente','API','MongoDB'],[(0,1,'Revisar finalización técnica'),(1,2,'PUT status: closed y motivo'),(2,3,'Verificar estado y versión'),(2,3,'Guardar cierre e historial'),(3,2,'Caso actualizado'),(2,1,'200: cierre validado'),(1,0,'Confirmación')])
sequence('secuencia-rechazo',['Administrador','Cliente','API','MongoDB'],[(0,1,'Seleccionar rechazo'),(1,2,'PUT status: rejected y motivo'),(2,3,'Comprobar caso recibido'),(2,3,'Guardar decisión e historial'),(2,1,'200 o error 400/409'),(1,0,'Mostrar resultado')])
sequence('secuencia-duplicado',['Administrador','Cliente','API','MongoDB'],[(0,1,'Elegir caso principal'),(1,2,'PUT status: duplicate y motivo'),(2,3,'Verificar categoría y estado activo'),(2,3,'Guardar referencia e historial'),(2,1,'200 o error 400/409'),(1,0,'Mostrar resultado')])
sequence('secuencia-indicadores',['Administrador','Cliente','API','MongoDB'],[(0,1,'Seleccionar período y filtros'),(1,2,'GET /api/admin/dashboard'),(2,3,'Agrupar estados, categorías y tiempos'),(3,2,'Resultados agregados'),(2,1,'200: indicadores JSON'),(1,0,'Mostrar tarjetas y gráfico')])
