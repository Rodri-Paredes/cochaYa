"""Reconstruye la defensa privada en PDF con evidencia real del repositorio."""

from pathlib import Path
from io import BytesIO
import math
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).resolve().parent / "cochaYa_Defensa_Corregida_07-12-2026.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)

pdfmetrics.registerFont(TTFont("Noto", "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"))
pdfmetrics.registerFont(TTFont("NotoBold", "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"))

W, H = 960, 540
NAVY = HexColor("#10263B")
BLUE = HexColor("#1769E8")
MINT = HexColor("#079D83")
ORANGE = HexColor("#ED794E")
INK = HexColor("#172B40")
MUTED = HexColor("#586E82")
BG = HexColor("#F6F8FB")
PALE = HexColor("#E8F0FA")
WHITE = HexColor("#FFFFFF")
RULE = HexColor("#DCE4EC")

IMG = {
    "logo": ROOT / "docs/entrega/practica-profesional/logo-univalle.png",
    "map": ROOT / "docs/evidencias/2026-12-03-cp157/definitivo/1366-publico-mapa.png",
    "citizen": ROOT / "docs/evidencias/2026-12-03-cp157/definitivo/1366-ciudadano-dashboard.png",
    "admin": ROOT / "docs/evidencias/2026-12-03-cp157/definitivo/1366-admin-admin.png",
    "mobile": ROOT / "docs/evidencias/2026-11-11-iphone/reporte-recibido.png",
    "board": ROOT / "docs/evidencias/2026-11-13-tablero/github-tablero-34.jpg",
    "task": ROOT / "docs/evidencias/2026-11-13-tablero/github-tarea-registro.jpg",
    "api": ROOT / "docs/evidencias/2026-11-11-tutor/api-04.png",
    "api_security": ROOT / "docs/evidencias/2026-11-03-tutor/api-07.png",
    "dashboard": ROOT / "docs/evidencias/2026-12-03-cp157/definitivo/1366-admin-analytics.png",
    "react_logo": ROOT / "docs/entrega/defensa-revision-06-12/assets/react.png",
    "expo_logo": ROOT / "docs/entrega/defensa-revision-06-12/assets/expo.png",
    "node_logo": ROOT / "docs/entrega/defensa-revision-06-12/assets/node.png",
    "mongodb_logo": ROOT / "docs/entrega/defensa-revision-06-12/assets/mongodb.png",
}
BUILD = OUT.parent / ".build"
BUILD.mkdir(exist_ok=True)
def source_crop(key, box, name):
    dest = BUILD / name
    Image.open(IMG[key]).crop(box).save(dest)
    return dest
BOARD_CROP = source_crop("board", (0, 210, 1120, 580), "board-columns.png")
TASK_CROP = source_crop("task", (145, 205, 1265, 535), "task-criterion-status.png")
API_ADVANCE = source_crop("api", (26, 111, 1070, 543), "api-advance.png")
API_SECURITY = source_crop("api_security", (25, 111, 1073, 409), "api-security-403.png")
MAP_CROP = source_crop("map", (200, 205, 880, 855), "map-cover.png")

c = canvas.Canvas(str(OUT), pagesize=(W, H), pageCompression=1)
c.setTitle("Sistema multiplataforma con geolocalización para la gestión y monitoreo del mantenimiento de áreas públicas en el municipio de Cochabamba")
c.setAuthor("Angel Rodrigo Reyes Paredes")
page = 0


def rect(x, y, w, h, fill, stroke=None, radius=0, sw=1):
    c.setFillColor(fill)
    c.setStrokeColor(stroke or fill)
    c.setLineWidth(sw)
    if radius:
        c.roundRect(x, y, w, h, radius, fill=1, stroke=int(stroke is not None))
    else:
        c.rect(x, y, w, h, fill=1, stroke=int(stroke is not None))


def text(x, y, value, size=20, color=INK, bold=False, align="left"):
    c.setFillColor(color)
    c.setFont("NotoBold" if bold else "Noto", size)
    if align == "center":
        c.drawCentredString(x, y, value)
    elif align == "right":
        c.drawRightString(x, y, value)
    else:
        c.drawString(x, y, value)


def wrap(value, width, size=20, bold=False):
    face = "NotoBold" if bold else "Noto"
    lines = []
    for paragraph in value.split("\n"):
        if not paragraph:
            lines.append("")
            continue
        line = ""
        for word in paragraph.split():
            trial = (line + " " + word).strip()
            if line and pdfmetrics.stringWidth(trial, face, size) > width:
                lines.append(line)
                line = word
            else:
                line = trial
        lines.append(line)
    return lines


def para(x, y, width, value, size=19, leading=None, color=INK, bold=False, max_lines=None):
    leading = leading or size * 1.4
    lines = wrap(value, width, size, bold)
    if max_lines and len(lines) > max_lines:
        raise ValueError(f"Text too long for slide {page}: {value[:70]} ({len(lines)} lines)")
    for line in lines:
        text(x, y, line, size, color, bold)
        y -= leading
    return y


