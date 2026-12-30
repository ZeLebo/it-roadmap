const assert = require('node:assert/strict');
const { createTerminal } = require('../assets/terminal-lab.js');
const t=createTerminal();
assert.equal(t.execute('pwd').output, '/home/student');
assert.equal(t.execute('ls').output,'it-lab');
assert.equal(t.execute('cd it-lab').cwd,'/home/student/it-lab');
assert.equal(t.execute('ls').output,'main.py');
assert.equal(t.execute('cd main.py').ok,false);
assert.equal(t.cwd(),'/home/student/it-lab');
assert.equal(t.execute('cd ghost').ok,false);
assert.equal(t.cwd(),'/home/student/it-lab');
assert.equal(t.execute('cd ..').cwd,'/home/student');
assert.equal(t.execute('echo evil; rm -rf /').ok,false);
assert.equal(t.cwd(),'/home/student');
assert.equal(t.execute('cd /').cwd,'/');
assert.equal(t.execute('ls').output,'home');
console.log('terminal simulator: 11 checks passed')
