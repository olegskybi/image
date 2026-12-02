(()=>{
 const root=document.getElementById('ny27-winners');if(!root||root.dataset.ready)return;root.dataset.ready='true';
 const search=root.querySelector('.nw-search'),tabs=root.querySelector('.nw-tabs'),body=root.querySelector('tbody'),status=root.querySelector('.nw-status');
 let data=null,selected='draw-1',loading=false;
 function message(text,retry=false){const row=document.createElement('tr'),cell=document.createElement('td');cell.colSpan=3;cell.className='nw-message';cell.textContent=text;if(retry){const button=document.createElement('button');button.type='button';button.className='nw-retry';button.textContent='Повторить';button.addEventListener('click',load);cell.append(button);}row.append(cell);body.replaceChildren(row);status.textContent=text;}
 function render(){
  if(!data||loading)return;
  const query=search.value.trim().toLocaleLowerCase('ru');
  const drawRows=data.winners.filter(w=>w.drawId===selected);
  const rows=drawRows.filter(w=>w.participantId.toLocaleLowerCase('ru').includes(query));
  tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.draw===selected)));
  if(!rows.length){message(query?'По вашему запросу ничего не найдено':'Победителей пока нет');return;}
  const fragment=document.createDocumentFragment();
  rows.forEach(w=>{const row=document.createElement('tr');[w.participantId,w.name,w.prize].forEach(value=>{const cell=document.createElement('td');cell.textContent=value;row.append(cell);});fragment.append(row);});
  body.replaceChildren(fragment);status.textContent=`Найдено победителей: ${rows.length}`;
 }
 function validate(value){
  if(!value||value.version!==1||!Array.isArray(value.draws)||!value.draws.length||!Array.isArray(value.winners))throw new Error('Invalid data');
  const ids=new Set();for(const d of value.draws){if(!d||typeof d.id!=='string'||!d.id||typeof d.label!=='string'||!d.label||ids.has(d.id))throw new Error('Invalid draw');ids.add(d.id);}
  for(const w of value.winners){if(!w||!ids.has(w.drawId)||!['participantId','name','prize'].every(k=>typeof w[k]==='string'&&w[k].trim()))throw new Error('Invalid winner');}
  return value;
 }
 async function load(){
  if(loading)return;loading=true;root.setAttribute('aria-busy','true');message('Загрузка победителей…');
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
  try{const response=await fetch(root.dataset.source,{cache:'no-store',signal:controller.signal});if(!response.ok)throw new Error('Load failed');data=validate(await response.json());if(!data.draws.some(d=>d.id===selected))selected=data.draws[0].id;
   const fragment=document.createDocumentFragment();data.draws.forEach(d=>{const b=document.createElement('button');b.type='button';b.className='nw-tab';b.dataset.draw=d.id;b.textContent=d.label;b.setAttribute('aria-pressed',String(d.id===selected));fragment.append(b);});tabs.replaceChildren(fragment);loading=false;render();
  }catch{data=null;message('Не удалось загрузить победителей. Попробуйте ещё раз.',true);}
  finally{clearTimeout(timeout);loading=false;root.setAttribute('aria-busy','false');}
 }
 tabs.addEventListener('click',e=>{const b=e.target.closest('button[data-draw]');if(!b||!tabs.contains(b))return;selected=b.dataset.draw;render();});
 search.addEventListener('input',render);
 load();
})();