const ICONS=['water','light','tree','trash','road','building','pin','tool','sign','bus','bench','drain'];
const COLORS=['#087ca3','#a66608','#357448','#7957a1','#b64d2d','#52657a','#5f6598','#8b5d73','#567867','#716341'];
const known={water:[0,0],street_lights:[1,1],green_areas:[2,2],garbage:[3,3],potholes:[4,4],infrastructure:[5,5]};
function defaults(code='') {
 const choice=Object.prototype.hasOwnProperty.call(known,code)?known[code]:null;
 const hash=Array.from(code).reduce((sum,char)=>(sum*31+char.charCodeAt(0))>>>0,0);
 return {icon:choice?ICONS[choice[0]]:'pin',color:choice?COLORS[choice[1]]:COLORS[6+hash%4]};
}
function visualFields(body) {
 const fields={};
 if(body.icon!==undefined) {if(typeof body.icon!=='string'||!ICONS.includes(body.icon))throw Object.assign(Error('Selecciona un icono de la biblioteca disponible.'),{status:400});fields.icon=body.icon;}
 if(body.color!==undefined) {if(typeof body.color!=='string'||!COLORS.includes(body.color))throw Object.assign(Error('Selecciona un color de la paleta disponible.'),{status:400});fields.color=body.color;}
 return fields;
}
function publicVisual(category) {const fallback=defaults(category.code);return {code:category.code,name:category.name,icon:ICONS.includes(category.icon)?category.icon:fallback.icon,color:COLORS.includes(category.color)?category.color:fallback.color,active:category.active!==false};}
module.exports={ICONS,COLORS,defaults,visualFields,publicVisual};
