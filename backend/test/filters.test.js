const test=require('node:test');
const assert=require('node:assert/strict');
const filters=require('../lib/filters');
test('La búsqueda trata metacaracteres como texto literal y no amplía los resultados',()=>{
 const query=filters({search:'bache.*[a-z]?'});
 const regex=new RegExp(query.$or[0].title.$regex,query.$or[0].title.$options);
 assert.ok(regex.test('Reporte BACHE.*[a-z]? en calle'));
 assert.ok(!regex.test('bache en avenida'));
});
test('El día de revisión en Bolivia conserva sus límites al convertir a UTC',()=>{
 const query=filters({from:'2026-10-05T00:00:00-04:00',to:'2026-10-05T23:59:59.999-04:00'});
 assert.equal(query.createdAt.$gte.toISOString(),'2026-10-05T04:00:00.000Z');
 assert.equal(query.createdAt.$lte.toISOString(),'2026-10-06T03:59:59.999Z');
});
test('Un período mal formado se rechaza antes de ejecutar la consulta',()=>{
 assert.throws(()=>filters({from:'fecha-no-válida'}),/Fecha inválida/);
});
