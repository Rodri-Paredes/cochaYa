// Compatibility for Node builds without native TypeScript stripping.
import ts from 'typescript';
import {readFile,access} from 'node:fs/promises';
export async function resolve(specifier,context,nextResolve){
 try{return await nextResolve(specifier,context);}catch(error){
  if(specifier.startsWith('.') && !/\.[a-z]+$/i.test(specifier)){
   const url=new URL(specifier+'.ts',context.parentURL);try{await access(url);return {url:url.href,shortCircuit:true};}catch{/* Preserve the original resolution error. */}
  }throw error;
 }
}
export async function load(url,context,nextLoad){
 if(url.endsWith('.ts')){const source=await readFile(new URL(url),'utf8');return {format:'module',source:ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext}}).outputText,shortCircuit:true};}
 return nextLoad(url,context);
}
