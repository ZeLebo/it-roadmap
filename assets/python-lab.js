import { createPythonEditor } from './python-editor.js';
(() => {
  'use strict';
  const workerURL=new URL('python-worker.js?v=3',import.meta.url);
  let live;
  function mount(){
    if(live&&!live.section.isConnected){live.dispose();live=null;}
    if(!/^#t-(start|python)(?:--|$)/.test(location.hash))return;
    const target=document.querySelector('#main .chap-body');
    if(!target||target.querySelector('.python-lab'))return;
    const book=JSON.parse(document.getElementById('book-data').textContent);
    const examples=book.topics[0].blocks.filter(b=>b.type==='code'&&b.lang==='python');
    if(!examples.length)return;
    const isStart=book.topics[0].id==='start';
    const labels=isStart?['Первый запуск']:['Данные и цикл','CLI в памяти','CLI с сохранением JSON'];
    const inputs=isStart?['']:['','add Хлеб\nlist\nexit','add Хлеб\nadd Учёба\ndone 2\nlist\nexit'];
    const section=document.createElement('section');
    section.className='python-lab';
    section.innerHTML='<header class="python-lab-heading"><div><h3>Python-песочница</h3><span>Настоящий Python в браузере</span></div><span class="python-runtime">CPython / WebAssembly</span></header><p>Меняй код и запускай его. Первый запуск загружает интерпретатор с этого сайта (около 13 МБ); код выполняется в браузере. Временные файлы сохраняются между запусками до сброса среды; файлы компьютера не подключены.</p><div class="python-example-row"><label for="python-example">Пример из урока</label><select id="python-example"></select><button type="button" class="python-load">Вставить пример</button></div><div class="python-editor-label">Код Python</div><div id="python-code" class="python-editor"></div><label for="python-input">Ввод для input() (по строке на вызов)</label><textarea id="python-input" rows="3" spellcheck="false" placeholder="Например: add Хлеб, list, exit — каждое на новой строке"></textarea><div class="python-actions"><button type="button" class="python-run">▶ Запустить</button><button type="button" class="python-stop" disabled>Остановить</button><button type="button" class="python-reset">Сбросить среду</button><span class="python-status" role="status">Готов к запуску</span></div><pre class="python-output" tabindex="0" aria-label="Вывод Python" aria-live="polite">Здесь появится результат.</pre>';
    const $=s=>section.querySelector(s),select=$('select'),editorHost=$('#python-code'),stdin=$('#python-input'),out=$('.python-output'),status=$('.python-status'),run=$('.python-run'),stop=$('.python-stop'),reset=$('.python-reset');
    target.append(section);
    const editor=createPythonEditor(editorHost,examples[0].code,()=>execute());
    examples.forEach((b,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=labels[i]||'Пример '+(i+1);select.append(option);});
    function setExample(){
      const i=Number(select.value);
      editor.value=examples[i].code;stdin.value=inputs[i]||'';
    }
    setExample();
    $('.python-load').addEventListener('click',()=>{setExample();editor.focus();});
    let worker,timer,busy=false;
    function write(text){out.textContent+=text;out.scrollTop=out.scrollHeight;}
    function setBusy(value){busy=value;run.disabled=value;stop.disabled=!value;}
    function finish(message){clearTimeout(timer);setBusy(false);status.textContent=message;}
    function terminate(message){worker?.terminate();worker=undefined;finish(message);}
    function limit(ms,message){clearTimeout(timer);timer=setTimeout(()=>{terminate(message);write('\n'+message+'\n');},ms);}
    function execute(){
      if(busy)return;
      if(!editor.value.trim()){status.textContent='Введи код Python';return;}
      out.textContent='';setBusy(true);status.textContent='Подготовка Python…';
      try{
        if(!worker){
          worker=new Worker(workerURL,{type:"module"});
          worker.onmessage=({data})=>{
            if(data.type==='loading'){status.textContent='Загружается интерпретатор…';limit(90000,'Не удалось загрузить Python. Обнови страницу и проверь соединение.');}
            else if(data.type==='running'){status.textContent='Выполняется…';limit(15000,'Время выполнения истекло. Среда сброшена.');}
            else if(data.type==='output')write(data.text);
            else if(data.type==='done'){finish(data.ok?'Выполнено':'Ошибка Python или загрузки');if(!out.textContent)out.textContent='Код завершился без вывода.';}
          };
          worker.onerror=ev=>{terminate('Не удалось запустить Python');write((ev.message||'Ошибка загрузки. Открой сайт через HTTP и проверь интернет.')+'\n');};
        }
        limit(90000,'Не удалось загрузить Python. Обнови страницу и проверь соединение.');
        worker.postMessage({code:editor.value,stdin:stdin.value});
      }catch(error){terminate('Не удалось запустить Python');write(String(error));}
    }
    run.addEventListener('click',execute);
    stop.addEventListener('click',()=>{terminate('Остановлено. Среда сброшена.');write('\nВыполнение остановлено.\n');});
    reset.addEventListener('click',()=>{terminate('Среда сброшена. Временные файлы удалены.');out.textContent='Здесь появится результат.';});
    target.querySelectorAll('.code').forEach(box=>{
      const source=box.querySelector('textarea[hidden]')?.value;
      const i=examples.findIndex(example=>example.code===source);
      const bar=box.querySelector('.cbar .noprint');
      if(i<0||!bar||bar.querySelector('.python-open'))return;
      const button=document.createElement('button');
      button.type='button';button.className='btn sm ghost python-open';button.textContent='В песочницу';
      button.addEventListener('click',()=>{select.value=String(i);setExample();section.scrollIntoView({block:'start'});editor.focus({preventScroll:true});});
      bar.append(button);
    });
    live={section,dispose:()=>{clearTimeout(timer);worker?.terminate();editor.destroy();},pause:()=>terminate('Готов к запуску')};
  }
  function boot(){mount();const main=document.getElementById('main');if(main)new MutationObserver(mount).observe(main,{childList:true,subtree:true});window.addEventListener('hashchange',()=>setTimeout(mount,0));}
  window.addEventListener('pagehide',()=>live?.pause());
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