def picture(path, x, y, w, h, crop=False):
    path = Path(path)
    im = Image.open(path)
    if im.mode == "RGBA":
        background = Image.new("RGB", im.size, (16, 38, 59))
        background.paste(im, mask=im.getchannel("A"))
        im = background
    else:
        im = im.convert("RGB")
    iw, ih = im.size
    if crop:
        scale = max(w / iw, h / ih)
        nw, nh = iw * scale, ih * scale
        px, py = x + (w - nw) / 2, y + (h - nh) / 2
        c.saveState()
        clip = c.beginPath()
        clip.rect(x, y, w, h)
        c.clipPath(clip, stroke=0, fill=0)
        c.drawImage(ImageReader(im), px, py, nw, nh)
        c.restoreState()
    else:
        scale = min(w / iw, h / ih)
        nw, nh = iw * scale, ih * scale
        c.drawImage(ImageReader(im), x + (w - nw) / 2, y + (h - nh) / 2, nw, nh)


def line(x1, y1, x2, y2, color=RULE, sw=2):
    c.setStrokeColor(color)
    c.setLineWidth(sw)
    c.line(x1, y1, x2, y2)


def arrow(x1, y1, x2, y2, color=BLUE, sw=2):
    line(x1, y1, x2, y2, color, sw)
    angle = math.atan2(y2 - y1, x2 - x1)
    L = 9
    p = c.beginPath()
    p.moveTo(x2, y2)
    p.lineTo(x2 - L * math.cos(angle - .55), y2 - L * math.sin(angle - .55))
    p.lineTo(x2 - L * math.cos(angle + .55), y2 - L * math.sin(angle + .55))
    p.close()
    c.setFillColor(color)
    c.drawPath(p, fill=1, stroke=0)


def base(section, title, subtitle=None, dark=False):
    global page
    page += 1
    rect(0, 0, W, H, NAVY if dark else BG)
    if dark:
        text(54, 489, section.upper(), 13, HexColor("#9DC4FF"), True)
        para(54, 423, 842, title, 35, 47, WHITE, True)
        if subtitle:
            para(55, 260, 820, subtitle, 20, 31, HexColor("#CAD7E5"))
    else:
        text(54, 493, section.upper(), 12, BLUE, True)
        title_lines = wrap(title, 850, 30, True)
        para(54, 444, 850, title, 30, 39, NAVY, True, 2)
        if subtitle:
            para(55, 408, 840, subtitle, 15, 21, MUTED, False, 2)
        divider_y = 390 if subtitle else 410 - 39 * (len(title_lines) - 1)
        line(54, divider_y, 906, divider_y, RULE, 1)
        text(54, 23, "cochaYa!  ·  Defensa privada", 10, MUTED)
        text(906, 23, f"{page:02}", 10, MUTED, align="right")
    return page


def end():
    c.showPage()


def section(number, title, caption):
    base(f"Capítulo {number}", title, caption, True)
    rect(54, 310, 62, 7, MINT)
    text(850, 70, f"{page:02}", 13, HexColor("#9DC4FF"), align="right")
    end()


def tag(x, y, value, color=BLUE):
    text(x, y, value.upper(), 13, color, True)


def node(x, y, w, h, title, body="", fill=WHITE, border=RULE, title_size=18, body_size=13):
    rect(x, y, w, h, fill, border, 10, 1)
    text(x + 15, y + h - 31, title, title_size, NAVY, True)
    if body:
        para(x + 15, y + h - 57, w - 30, body, body_size, body_size * 1.35, MUTED)


# 01 - Portada
page += 1
rect(0, 0, W, H, NAVY)
picture(MAP_CROP, 650, 0, 310, 540, True)
rect(630, 0, 20, 540, BLUE)
picture(IMG["logo"], 54, 398, 86, 86)
text(155, 454, "UNIVERSIDAD PRIVADA DEL VALLE", 17, WHITE, True)
text(155, 427, "Proyecto de grado · Defensa privada", 14, HexColor("#BFD2E5"))
para(54, 348, 550, "Sistema multiplataforma con geolocalización para la gestión y monitoreo del mantenimiento de áreas públicas en el municipio de Cochabamba", 26, 40, WHITE, True, max_lines=4)
text(54, 118, "Angel Rodrigo Reyes Paredes", 17, WHITE, True)
text(54, 88, "Tutor: Ing. Christian Max Montaño Salvatierra", 13, HexColor("#C7D8E8"))
text(54, 50, "Cochabamba, Bolivia · 2026", 12, HexColor("#C7D8E8"))
end()

