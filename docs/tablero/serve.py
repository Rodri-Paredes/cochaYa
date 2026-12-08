from http.server import SimpleHTTPRequestHandler,HTTPServer
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[2]
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path=='/api/tasks':
   rows=[]
   for line in (ROOT/'specs/backlog.md').read_text().splitlines():
    if not line.startswith('| ') or line.startswith('| Prioridad'):continue
    cells=[v.strip() for v in line.strip('|').split('|')]
    if len(cells)!=4:continue
    priority,title,criterion,evidence=cells
    state='Verificación' if 'verificación' in priority.lower() or 'falta dispositivo' in priority or 'físico pendiente' in priority or priority=='Última fase' else 'Completado' if priority.startswith('Cerrada') or evidence.startswith('Implementado:') else 'Pendiente'
    rows.append(dict(id=f'T-{len(rows)+1:02}',title=title,priority=priority,criterion=criterion,evidence=evidence,state=state))
   data=json.dumps(rows,ensure_ascii=False).encode();self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.end_headers();self.wfile.write(data);return
  if self.path not in ['/', '/index.html']:self.send_error(404);return
  data=(ROOT/'docs/tablero/index.html').read_bytes();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(data)
 def log_message(self,*args):pass
print('Tablero: http://127.0.0.1:5188',flush=True)
HTTPServer(('127.0.0.1',5188),Handler).serve_forever()
