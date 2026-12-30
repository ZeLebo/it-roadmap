/* CPython compiled to WebAssembly, loaded only when the learner runs code. */
import { loadPyodide } from './pyodide/pyodide.mjs';
const base=new URL('pyodide/',self.location.href).href;
let runtime;
self.onmessage=async({data})=>{
  let scope;
  let length=0;
  const output=(text)=>{
    const remaining=32000-length;
    if(remaining<=0)return;
    const value=String(text)+'\n';
    const clipped=value.slice(0,remaining);
    length+=clipped.length;
    postMessage({type:'output',text:clipped+(length>=32000?'\n[Вывод ограничен]\n':'')});
  };
  try{
    if(!runtime){
      postMessage({type:'loading'});
      runtime=await loadPyodide({indexURL:base});
    }
    const input=String(data.stdin??'').replace(/\r\n?/g,'\n');
    const lines=input?input.split('\n'):[];
    if(lines.length&&lines.at(-1)==='')lines.pop();
    let line=0;
    runtime.setStdin({stdin:()=>line<lines.length?lines[line++]:null});
    runtime.setStdout({batched:output});
    runtime.setStderr({batched:output});
    scope=runtime.toPy({__name__:'__main__'});
    postMessage({type:'running'});
    const result=await runtime.runPythonAsync(String(data.code),{globals:scope});
    // A final expression behaves like a REPL, while print() remains available normally.
    if(result!==undefined&&result!==null){
      output(String(result));
      result.destroy?.();
    }
    postMessage({type:'done',ok:true});
  }catch(error){
    output(String(error));
    postMessage({type:'done',ok:false});
  }finally{scope?.destroy();}
};