# 02 - Agenda, sin tarjetas
base("Ruta de la defensa", "De la necesidad urbana a una solución comprobable")
agenda = [
    ("01", "Problema y objetivos", "Qué se busca resolver"),
    ("02", "Fundamentos", "Tecnología y método"),
    ("03", "Ingeniería", "Clases, arquitectura y datos"),
    ("04", "Pruebas", "Evidencia y alcance real"),
    ("05", "Costos", "Método y presupuesto"),
    ("06", "Cierre", "Resultados y evolución"),
]
for i, (n, title, sub) in enumerate(agenda):
    col, row = i % 2, i // 2
    x, y = 55 + col * 438, 338 - row * 103
    text(x, y, n, 32, BLUE, True)
    text(x + 70, y + 3, title, 19, NAVY, True)
    text(x + 70, y - 24, sub, 13, MUTED)
    line(x, y - 40, x + 398, y - 40)
end()

# 03 - Introducción con captura real
base("Marco introductorio", "Un reporte urbano necesita ubicación y seguimiento")
para(55, 340, 385, "Los avisos dispersos dificultan saber dónde ocurrió un problema y quién debe atenderlo.", 22, 32, NAVY, True)
para(55, 207, 390, "cochaYa! conecta el reporte ciudadano con la revisión administrativa y el trabajo técnico en una misma secuencia.", 17, 26, MUTED)
picture(IMG["citizen"], 470, 75, 430, 278, True)
text(472, 59, "Captura web real, 03/12/2026", 10, MUTED)
end()

# 04 - Problema como red causal
base("Marco introductorio", "El problema está en la coordinación del reporte")
rect(349, 196, 260, 98, NAVY, radius=10)
para(374, 258, 212, "Atención urbana sin seguimiento compartido", 20, 27, WHITE, True)
factors = [
    (55, 302, "Canales dispersos", "El aviso llega por vías separadas"),
    (654, 302, "Lugar impreciso", "No siempre se confirma el punto"),
    (55, 106, "Estado opaco", "El ciudadano debe volver a preguntar"),
    (654, 106, "Asignación difícil", "No se ve quién atiende"),
]
for x, y, t, b in factors:
    text(x, y + 40, t, 19, BLUE, True)
    para(x, y + 12, 250, b, 14, 21, MUTED)
    line(x, y - 2, x + 250, y - 2, RULE)
arrow(306, 326, 349, 260)
arrow(654, 326, 610, 260)
arrow(306, 140, 349, 228)
arrow(654, 140, 610, 228)
end()

# 05 - Árbol del problema
base("Marco introductorio", "Causas, problema central y efectos")
for x, t in [(88, "Reportes en varios canales"), (374, "Ubicación sin validar"), (666, "Estados sin consulta")]:
    text(x, 324, t, 16, MUTED, True)
    line(x + 90, 312, 480, 263, RULE, 1)
rect(262, 189, 436, 74, NAVY, radius=8)
text(480, 228, "Gestión fragmentada de incidencias", 20, WHITE, True, "center")
arrow(480, 188, 480, 145, ORANGE, 3)
text(480, 117, "Seguimiento incierto y coordinación tardía", 20, ORANGE, True, "center")
end()

# 06 - Pregunta
base("Formulación del problema", "¿Cómo mejorar el reporte y el seguimiento de incidencias urbanas?", "Para fortalecer la interacción entre ciudadanía y entidades responsables en Cochabamba.", True)
end()

# 07 - Justificación técnica
base("Justificación técnica", "Una API común conserva la misma incidencia en web y móvil")
tag(56, 346, "Clientes")
node(55, 204, 190, 110, "Web", "Ciudadanía y administración")
node(270, 204, 190, 110, "Expo", "Reporte desde el teléfono")
node(518, 204, 190, 110, "API Express", "Reglas y permisos", PALE)
node(754, 204, 152, 110, "MongoDB", "Datos e imágenes")
arrow(462, 259, 516, 259)
arrow(710, 259, 752, 259)
para(55, 120, 820, "El contrato HTTP/JSON evita duplicar reglas de negocio. La ubicación confirmada y el historial quedan asociados al mismo reporte.", 17, 25, NAVY)
end()

# 08 - Justificación social
base("Justificación social", "El ciudadano puede consultar el estado de su incidencia")
picture(IMG["mobile"], 70, 58, 270, 333, False)
text(384, 325, "Registro visible", 23, NAVY, True)
para(384, 286, 470, "La captura de iPhone documenta el envío y la confirmación mostrada por el cliente.", 19, 29, INK)
text(384, 162, "Aporte esperado", 18, BLUE, True)
para(384, 130, 470, "Un canal claro para comunicar problemas y consultar el avance. El efecto comunitario requiere medición en un piloto.", 16, 23, MUTED)
text(72, 46, "Evidencia: iPhone 17, iOS 26.6, Expo Go 58.0.5; 11/11/2026", 10, MUTED)
end()

