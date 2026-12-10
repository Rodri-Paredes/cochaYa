#!/usr/bin/env python3
"""Importa el backlog a GitHub Projects. Sin --apply solo muestra el plan local."""
import argparse, datetime, hashlib, json, re, shutil, subprocess, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
TITLE='cochaYa! — Backlog del proyecto'
FIELD='Estado del backlog'
STATES=['Pendiente','Verificación','Completado']

def tasks_from(text):
    tasks=[]
    for line in text.splitlines():
        if not line.startswith('| ') or line.startswith('| Prioridad'):continue
        cells=[v.strip() for v in re.split(r'(?<!\\)\|',line.strip().strip('|'))]
        if len(cells)!=4:raise ValueError('Fila de backlog inválida: se esperan cuatro columnas.')
        priority,title,criterion,evidence=cells
        if not all(cells):raise ValueError('El backlog contiene una celda vacía.')
        state=('Verificación' if 'verificación' in priority.lower() or 'falta dispositivo' in priority or 'físico pendiente' in priority or priority=='Última fase' else 'Completado' if priority.startswith('Cerrada') or evidence.startswith('Implementado:') else 'Pendiente')
        key=hashlib.sha256(title.encode()).hexdigest()[:16]
        tasks.append(dict(key=key,title=title,priority=priority,criterion=criterion,evidence=evidence,state=state))
    if not tasks or len({t['key'] for t in tasks})!=len(tasks):raise ValueError('Backlog vacío o títulos duplicados.')
    return tasks

def gh(*args,parse=True):
    p=subprocess.run(['gh',*map(str,args)],capture_output=True,text=True,timeout=90)
    if p.returncode:
        # No volcar variables, credenciales ni cuerpos completos en errores.
        raise RuntimeError('Falló gh '+ ' '.join(map(str,args[:2]))+'. Comprueba sesión con gh auth status y permisos repo/project. No se reintentan escrituras automáticamente.')
    return json.loads(p.stdout) if parse else p.stdout

def listing(kind,number=None,owner=None):
    args=['project',kind]
    if number is not None:args.append(number)
    result=gh(*args,'--owner',owner,'--limit','1000','--format','json')
    key={'list':'projects','item-list':'items','field-list':'fields'}[kind]
    values=result[key]
    if len(values)>=1000 or result.get('totalCount',len(values))>len(values):raise RuntimeError('Listado incompleto; se detuvo para evitar duplicados.')
    return values

def state_value(item):
    target=re.sub(r"[^a-z]", "", FIELD.lower())
    return next((v for k,v in item.items() if re.sub(r"[^a-z]", "", k.lower())==target), None)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--owner',default='Rodri-Paredes');p.add_argument('--repo',default='cochaYa')
    mode=p.add_mutually_exclusive_group();mode.add_argument('--apply',action='store_true');mode.add_argument('--check',action='store_true',help='Verificar acceso sin escribir')
    a=p.parse_args();tasks=tasks_from((ROOT/'specs/backlog.md').read_text())
    print(json.dumps({'project':TITLE,'repository':a.owner+'/'+a.repo,'tasks':len(tasks),'states':{s:sum(t['state']==s for t in tasks) for s in STATES}},ensure_ascii=False,indent=2))
    if not a.apply and not a.check:
        for t in tasks:print(f"[{t['state']}] {t['title']}")
        print('Vista previa local. --check verifica acceso; --apply importa a GitHub.');return
    if not shutil.which('gh'):raise RuntimeError('Instala GitHub CLI desde cli.github.com.')
    repo=gh('repo','view',a.owner+'/'+a.repo,'--json','isPrivate,nameWithOwner')
    if not repo['isPrivate']:raise RuntimeError('El repositorio debe ser privado.')
    projects=listing('list',owner=a.owner)
    matches=[x for x in projects if x['title']==TITLE]
    if len(matches)>1:raise RuntimeError('Hay varios proyectos con ese título; resolver la ambigüedad antes de importar.')
    if a.check:print('Acceso al repositorio privado y lectura de Projects comprobados. La escritura no se ha probado.');return
    project=matches[0] if matches else gh('project','create','--owner',a.owner,'--title',TITLE,'--format','json')
    n=project['number'];pid=project['id']
    gh('project','edit',n,'--owner',a.owner,'--visibility','PRIVATE',parse=False)
    verified=gh('project','view',n,'--owner',a.owner,'--format','json')
    if verified.get('public') is not False:raise RuntimeError('No se pudo confirmar que el proyecto sea privado.')
    gh('project','link',n,'--owner',a.owner,'--repo',a.owner+'/'+a.repo,parse=False)
    fields=listing('field-list',n,a.owner)
    candidates=[f for f in fields if f['name']==FIELD]
    if len(candidates)>1:raise RuntimeError('Campo de estados ambiguo.')
    field=candidates[0] if candidates else gh('project','field-create',n,'--owner',a.owner,'--name',FIELD,'--data-type','SINGLE_SELECT','--single-select-options',','.join(STATES),'--format','json')
    options={v['name']:v['id'] for v in field.get('options',[])}
    if not all(s in options for s in STATES):raise RuntimeError('El campo de estados no contiene las tres opciones esperadas.')
    existing=listing('item-list',n,a.owner)
    now=datetime.date.today().isoformat()
    count=0
    for t in tasks:
        marker='<!-- cochaya-backlog:'+t['key']+' -->'
        found=[i for i in existing if marker in i.get('content',{}).get('body','')]
        if len(found)>1:raise RuntimeError('Tarjeta duplicada: '+t['title'])
        if found:
            item=found[0]
            # Completar un alta interrumpida; conservar un estado remoto ya asignado.
            if state_value(item):print('Conservada: '+t['title']);continue
        else:
            body=(f"{marker}\n\n## Criterio de cierre\n{t['criterion']}\n\n## Evidencia registrada\n{t['evidence']}\n\n## Estado original\n{t['priority']}\n\nFuente: specs/backlog.md del repositorio {a.owner}/{a.repo}.\nImportado: {now}. Esta fecha corresponde a la organización en GitHub Projects; las fechas históricas se conservan en la evidencia.\n")
            item=gh('project','item-create',n,'--owner',a.owner,'--title',t['title'],'--body',body,'--format','json')
        gh('project','item-edit','--id',item['id'],'--project-id',pid,'--field-id',field['id'],'--single-select-option-id',options[t['state']],parse=False)
        count+=1;print('Importada: '+t['title'])
    final=listing('item-list',n,a.owner)
    for t in tasks:
        marker='<!-- cochaya-backlog:'+t['key']+' -->'
        hits=[i for i in final if marker in i.get('content',{}).get('body','')]
        if len(hits)!=1 or not state_value(hits[0]):raise RuntimeError('Verificación incompleta: '+t['title'])
    print(f"Verificadas {len(tasks)} tarjetas; creadas/completadas: {count}.")
    print(verified['url'])
    print('En GitHub: configura la vista como Board y agrupa por «Estado del backlog». Guarda la vista.')

if __name__=='__main__':
    try:main()
    except (RuntimeError,ValueError,KeyError,subprocess.TimeoutExpired) as e:
        print('Importación detenida: '+str(e),file=sys.stderr);sys.exit(1)
