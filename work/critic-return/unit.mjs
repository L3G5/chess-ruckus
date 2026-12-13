import {readFileSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {registerHooks} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import ts from 'typescript'
import {isolated} from './isolate.mjs'

const target=resolve('src/online/transport.ts')
const next=isolated().transform(readFileSync(target,'utf8'),target)
const config=ts.readConfigFile('tsconfig.json',ts.sys.readFile)
const {options,fileNames}=ts.parseJsonConfigFileContent(config.config,ts.sys,process.cwd())
const host=ts.createCompilerHost(options)
const read=host.readFile
host.readFile=(file,...rest)=>resolve(file)===target?next:read(file,...rest)
const program=ts.createProgram(fileNames,options,host)
const diagnostics=ts.getPreEmitDiagnostics(program)
assert.equal(diagnostics.length,0,ts.formatDiagnostics(diagnostics,host))
console.log('Trial transport and project typecheck passed')

let loaded=0
registerHooks({
  load(url,context,nextLoad) {
    if(url.startsWith('file:')&&fileURLToPath(url)===target){
      loaded++
      return {shortCircuit:true,format:'module',source:ts.transpileModule(next,{compilerOptions:options}).outputText}
    }
    return nextLoad(url,context)
  }
})
for(const directory of ['work/multiplayer','work/ru-return']){
  for(const file of readdirSync(directory))if(file.endsWith('.test.ts')){
    await import(pathToFileURL(resolve(directory,file)).href)
  }
}
assert.equal(loaded,1)