# 09 - Justificación económica
base("Justificación económica", "Un registro único podría reducir consultas repetidas")
text(80, 315, "Sin registro único", 22, MUTED, True)
text(80, 267, "Avisar", 20, INK)
text(80, 230, "Preguntar por el estado", 20, INK)
text(80, 193, "Volver a explicar el caso", 20, INK)
arrow(455, 249, 555, 249, BLUE, 4)
text(580, 315, "Con cochaYa!", 22, BLUE, True)
text(580, 267, "Registrar con ubicación", 20, INK)
text(580, 230, "Consultar historial", 20, INK)
text(580, 193, "Revisar asignación", 20, INK)
line(55, 147, 905, 147)
para(56, 113, 840, "La reducción de tiempo y costo municipal todavía no está cuantificada. El presupuesto estima el desarrollo, no el ahorro operativo.", 16, 23, MUTED)
end()

# 10 - Objetivo general, redacción exacta del documento
base("Marco introductorio", "Objetivo general")
para(75, 335, 810, "Desarrollar un sistema multiplataforma para la gestión y el monitoreo del mantenimiento de áreas públicas en el municipio de Cochabamba, que facilite el reporte, seguimiento y resolución de incidencias, fortaleciendo la comunicación entre la ciudadanía y las entidades responsables.", 21, 34, NAVY, True, max_lines=4)
rect(75, 95, 6, 54, MINT)
para(103, 130, 742, "Alcance del prototipo: cobertura urbana rectangular de demostración.", 16, 25, MUTED)
end()

# 11 y 12 - Objetivos específicos legibles
objectives = [
    ("01", "Acceso y perfiles", "Desarrollar un sistema de registro e inicio de sesión con validación de credenciales para administrar de manera eficiente los perfiles de los ciudadanos y las entidades responsables."),
    ("02", "Reporte georreferenciado", "Desarrollar funcionalidades de reporte de incidencias mediante formularios interactivos con soporte multimedia y GPS para facilitar la captura precisa de la ubicación y descripción de problemas en áreas públicas."),
    ("03", "Gestión administrativa", "Desarrollar un panel de administración centralizado para las entidades gubernamentales para la gestión, asignación y priorización de las incidencias reportadas."),
    ("04", "Seguimiento", "Desarrollar un módulo de seguimiento de reportes con actualizaciones automáticas para permitir que los ciudadanos visualicen el estado de sus solicitudes en tiempo real."),
    ("05", "Avisos", "Desarrollar un módulo de notificaciones push y alertas internas para mantener informados a los usuarios sobre los cambios de estado en sus reportes y otras actividades relevantes."),
    ("06", "Indicadores", "Desarrollar un tablero de control gerencial que presente indicadores de gestión y la distribución geográfica de los reportes, como apoyo a la priorización realizada por el administrador y al análisis del tiempo de respuesta de las unidades de mantenimiento."),
]
for part in (0, 1):
    base("Marco introductorio", "Objetivos específicos · " + ("acceso, reporte y gestión" if part == 0 else "seguimiento, avisos e indicadores"))
    for j, (num, label, body) in enumerate(objectives[part * 3:(part + 1) * 3]):
        y = 335 - j * 109
        text(56, y, num, 32, BLUE, True)
        text(130, y + 7, label, 19, NAVY, True)
        para(130, y - 22, 740, body, 15, 22, INK, max_lines=3)
        if j < 2:
            line(130, y - 76, 890, y - 76)
    end()

# 13 - Alcance y límites
base("Alcance", "Tres roles comparten un flujo; el territorio es de demostración")
for i, (role, work) in enumerate([
    ("Ciudadano", "Registra y consulta"),
    ("Administrador", "Revisa, asigna y cierra"),
    ("Técnico", "Atiende y documenta"),
]):
    x = 65 + i * 295
    text(x, 319, role, 20, BLUE, True)
    para(x, 283, 250, work, 17, 25, NAVY)
    if i < 2: arrow(x + 255, 284, x + 284, 284)
line(65, 210, 895, 210)
text(65, 178, "COBERTURA GEOGRÁFICA", 13, MINT, True)
para(65, 145, 780, "Área urbana rectangular de prueba. Los límites oficiales del municipio no se infieren del mapa del prototipo.", 18, 27, NAVY)
end()

# 14 - Metodología
base("Metodología", "Scrum orienta incrementos; Kanban hace visible el trabajo")
tag(60, 344, "Investigación")
para(60, 307, 385, "Enfoque mixto y alcance descriptivo. Instrumentos preparados para observar tareas, tiempos, errores y opiniones.", 18, 28, INK)
tag(515, 344, "Desarrollo")
para(515, 307, 385, "Scrum sirve de referencia al desarrollo individual. GitHub Projects muestra el backlog y los estados desde su incorporación el 13/11/2026.", 18, 28, INK)
line(480, 174, 480, 358, RULE)
rect(60, 91, 840, 65, WHITE, RULE, 7)
text(82, 117, "01", 19, BLUE, True)
text(119, 120, "Criterio de aceptación", 15, NAVY, True)
arrow(319, 121, 371, 121)
text(393, 117, "02", 19, BLUE, True)
text(430, 120, "Incremento", 15, NAVY, True)
arrow(569, 121, 622, 121)
text(646, 117, "03", 19, MINT, True)
text(684, 120, "Verificación", 15, NAVY, True)
text(62, 67, "El tablero documenta el trabajo desde su incorporación; no representa sprints históricos.", 11, MUTED)
end()

