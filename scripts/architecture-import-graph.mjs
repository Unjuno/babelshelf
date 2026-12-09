import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

const require=createRequire(path.resolve('design/prototype/package.json'));
const {parseAst}=await import(pathToFileURL(require.resolve('rolldown/parseAst')).href);

function languageFor(file){
 if(file.endsWith('.tsx'))return 'tsx';
 if(file.endsWith('.jsx'))return 'jsx';
 if(file.endsWith('.js')||file.endsWith('.mjs'))return 'js';
 return 'ts';
}

function moduleSpecifier(node){
 return node?.type==='Literal'&&typeof node.value==='string'?node.value:undefined;
}

export function collectSourceImportGraph({files,sourceByFile,resolveRelative}){
 const graph=new Map(files.map(file=>[file,[]]));
 const staticGraph=new Map(files.map(file=>[file,[]]));
 const moduleSpecifiersByFile=new Map(files.map(file=>[file,[]]));
 let importTypeEdges=0,dynamicImportEdges=0;
 const add=(from,specifier,{kind='static'}={})=>{
  moduleSpecifiersByFile.get(from).push(specifier);
  if(!specifier.startsWith('.'))return;
  const target=resolveRelative(from,specifier);
  if(!target)return;
  graph.get(from).push(target);
  if(kind!=='dynamic')staticGraph.get(from).push(target);
  if(kind==='type')importTypeEdges++;
  if(kind==='dynamic')dynamicImportEdges++;
 };
 for(const file of files){
  const source=sourceByFile.get(file);
  const ast=parseAst(source,{lang:languageFor(file)},file);
  const declaredImports=new Set();
  const visit=node=>{
   if(node.type==='ImportDeclaration'||node.type==='ExportNamedDeclaration'||node.type==='ExportAllDeclaration'){
    const specifier=moduleSpecifier(node.source);
    if(specifier){
     if(node.type==='ImportDeclaration'){
      if(declaredImports.has(specifier))throw Error(`Combine repeated static imports from '${specifier}' in ${path.relative('design/prototype/src',file)}`);
      declaredImports.add(specifier);
     }
     add(file,specifier);
    }
   }else if(node.type==='TSImportType'){
    const specifier=moduleSpecifier(node.source);
    if(specifier)add(file,specifier,{kind:'type'});
   }else if(node.type==='ImportExpression'){
    const specifier=moduleSpecifier(node.source);
    if(!specifier)throw Error(`Dynamic imports must use a literal module path: ${path.relative('design/prototype/src',file)}`);
    add(file,specifier,{kind:'dynamic'});
   }else if(node.type==='TSImportEqualsDeclaration'&&node.moduleReference?.type==='TSExternalModuleReference'){
    const specifier=moduleSpecifier(node.moduleReference.expression);
    if(specifier)add(file,specifier);
   }else if(node.type==='CallExpression'&&node.callee?.type==='Identifier'&&node.callee.name==='require'){
    const specifier=moduleSpecifier(node.arguments?.[0]);
    if(specifier)add(file,specifier);
   }
   for(const value of Object.values(node)){
    if(Array.isArray(value)){for(const child of value)if(child&&typeof child==='object'&&typeof child.type==='string')visit(child);}
    else if(value&&typeof value==='object'&&typeof value.type==='string')visit(value);
   }
  };
  visit(ast);
 }
 return {graph,staticGraph,moduleSpecifiersByFile,importTypeEdges,dynamicImportEdges};
}
