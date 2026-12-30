const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const moduleSource = fs.readFileSync(require.resolve('../assets/python-worker.js'),'utf8');
assert.match(moduleSource,/import \{ loadPyodide \} from '\.\/pyodide\/pyodide\.mjs'/);
const source = moduleSource.replace(/^import .*?;$/m,'');
(async () => {
  const events=[];
  let stdin,stdout,stderr,initializations=0,globalsDestroyed=0;
  let loadedUrl;
  const py={
    setStdin({stdin:s}){stdin=s},
    setStdout({batched:s}){stdout=s},
    setStderr({batched:s}){stderr=s},
    toPy(obj){return {obj,destroy(){globalsDestroyed++}}},
    async runPythonAsync(code,{globals}) {
      assert.equal(globals.obj.__name__,'__main__');
      if(code==='bad')throw new Error('ValueError: problem');
      stdout(stdin());stdout(stdin());stdout(String(stdin()));stderr('warning');
      return undefined;
    }
  };
  const ctx={loadPyodide:async({indexURL})=>{initializations++;loadedUrl=indexURL;return py},postMessage(m){events.push(m)},URL, self:{location:{href:"http://example.test/it-roadmap/assets/python-worker.js"}}};
  vm.createContext(ctx);vm.runInContext(source,ctx);
  await ctx.self.onmessage({data:{code:'test',stdin:'first\nsecond'}});
  assert.equal(loadedUrl,'http://example.test/it-roadmap/assets/pyodide/');
  assert.deepEqual(events.map(x=>x.type),['loading','running','output','output','output','output','done']);
  assert.deepEqual(events.filter(x=>x.type==='output').map(x=>x.text),['first\n','second\n','null\n','warning\n']);
  assert.equal(events.at(-1).ok,true);
  events.length=0;await ctx.self.onmessage({data:{code:'bad',stdin:''}});
  assert.equal(initializations,1);assert.equal(globalsDestroyed,2);
  assert.equal(events.at(-1).type,'done');assert.equal(events.at(-1).ok,false);
  assert.match(events.at(-2).text,/ValueError/);
  console.log('Python worker protocol: passed');
})().catch(error=>{console.error(error);process.exitCode=1});