section("I", "Marco teórico", "Participación ciudadana, geolocalización, arquitectura y calidad")

# 16 - Marco teórico con tecnología
base("Marco teórico", "Cada tecnología cumple una función en la arquitectura")
stack = [
    ("React + Vite", "Interfaz web", BLUE, "react_logo"),
    ("React Native + Expo", "Cliente móvil", MINT, "expo_logo"),
    ("Node.js + Express", "API y permisos", ORANGE, "node_logo"),
    ("MongoDB + GridFS", "Datos y fotografías", NAVY, "mongodb_logo"),
]
for i, (name, role, color, logo) in enumerate(stack):
    y = 334 - i * 69
    rect(55, y - 8, 7, 43, color)
    text(77, y + 9, name, 21, NAVY, True)
    text(425, y + 9, role, 18, MUTED)
    picture(IMG[logo], 816, y - 10, 45, 45)
    if i < 3: line(77, y - 23, 884, y - 23)
text(55, 47, "Logotipos de tecnologías: Simple Icons (simpleicons.org).", 10, MUTED)
end()

section("II", "Ingeniería del proyecto", "Primero el modelo de clases; después arquitectura, datos y flujo")

# 18 - Diagrama de clases principal
base("Diagrama de clases", "Incidencia: relaciones principales")
node(53, 240, 218, 117, "Usuario", "_id: ObjectId; role: String; active: Boolean", WHITE, RULE, 18, 12)
node(371, 194, 220, 163, "Incidencia", "_id: ObjectId; status: String; location: Point; history: Evento[]", PALE, RULE, 18, 12)
node(690, 240, 218, 117, "Categoría", "code: String; name: String; active: Boolean", WHITE, RULE, 18, 12)
node(373, 57, 215, 104, "Cuadrilla", "members: ObjectId[]; active: Boolean", WHITE, RULE, 18, 12)
arrow(272, 296, 369, 296)
arrow(690, 296, 593, 296)
arrow(480, 162, 480, 192)
text(287, 315, "1 reporta 0..*", 12, MUTED)
text(596, 315, "1 clasifica 0..*", 12, MUTED)
text(495, 170, "0..1", 12, MUTED)
text(55, 47, "Operaciones de registro, asignación y cierre: servicios/controladores de la API.", 11, MUTED)
end()

# 19 - Diagrama de clases complementario
base("Diagrama de clases", "Sesiones, avisos e historial completan el modelo")
node(61, 270, 238, 96, "Sesión", "user: ObjectId; expiresAt: Date", WHITE, RULE, 18, 12)
node(355, 270, 247, 96, "Usuario", "Autenticación y autorización", PALE, RULE, 18, 12)
node(658, 270, 238, 96, "Aviso", "incident, event: ObjectId", WHITE, RULE, 18, 12)
node(356, 79, 247, 119, "Incidencia", "history: Evento[]; images: String[]", PALE, RULE, 18, 12)
arrow(354, 319, 301, 319)
arrow(604, 319, 657, 319)
arrow(479, 270, 479, 200)
text(314, 336, "1 : 0..*", 12, MUTED)
text(608, 336, "1 : 0..*", 12, MUTED)
text(500, 230, "reporta", 12, MUTED)
rect(693, 80, 170, 80, HexColor("#DDF3EE"), RULE, 8)
text(778, 127, "Evento", 18, NAVY, True, "center")
text(778, 101, "embebido en history[]", 11, MUTED, False, "center")
arrow(605, 132, 690, 121, MINT)
text(606, 174, "composición 1 : 0..*", 12, MUTED)
end()

# Requisitos: se separan las metas de los resultados de prueba
base("Ingeniería del proyecto", "Requisitos funcionales y metas de calidad")
text(58, 355, "FUNCIONES · RF-01 A RF-08", 14, BLUE, True)
text(511, 355, "CALIDAD · RNF-01 A RNF-04", 14, MINT, True)
line(483, 86, 483, 369, RULE, 1)
functional = [
    ("RF-01 / RF-08", "Acceso por rol y catálogos"),
    ("RF-02 / RF-03", "Reporte geolocalizado y coincidencias"),
    ("RF-04 / RF-05", "Asignación y seguimiento"),
    ("RF-06 / RF-07", "Avisos e indicadores"),
]
quality = [
    ("RNF-01", "Eficiencia: p95 API menor o igual a 2 s."),
    ("RNF-02", "Conectividad: conservar campos para reintentar."),
    ("RNF-03", "Compatibilidad: iOS, Android y navegadores."),
    ("RNF-04", "Seguridad: HTTPS, hash y permisos por ruta."),
]
for i, ((rf, fn), (rnf, goal)) in enumerate(zip(functional, quality)):
    y = 310 - i * 69
    text(60, y + 16, rf, 12, BLUE, True)
    para(60, y - 9, 394, fn, 16, 22, NAVY, True, 2)
    text(512, y + 16, rnf, 12, MINT, True)
    para(512, y - 9, 375, goal, 15, 21, NAVY, False, 2)
    if i < 3:
        line(58, y - 28, 456, y - 28, RULE, 1)
        line(511, y - 28, 901, y - 28, RULE, 1)
