const {ESLint}=require("eslint"),g=require("globals"),fs=require('fs')
;(async()=>{
 const eslint=new ESLint({overrideConfigFile:true,overrideConfig:[{files:['**/*.js','**/*.cjs'],languageOptions:{globals:{...g.browser,...g.node,...g.worker,closeupAPI:'readonly'}},rules:Object.fromEntries('no-undef no-dupe-keys no-func-assign no-const-assign no-dupe-args no-dupe-else-if no-unreachable no-self-assign no-unsafe-finally no-constant-binary-expression no-unexpected-multiline no-unsafe-optional-chaining no-duplicate-case valid-typeof no-sparse-arrays no-useless-backreference no-async-promise-executor no-fallthrough'.split(' ').map(r=>[r,'error']))}]})
 const res=await eslint.lintFiles(['*.js','*.cjs','dist/*.js'])
 console.log('Scanned',res.length)
 for(let f of res)if(f.messages.length)console.log(f.filePath.split('/').pop(),f.messages.length,f.messages.slice(0,8).map(m=>m.line+' '+m.message).join(' | '))
})()
