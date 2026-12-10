from pathlib import Path
from PIL import Image
from docx import Document
from docx.shared import Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
r=Path('/home/rodriparedes/universidad/cochaa');p=r/'docs/entrega/Proyecto_Tribunal_Revision_Trabajo.docx';d=Document(p)
im=Image.open('/tmp/doc-figura26.png');out=r/'docs/evidencias/2026-11-19-tribunal';out.mkdir(parents=True,exist_ok=True)
# Dos ampliaciones, con solapamiento, del diagrama original; la figura completa se conserva.
im.crop((0,70,1400,1200)).save(out/'figura-2-6-detalle-izquierdo.png')
im.crop((800,70,2200,1200)).save(out/'figura-2-6-detalle-derecho.png')
anchor=next(x for x in d.paragraphs if x.text.startswith('Cuadro 2.6: Colecciones y atributos principales'))
p0=anchor.insert_paragraph_before('Para facilitar la lectura, a continuación se muestran dos ampliaciones superpuestas de la figura 2.6. La figura completa conserva la vista de todas las relaciones.','Normal');p0.paragraph_format.keep_with_next=True
for label,name in [('Detalle izquierdo de la figura 2.6: sesiones, usuarios, incidencias y cuadrillas.','figura-2-6-detalle-izquierdo.png'),('Detalle derecho de la figura 2.6: categorías, incidencias, avisos y dispositivos.','figura-2-6-detalle-derecho.png')]:
 x=anchor.insert_paragraph_before(label,'Normal');x.runs[0].bold=True;x.paragraph_format.keep_with_next=True
 x=anchor.insert_paragraph_before();x.alignment=WD_ALIGN_PARAGRAPH.CENTER;x.paragraph_format.keep_with_next=True;x.add_run().add_picture(str(out/name),width=Inches(5.9))
 anchor.insert_paragraph_before('Fuente: Ampliación de la figura 2.6, elaborada a partir de los esquemas implementados.','Source')
# Orden alfabético de las fuentes nuevas.
for starts,before in [('Hira, A. (2024','International Organization for Standardization'),('NYC311. (s. f.-a)','Object Management Group.'),('NYC311. (s. f.-b)','Object Management Group.'),('Vacanti, D. S.','Vite. (s. f.)')]:
 x=next(x for x in d.paragraphs if x.text.startswith(starts));target=next(x for x in d.paragraphs if x.text.startswith(before));target._p.addprevious(x._p)
d.save(p)