text(59, 61, "Las metas no funcionales se contrastan con la evidencia del capítulo de pruebas.", 11, MUTED)
end()

# 20 - Casos de uso, actores y frontera del sistema
base("Diseño de software", "Casos de uso principales")
def actor(cx, head_y, label):
    c.setStrokeColor(BLUE)
    c.setLineWidth(2)
    c.circle(cx, head_y, 12, fill=0, stroke=1)
    line(cx, head_y - 13, cx, head_y - 55, BLUE, 2)
    line(cx - 23, head_y - 29, cx + 23, head_y - 29, BLUE, 2)
    line(cx, head_y - 55, cx - 20, head_y - 78, BLUE, 2)
    line(cx, head_y - 55, cx + 20, head_y - 78, BLUE, 2)
    text(cx, head_y - 103, label, 16, NAVY, True, "center")

rect(268, 61, 422, 324, WHITE, RULE, 4, 1)
text(479, 359, "cochaYa! · mantenimiento de áreas públicas", 14, NAVY, True, "center")
cases = [
    (326, "Autenticarse"),
    (278, "Registrar incidencia"),
    (230, "Consultar seguimiento"),
    (182, "Revisar y asignar"),
    (134, "Registrar avance técnico"),
    (86, "Consultar indicadores"),
]
for y in (326, 278, 230): line(160, 253, 337, y, HexColor("#8FA6BD"), 1)
for y in (326, 182, 86): line(797, 259, 621, y, HexColor("#8FA6BD"), 1)
for y in (326, 134): line(797, 128, 621, y, HexColor("#8FA6BD"), 1)
for y, name in cases:
    c.setFillColor(PALE)
    c.setStrokeColor(HexColor("#AABBD0"))
    c.setLineWidth(1)
    c.ellipse(337, y - 17, 621, y + 17, fill=1, stroke=1)
    text(479, y - 5, name, 14, NAVY, True, "center")
actor(126, 316, "Ciudadano")
actor(829, 322, "Administrador")
actor(829, 179, "Técnico")
text(55, 47, "Síntesis de los casos de uso documentados en el proyecto.", 11, MUTED)
end()

