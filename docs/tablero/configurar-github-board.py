#!/usr/bin/env python3
"""Configura la vista Board y sincroniza Status desde Estado del backlog."""
import json,subprocess,sys
OWNER='Rodri-Paredes';NUMBER='3';PROJECT='PVT_kwHOBmqWEc4BrM10'
VIEW='Tablero de trabajo'
STATUS_FIELD='PVTSSF_lAHOBmqWEc4BrM10zhpgmhA'
OPTIONS={'Pendiente':'f75ad846','Verificación':'47fc9ee4','Completado':'98236657'}
def gh(*args):
 p=subprocess.run(['gh',*args],capture_output=True,text=True,timeout=120)
 if p.returncode:raise RuntimeError((p.stderr or p.stdout).strip()[:500])
 return json.loads(p.stdout)
def graph(query):
 x=gh('api','graphql','-f','query='+query)
 if x.get('errors'):raise RuntimeError(str(x['errors'])[:700])
 return x['data']
def main():
 p=gh('project','view',NUMBER,'--owner',OWNER,'--format','json')
 if p['id']!=PROJECT or p['public'] or p['items']['totalCount']!=22:raise RuntimeError('Proyecto, privacidad o cantidad de tarjetas inesperados.')
 views=graph('query {node(id:"'+PROJECT+'"){... on ProjectV2{views(first:20){nodes{id name layout}}}}}')['node']['views']['nodes']
 board=[v for v in views if v['name']==VIEW]
 if not board:
  result=graph('mutation {createProjectV2View(input:{projectId:"'+PROJECT+'",name:"'+VIEW+'",layout:BOARD_LAYOUT}){projectV2View{id name layout}}}')
  board=[result['createProjectV2View']['projectV2View']]
 elif board[0]['layout']!='BOARD_LAYOUT':
  result=graph('mutation {updateProjectV2View(input:{viewId:"'+board[0]['id']+'",layout:BOARD_LAYOUT}){projectV2View{id name layout}}}')
  board=[result['updateProjectV2View']['projectV2View']]
 print('Vista:',board[0]['name'],board[0]['layout'],flush=True)
 items=gh('project','item-list',NUMBER,'--owner',OWNER,'--limit','100','--format','json')['items']
 if len(items)!=22:raise RuntimeError('Listado de tarjetas incompleto.')
 changes=[]
 for item in items:
  state=item.get('estado del backlog');current=item.get('status')
  if state not in OPTIONS:raise RuntimeError('Estado del backlog inesperado: '+str(state))
  target={'Pendiente':'Todo','Verificación':'In Progress','Completado':'Done'}[state]
  if current!=target:changes.append((item['id'],OPTIONS[state]))
 # Una sola solicitud con alias únicos. No cambia títulos, contenido ni evidencia.
 if changes:
  parts=[f'x{i}:updateProjectV2ItemFieldValue(input:{{projectId:"{PROJECT}",itemId:"{ident}",fieldId:"{STATUS_FIELD}",value:{{singleSelectOptionId:"{opt}"}}}}){{projectV2Item{{id}}}}' for i,(ident,opt) in enumerate(changes)]
  graph('mutation {'+' '.join(parts)+'}')
 print('Estados alineados:',len(changes),flush=True)
 # Mantener el identificador de cada opción al rotular el campo Status en español.
 opts=[{'id':'f75ad846','name':'Pendiente','color':'ORANGE','description':'Trabajo por realizar'}, {'id':'47fc9ee4','name':'Verificación','color':'BLUE','description':'Comprobación o validación pendiente'}, {'id':'98236657','name':'Completado','color':'GREEN','description':'Criterio cerrado según evidencia'}]
 opts_json=','.join('{id:"'+o['id']+'",name:"'+o['name']+'",color:'+o['color']+',description:"'+o['description']+'"}' for o in opts)
 graph('mutation {updateProjectV2Field(input:{fieldId:"'+STATUS_FIELD+'",singleSelectOptions:['+opts_json+']}){projectV2Field{... on ProjectV2SingleSelectField{id name options{id name}}}}}')
 print('Columnas en español: Pendiente, Verificación, Completado.',flush=True)
 final=gh('project','item-list',NUMBER,'--owner',OWNER,'--limit','100','--format','json')['items']
 if len(final)!=22:raise RuntimeError('Faltan tarjetas al verificar.')
 expected={'Pendiente':7,'Verificación':10,'Completado':5}
 actual={state:sum(i.get('status')==state and i.get('estado del backlog')==state for i in final) for state in expected}
 if actual!=expected:raise RuntimeError('Estados no coinciden: '+str(actual))
 new_views=graph('query {node(id:"'+PROJECT+'"){... on ProjectV2{views(first:20){nodes{id name layout}}}}}')['node']['views']['nodes']
 if not any(v['name']==VIEW and v['layout']=='BOARD_LAYOUT' for v in new_views):raise RuntimeError('La vista Board no se guardó.')
 print('Verificadas:',actual,flush=True)
 print(p['url'],flush=True)
if __name__=='__main__':
 try:main()
 except Exception as e:print('No completado:',e,file=sys.stderr);sys.exit(1)
