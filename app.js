const FAM=['Паслёновые (томаты, перец, картофель)','Тыквенные (огурцы, кабачки)','Капустные (капуста, редис)','Луковые (лук, чеснок)','Корнеплоды (морковь, свёкла)','Бобовые (горох, фасоль)','Другое'];
const S={
plants:{icon:'🌱',name:'Растения',add:'растение',f:[['title','Название и сорт'],['sown','Дата посева','date'],['pick','Дата пикировки','date'],['out','Дата высадки','date'],['rate','Оценка сорта',['','5 — отлично','4 — хорошо','3 — средне','2 — плохо','1 — больше не сажать']],['text','Заметки','area'],['photo','Фото','photo']]},
buy:{icon:'🛒',name:'Купить',add:'покупку',check:1,f:[['title','Что купить'],['cat','Раздел',['Семена','Удобрения','Грунт и горшки','Инвентарь','Другое']],['photo','Фото упаковки','photo']]},
notes:{icon:'📝',name:'Заметки',add:'заметку',f:[['title','О чём заметка'],['text','Текст (можно надиктовать микрофоном на клавиатуре)','area'],['photo','Фото','photo']]},
tasks:{icon:'✅',name:'Дела',add:'дело',check:1,f:[['title','Что сделать'],['date','Когда','date'],['text','Подробности','area']]},
beds:{icon:'🟫',name:'Грядки',add:'грядку',f:[['title','Название (например, «Теплица»)'],['fam','Что растёт в этом году',FAM],['text','Сорта и заметки','area']]},
stock:{icon:'📦',name:'Запасы',add:'запас',f:[['title','Что есть'],['qty','Сколько'],['until','Годен до','date']]}};
let D={items:{},on:{plants:1,buy:1,notes:1}},tab='plants',cur=null,pic='';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv')};
const ru=d=>d?d.split('-').reverse().join('.'):'';
const db=new Promise((ok,no)=>{const r=indexedDB.open('garden',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const req=async(mode,fn)=>{const t=(await db).transaction('s',mode),r=fn(t.objectStore('s'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
let save=()=>req('readwrite',s=>s.put(D,'d')).catch(()=>alert('Не удалось сохранить. Проверьте свободное место в телефоне.'));
const list=k=>D.items[k]||(D.items[k]=[]);
function go(t){tab=t;cur=null;draw();scrollTo(0,0)}
function nav(){
 const keys=['plants','buy','notes','tasks','beds'].filter(k=>D.on[k]);
 $('n').innerHTML=keys.map(k=>`<button class="${k==tab?'on':''}" onclick="go('${k}')"><span>${S[k].icon}</span>${S[k].name}</button>`).join('');
}
function draw(){
 nav();if(tab=='set')return settings();if(tab=='weather')return weather();
 const s=S[tab];
 $('m').innerHTML=`<h2>${s.name}</h2><button class="main" onclick="edit()">＋ Добавить ${s.add}</button>
 ${tab=='buy'?'<button onclick="share()">📤 Отправить список семье</button>':''}
 <input placeholder="🔍 Найти" style="margin-top:12px" oninput="rows(this.value)"><div id="r"></div>`;
 rows('');
}
function rows(q){
 const s=S[tab],a=list(tab).filter(inYear).filter(x=>Object.entries(x).filter(e=>e[0]!='photo').join(' ').toLowerCase().includes(q.toLowerCase()));
 if(tab=='tasks')a.sort((x,y)=>(x.done||0)-(y.done||0)||(x.date||'9').localeCompare(y.date||'9'));
 $('r').innerHTML=a.map(x=>`<div class="item ${x.done?'done':''}"><b>${esc(x.title)}</b>
 ${s.f.slice(1).filter(f=>f[2]!='photo'&&x[f[0]]).map(f=>`<div>${f[2]=='date'?f[1]+': '+ru(x[f[0]]):esc(x[f[0]])}</div>`).join('')}
 ${(x.hist||[]).map(h=>`<div>${h.year}: ${esc(h.fam)}</div>`).join('')}
 ${x.photo?`<img src="${esc(x.photo)}" alt="Фото">`:''}
 ${s.check?`<button onclick="tick('${x.id}')">${x.done?'↩️ Вернуть в список':'✔️ Готово'}</button>`:''}
 ${tab=='tasks'&&!x.done&&x.date?`<a class="btn" target="_blank" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(x.title)}&dates=${x.date.replace(/-/g,'')}T090000/${x.date.replace(/-/g,'')}T093000">🔔 Напомнить в календаре</a>`:''}
 <button onclick="edit('${x.id}')">✏️ Изменить</button></div>`).join('')||'<p>Здесь пока пусто.</p>';
}
function tick(id){const x=list(tab).find(x=>x.id==id);x.done=x.done?0:1;save();draw()}
function edit(id){
 cur=list(tab).find(x=>x.id==id)||null;pic=cur?.photo||'';const x=cur||{};
 $('m').innerHTML=`<h2>${cur?'Изменить':'Добавить '+S[tab].add}</h2>`+S[tab].f.map(([k,l,t])=>{
  const v=esc(x[k]);let h;
  if(Array.isArray(t))h=`<select id="${k}">${t.map(o=>`<option ${o==x[k]?'selected':''}>${o}</option>`).join('')}</select>`;
  else if(t=='area')h=`<textarea id="${k}">${v}</textarea>`;
  else if(t=='photo')h=`<input type="file" accept="image/*" onchange="photo(this)"><img id="pv" src="${esc(pic)}" ${pic?'':'hidden'}>`;
  else h=`<input id="${k}" type="${t||'text'}" value="${v}">`;
  return `<label>${l}</label>${h}`}).join('')+
 `<button class="main" onclick="done()">💾 Сохранить</button><button onclick="draw()">Отмена</button>${cur?'<button onclick="del()">🗑️ Удалить</button>':''}`;
 scrollTo(0,0);
}
async function shrink(f){
 let b,u;
 try{b=await createImageBitmap(f)}catch{u=URL.createObjectURL(f);b=new Image();b.src=u;await b.decode()}
 const k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');
 c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
 if(u)URL.revokeObjectURL(u);
 return {p:c.toDataURL('image/jpeg',.7),r:c.width/c.height}
}
async function pickImg(el){
 const f=el.files[0];el.value='';if(!f)return;
 try{return await shrink(f)}catch{alert('Не удалось открыть фото. Попробуйте JPG или PNG либо сделайте снимок экрана с этим фото.')}
}
async function photo(el){const x=await pickImg(el);if(!x)return;pic=x.p;$('pv').src=pic;$('pv').hidden=false}
async function done(){
 const x={...cur,id:cur?.id||Date.now().toString(36)};
 for(const [k,,t] of S[tab].f)x[k]=t=='photo'?pic:$(k).value.trim();
 if(!x.title)return alert('Напишите название');
 if(tab=='beds'){
  const y=new Date().getFullYear();x.hist=x.hist||[];
  if(cur&&cur.year<y)x.hist=[{year:cur.year,fam:cur.fam},...x.hist];
  x.year=y;
  if(x.fam!='Другое'&&x.hist.some(h=>h.fam==x.fam&&y-h.year<3)&&!await ask('Здесь недавно уже росли растения этого семейства. Лучше посадить другое. Всё равно сохранить?'))return;
 }
 cur?list(tab).splice(list(tab).indexOf(cur),1,x):list(tab).unshift(x);save();draw();
}
async function del(){if(await ask('Удалить запись?')){list(tab).splice(list(tab).indexOf(cur),1);save();draw()}}
function share(){
 const text='Нужно купить:\n'+list('buy').filter(x=>!x.done).map(x=>'• '+x.title).join('\n');
 navigator.share?navigator.share({text}).catch(()=>{}):navigator.clipboard.writeText(text).then(()=>alert('Список скопирован'));
}
function settings(){
 $('m').innerHTML=`<h2>Ещё</h2>${D.on.stock?'<button onclick="go(\'stock\')">📦 Запасы</button>':''}${D.on.weather?'<button onclick="go(\'weather\')">🌤️ Погода</button>':''}
 <h2 style="margin-top:24px">Разделы</h2>${['tasks','beds','stock','weather'].map(k=>`<button onclick="toggle('${k}')">${D.on[k]?'✅ Включено':'⬜ Выключено'}: ${k=='weather'?'Погода':S[k].name}</button>`).join('')}
 <h2 style="margin-top:24px">Копия записей</h2><button class="main" onclick="backup()">Сохранить копию</button>
 <label>Восстановить из копии</label><input type="file" accept=".json" onchange="restore(this)">`;
}
function toggle(k){D.on[k]=!D.on[k];save();draw()}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download='zametki-'+day()+'.json';a.click()}
function weather(){
 $('m').innerHTML=`<h2>Погода на даче</h2><div id="w">${D.geo?'Загружаю…':'Один раз укажите место, стоя на даче.'}</div><button onclick="locate()">📍 Я сейчас на даче</button>`;
 if(D.geo)forecast();
}
function locate(){navigator.geolocation.getCurrentPosition(p=>{D.geo=[p.coords.latitude,p.coords.longitude];save();draw()},()=>alert('Разрешите доступ к местоположению'))}
async function forecast(){
 try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${D.geo[0]}&longitude=${D.geo[1]}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=auto&forecast_days=5`);
 const d=(await r.json()).daily;
 const cold=d.time.filter((t,i)=>d.temperature_2m_min[i]<=2);
 $('w').innerHTML=(cold.length?`<p class="warn">❄️ Возможны заморозки: ${cold.map(ru).join(', ')}. Укройте рассаду!</p>`:'')+d.time.map((t,i)=>`<div class="item"><b>${ru(t)}</b><div>Ночью ${Math.round(d.temperature_2m_min[i])}°, днём ${Math.round(d.temperature_2m_max[i])}°</div><div>Осадки: ${d.precipitation_sum[i]} мм</div></div>`).join('');
 }catch{$('w').textContent='Нет связи. Попробуйте позже.'}
}
req('readonly',s=>s.get('d')).then(v=>{if(v)D=v;draw();navigator.storage?.persist?.()},()=>alert('Не удалось открыть записи. Перезапустите приложение.'));
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