# 21 - Arquitectura y componentes
base("Arquitectura de software", "Clientes, API y datos comparten una arquitectura común")
node(50, 251, 158, 110, "Web", "React y Vite")
node(50, 92, 158, 110, "Móvil", "Expo")
rect(306, 78, 382, 299, PALE, RULE, 10)
text(497, 344, "API Express", 23, NAVY, True, "center")
for i, (x, t) in enumerate([(329, "Autenticación"), (511, "Incidencias"), (329, "Asignaciones"), (511, "Historial"), (329, "Notificaciones"), (511, "Indicadores")]):
    y = 263 - (i // 2) * 69
    rect(x, y, 155, 52, WHITE, RULE, 7)
    text(x + 77, y + 19, t, 13, NAVY, True, "center")
node(758, 197, 155, 116, "MongoDB", "Documentos y GridFS")
arrow(212, 305, 305, 305)
arrow(212, 147, 305, 147)
arrow(689, 254, 756, 254)
end()

# 22 - Despliegue
base("Despliegue local", "La demostración se ejecuta en un equipo de trabajo")
text(54, 344, "NAVEGADOR / IPHONE", 14, BLUE, True)
text(55, 312, "Wi-Fi de demostración", 19, NAVY, True)
arrow(313, 292, 386, 292)
rect(390, 148, 509, 215, WHITE, RULE, 10)
text(414, 327, "Equipo local", 22, NAVY, True)
text(415, 285, "Vite (web) · Node.js/Express (API)", 18, INK)
text(415, 245, "MongoDB + GridFS (persistencia)", 18, INK)
line(415, 222, 874, 222)
para(415, 196, 451, "HTTP en la demostración local. HTTPS previsto para un piloto; configuración pendiente.", 14, 22, MUTED)
text(56, 79, "El diagrama representa el entorno de prueba, no un despliegue municipal.", 15, MUTED)
end()

# 23 - Datos
base("Modelo de datos", "MongoDB combina referencias y eventos embebidos")
node(51, 232, 178, 107, "users", "_id; role; email", WHITE, RULE, 18, 12)
node(342, 173, 275, 166, "incidents", "reportedBy: ObjectId; category: String; location: Point; history: Evento[]", PALE, RULE, 18, 12)
node(730, 232, 178, 107, "teams", "members: ObjectId[]", WHITE, RULE, 18, 12)
node(52, 69, 178, 90, "categories", "code; name", WHITE, RULE, 17, 12)
node(730, 69, 178, 90, "notifications", "incident; event", WHITE, RULE, 16, 12)
arrow(230, 286, 340, 286)
arrow(730, 286, 620, 286)
arrow(230, 121, 340, 214)
arrow(618, 213, 729, 121)
text(362, 134, "history[] queda dentro de incidents", 13, MINT, True)
end()

# 24 - Flujo
base("Flujo de gestión", "Un reporte conserva responsables y decisiones")
stages = [("1", "Registrar", "Ciudadano"), ("2", "Revisar", "Administrador"), ("3", "Asignar", "Administrador"), ("4", "Atender", "Técnico"), ("5", "Cerrar", "Administrador")]
for i, (num, name, role) in enumerate(stages):
    x = 40 + i * 184
    c.setFillColor(BLUE if i < 4 else MINT)
    c.circle(x + 73, 261, 37, fill=1, stroke=0)
    text(x + 73, 251, num, 26, WHITE, True, "center")
    text(x + 73, 190, name, 19, NAVY, True, "center")
    text(x + 73, 158, role, 13, MUTED, False, "center")
    if i < 4: arrow(x + 111, 261, x + 181, 261)
text(55, 79, "Cada cambio se agrega al historial con actor, fecha y estado.", 17, NAVY)
end()

# 25 - Dos capturas de producto en lugar de repetición
base("Diseño de interfaces", "Web y móvil cubren etapas distintas del flujo")
picture(IMG["admin"], 52, 85, 606, 274, True)
picture(IMG["mobile"], 706, 65, 172, 307, False)
text(53, 69, "Administración web (captura 03/12/2026)", 11, MUTED)
text(686, 54, "iPhone (11/11/2026)", 11, MUTED)
end()

# 26 - Board real
base("Gestión del trabajo", "Tablero real de GitHub Projects")
picture(BOARD_CROP, 61, 90, 838, 288, False)
text(62, 67, "Captura auténtica del 13/11/2026: 7 pendientes, 10 en verificación y 17 completadas.", 12, MUTED)
text(62, 47, "El tablero se organizó retrospectivamente; no acredita sprints históricos.", 11, MUTED)
end()

# 27 - Task real
base("Gestión del trabajo", "Cada tarea relaciona criterio de cierre y evidencia")
picture(TASK_CROP, 61, 83, 838, 294, False)
text(62, 61, "Tarea real con criterio de cierre, evidencia y estado; captura del 13/11/2026.", 11, MUTED)
end()

section("III", "Pruebas y calidad de software", "El plan académico y las ejecuciones técnicas tienen alcances distintos")

# 29 - Plan versus ejecutado
base("Pruebas", "La evidencia distingue lo planificado de lo ejecutado")
text(78, 308, "72", 61, ORANGE, True)
text(190, 326, "casos académicos planificados", 21, NAVY, True)
para(190, 292, 650, "Caja negra, caja blanca, unitarias, integración, seguridad y otras categorías del plan.", 16, 24, MUTED)
line(74, 232, 886, 232)
text(78, 144, "151", 61, BLUE, True)
text(232, 162, "comprobaciones de integración", 21, NAVY, True)
para(232, 128, 620, "Ejecución local del 02/12/2026 con MongoDB temporal aislado.", 16, 24, MUTED)
end()

# 30 - Captura API
base("Evidencia de API", "Solicitud HTTP real: avance técnico y validación")
picture(API_ADVANCE, 54, 79, 730, 286, False)
text(796, 312, "HTTP 200", 20, MINT, True)
para(796, 281, 125, "Avance con evento de historial.", 14, 20, INK)
text(796, 193, "HTTP 400", 20, ORANGE, True)
para(796, 162, 125, "Cierre sin evidencia rechazado.", 14, 20, INK)
text(57, 56, "Ejecutor HTTP propio contra Express; captura original del 11/11/2026.", 10, MUTED)
end()

# 31 - Log y seguridad
base("Calidad y seguridad", "La integración verifica permisos, estados y privacidad")
picture(API_SECURITY, 56, 135, 580, 225, False)
text(57, 105, "HTTP 403: un ciudadano no accede al panel administrativo.", 14, NAVY, True)
text(664, 315, "151 comprobaciones", 21, BLUE, True)
para(664, 278, 238, "Integración local aprobada con MongoDB temporal aislado; incluye permisos y privacidad.", 15, 22, INK)
para(664, 178, 238, "No sustituye una auditoría de seguridad ni validación institucional.", 14, 21, MUTED)
text(57, 68, "Fuentes: api-07.png (03/11/2026) e integracion.log (02/12/2026).", 10, MUTED)
end()

# 32 - Rendimiento y móvil
base("Alcance de las pruebas", "Resultados locales y evidencia móvil visible")
text(58, 316, "314,1 ms", 42, BLUE, True)
text(58, 275, "p95 de listado HTTP", 17, NAVY, True)
para(58, 244, 390, "Medición controlada con 10.000 incidencias y 30 usuarios virtuales; no es un piloto municipal.", 15, 23, MUTED)
picture(IMG["mobile"], 568, 62, 240, 320, False)
text(525, 47, "Envío confirmado visualmente en iPhone; Android sin prueba física integral.", 10, MUTED)
end()

section("IV", "Estimación de costos", "Método pragmático · ocho meses · un desarrollador")

# 34 - Método y distribución
base("Método pragmático", "El esfuerzo se valora por actividad, horas y tarifa")
text(60, 342, "720 horas", 31, NAVY, True)
text(60, 299, "× Bs 35 por hora", 25, MUTED)
line(60, 279, 310, 279, BLUE, 2)
text(60, 237, "Bs 25.200", 34, BLUE, True)
text(60, 209, "trabajo propio imputado", 14, MUTED)
activities = [("Análisis y diseño", 160), ("Backend y API", 180), ("Web y móvil", 260), ("Pruebas y documento", 120)]
for i, (label, hours) in enumerate(activities):
    y = 331 - i * 67
    text(398, y + 8, label, 15, NAVY)
    rect(398, y - 15, hours * 1.35, 11, BLUE if i == 2 else HexColor("#76ADEE"))
    text(870, y - 12, f"{hours} h", 15, INK, True, "right")
text(60, 64, "Supuesto académico: 1 persona × Bs 3.150/mes × 8 meses = Bs 25.200.", 14, MUTED)
end()

# 35 - Presupuesto
base("Presupuesto", "El costo económico referencial asciende a Bs 31.746")
rows = [
    ("Trabajo propio", "25.200"),
    ("Uso imputado de equipos", "1.200"),
    ("Servicios y gastos previstos", "2.460"),
    ("Base", "28.860"),
    ("Contingencia 10 %", "2.886"),
]
for i, (label, amount) in enumerate(rows):
    y = 339 - i * 49
    text(90, y, label, 18, NAVY, i == 3)
    text(825, y, "Bs " + amount, 18, NAVY, i == 3, "right")
    line(85, y - 16, 830, y - 16, RULE, 1)
rect(72, 76, 815, 43, NAVY, radius=5)
text(92, 89, "TOTAL ECONÓMICO", 18, WHITE, True)
text(858, 89, "Bs 31.746", 22, WHITE, True, "right")
text(90, 50, "Desembolso con reserva: Bs 2.706, ya incluido en el total.", 11, MUTED)
end()

# 36 - Demo en vivo
base("Demostración", "Recorrido en vivo: de la incidencia al cierre")
for i, (num, title, sub) in enumerate([
    ("01", "Ciudadano", "Registra con foto y ubicación"),
    ("02", "Administración", "Revisa y asigna"),
    ("03", "Técnico", "Documenta la atención"),
    ("04", "Ciudadano", "Consulta historial y estado"),
]):
    y = 333 - i * 77
    text(59, y, num, 28, BLUE, True)
    text(142, y + 6, title, 20, NAVY, True)
    text(360, y + 6, sub, 17, MUTED)
    if i < 3: line(58, y - 27, 893, y - 27)
end()

# 37 - Conclusiones
base("Conclusiones", "El flujo principal funciona en un entorno controlado")
statements = [
    ("01", "El reporte, la asignación y la atención comparten datos e historial."),
    ("02", "API, persistencia y controles por rol tienen evidencia técnica local."),
    ("03", "El impacto municipal aún requiere medición con una entidad operadora."),
]
for i, (num, body) in enumerate(statements):
    y = 330 - i * 94
    text(57, y, num, 30, MINT if i == 2 else BLUE, True)
    para(136, y + 4, 720, body, 21, 31, NAVY, True, 2)
    if i < 2: line(136, y - 42, 891, y - 42)
end()

# 38 - Recomendaciones de producto, separadas de las pruebas
base("Evolución del sistema", "Tres mejoras para una siguiente versión")
recommendations = [
    ("Priorización asistida", "Configurar criterios por gravedad, recurrencia y capacidad; mantener decisión administrativa."),
    ("Conectividad móvil", "Permitir borradores y sincronización de reportes al recuperar señal."),
    ("Gestión de imágenes", "Servir miniaturas y archivos por demanda para reducir datos transferidos."),
]
for i, (heading, body) in enumerate(recommendations):
    y = 329 - i * 108
    rect(60, y - 39, 6, 76, [BLUE, MINT, ORANGE][i])
    text(87, y + 9, heading, 21, NAVY, True)
    para(87, y - 20, 760, body, 16, 23, MUTED, False, 2)
end()

# 39 - Cierre
page += 1
rect(0, 0, W, H, NAVY)
picture(IMG["logo"], 418, 362, 123, 123)
text(480, 284, "Gracias por su atención", 36, WHITE, True, "center")
text(480, 229, "Angel Rodrigo Reyes Paredes", 19, HexColor("#C8D9E8"), False, "center")
text(480, 177, "cochaYa! · Cochabamba, Bolivia", 15, HexColor("#9DC4FF"), False, "center")
end()

c.save()
print(f"{OUT} | {page} diapositivas")
