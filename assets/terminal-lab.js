(() => {
  'use strict';
  function createTerminal() {
    const home = '/home/student';
    const dirs = {'/':['home'], '/home':['student'], [home]:['it-lab'], [home+'/it-lab']:['main.py']};
    let cwd=home;
    const resolve = p => {
      const parts = (p.startsWith('/') ? p : p==='~' ? home : cwd+'/'+p).split('/');
      const result=[];
      for(const part of parts){ if(part==='..') result.pop(); else if(part && part!=='.') result.push(part); }
      return '/'+result.join('/');
    };
    const execute = input => {
      const line=String(input).trim();
      const [cmd,...args]=line.split(/\s+/);
      const ret=(output,ok=true)=>({output,ok,cwd});
      if(!line) return ret('',false);
      if(cmd==='pwd' && args.length===0) return ret(cwd);
      if((cmd==='ls'||cmd==='dir') && args.length===0) return ret(dirs[cwd].join('\n'));
      if(cmd==='cd' && args.length <= 1){
        const target=resolve(args[0]||'~');
        if(Object.hasOwn(dirs,target)){cwd=target;return ret('');}
        if(target===home+'/it-lab/main.py') return ret('Не каталог: main.py — это файл.',false);
        return ret('Папка не найдена: '+(args[0]||'~'),false);
      }
      if(cmd==='help' && args.length===0) return ret('Доступные команды: pwd, ls, dir, cd ПАПКА, cd .., cd ~');
      return ret('Команда не поддерживается симулятором. Введи help.',false);
    };
    return {execute,cwd:()=>cwd};
  }
  if(typeof module!=='undefined' && module.exports){module.exports={createTerminal};return;}
  function mount(){
    if(!location.hash.startsWith('#t-start')) return;
    const target=document.querySelector('#main .chap-body');
    if(!target||target.querySelector('.terminal-lab'))return;
    const section=document.createElement('section');section.className='terminal-lab';
    section.innerHTML='<h3>Практика: мини-терминал</h3><p>Учебная симуляция, не настоящая оболочка. Попробуй выполнить задания по очереди.</p><div class="terminal-task" aria-live="polite"></div><pre class="terminal-output" aria-live="polite" aria-label="Вывод симулятора"></pre><form class="terminal-form"><label class="terminal-prompt" for="terminal-command"></label><input id="terminal-command" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="Введи команду" aria-label="Команда"><button type="submit">Выполнить</button></form><div class="terminal-actions"><button type="button" class="terminal-hint">Подсказка</button><button type="button" class="terminal-reset">Заново</button></div><p class="terminal-feedback" aria-live="polite"></p>';
    target.append(section);
    const $=s=>section.querySelector(s),out=$('.terminal-output'),input=$('input'),task=$('.terminal-task'),feedback=$('.terminal-feedback'),prompt=$('.terminal-prompt');
    let t=createTerminal(),index=0;
    const tasks=[
      ['Покажи текущую папку.','pwd',(cmd,r)=>cmd==='pwd'&&r.ok],
      ['Посмотри, что в ней находится.','ls',(cmd,r)=>['ls','dir'].includes(cmd)&&r.ok],
      ['Перейди в папку it-lab.','cd it-lab',(cmd,r)=>cmd.startsWith('cd ')&&r.ok&&r.cwd==='/home/student/it-lab'],
      ['Найди имя файла в папке.','ls',(cmd,r)=>['ls','dir'].includes(cmd)&&r.ok&&r.output==='main.py'],
      ['Попробуй перейти в main.py. Что произойдёт?','cd main.py',(cmd,r)=>cmd.startsWith('cd ')&&!r.ok&&r.output.includes('Не каталог')],
      ['Вернись на уровень выше.','cd ..',(cmd,r)=>cmd.startsWith('cd ')&&r.ok&&r.cwd==='/home/student']
    ];
    function render(){prompt.textContent=t.cwd()+' $';task.textContent=index<tasks.length?(index+1)+' / '+tasks.length+' · '+tasks[index][0]:'Все задания выполнены. Повтори команды в настоящем терминале.';}
    function log(s){out.textContent+=(out.textContent?'\n':'')+s;out.scrollTop=out.scrollHeight;}
    $('form').addEventListener('submit',ev=>{ev.preventDefault();let line=input.value.trim().replace(/\s+/g,' ');if(!line)return;const before=t.cwd(),r=t.execute(line);log(before+' $ '+line+(r.output?'\n'+r.output:''));if(index<tasks.length&&tasks[index][2](line,r)){index++;feedback.textContent='Верно!';}else feedback.textContent=r.ok?'Команда выполнена. Продолжи текущее задание.':r.output;input.value='';render();input.focus();});
    $('.terminal-hint').addEventListener('click',()=>{feedback.textContent=index<tasks.length?'Попробуй: '+tasks[index][1]:'Все задания выполнены.';input.focus();});
    $('.terminal-reset').addEventListener('click',()=>{t=createTerminal();index=0;out.textContent='';feedback.textContent='';input.value='';render();input.focus();});
    render();
  }
  function boot(){mount();const main=document.getElementById('main');if(main)new MutationObserver(mount).observe(main,{childList:true,subtree:true});window.addEventListener('hashchange',()=>setTimeout(mount,0));}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
