let Y=new Date().getFullYear(),dirty=false,sel=null,move=false;tab='today';
const od=draw,oe=edit,os=done,odel=del,oset=settings,orows=rows;
const yearOf=x=>+(x.date||'').slice(0,4)||x.y||+(x.sown||'').slice(0,4)||new Date().getFullYear();
const inYear=x=>!['plants','tasks'].includes(tab)||yearOf(x)==Y;
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
history.replaceState({t:'today'},'');
onpopstate=e=>{dirty=false;tab=e.state?.t||'today';draw()};
const leave=()=>!dirty||confirm('Запись не сохранена. Выйти без сохранения?');
go=t=>{if(!leave())return;dirty=false;tab=t;sel=cur=null;history.pushState({t},'');draw();scrollTo(0,0)};
edit=id=>{oe(id);history.pushState({t:tab,form:1},'');dirty=false;
 $('m').oninput=e=>{if($('title'))dirty=true};
 for(const b of $('m').querySelectorAll('button'))if(b.textContent=='Отмена')b.onclick=()=>{if(leave())history.back()};
 if($('pv'))$('pv').insertAdjacentHTML('afterend','<button onclick="pic=\'\';dirty=true;$(\'pv\').hidden=true">✖ Убрать фото</button>')};
done=()=>{const isNew=!cur;os();if(!$('title')){if(isNew){list(tab)[0].y=Y;save()}history.back()}};
del=()=>{odel();if(!$('title'))history.back()};
nav=()=>{$('n').innerHTML=[['today','🏠','Сегодня'],['plants','🌱','Растения'],['map','🗺️','Дача'],['buy','🛒','Купить'],['set','☰','Ещё']].filter(a=>a[0]!='map'||D.on.map!==false).map(([k,i,n])=>`<button class="${k==tab?'on':''}" onclick="go('${k}')"><span>${i}</span>${n}</button>`).join('')};
const yearBar=()=>`<div class="row"><button onclick="Y--;sel=null;draw()">◀ ${Y-1}</button><button class="main">${Y}</button><button onclick="Y++;sel=null;draw()">${Y+1} ▶</button></div>`;
draw=()=>{dirty=false;$('m').style.zoom=D.big?1.2:1;nav();
 if(tab=='today')return today();if(tab=='map')return map();if(tab=='cat')return catalog();
 od();
 if(tab=='plants'||tab=='tasks'){$('m').insertAdjacentHTML('afterbegin',yearBar());
  const old=list(tab).filter(x=>yearOf(x)==Y-1);
  if(old.length)$('m').insertAdjacentHTML('beforeend',`<details class="item"><summary>Что было в ${Y-1} году (${old.length})</summary>${old.map(x=>`<div>• ${esc(x.title)} ${ru(x.date||x.sown)} ${esc(x.rate||'')}</div>`).join('')}<button onclick="copyYear()">Перенести в ${Y}</button></details>`)}
};
function copyYear(){const a=list(tab),have=a.filter(x=>yearOf(x)==Y).map(x=>x.title);
 for(const x of a.filter(x=>yearOf(x)==Y-1&&!have.includes(x.title))){
  const c={...x,id:newId(),y:Y,done:0,sown:'',pick:'',out:'',diary:[]};
  if(x.date)c.date=Y+(x.date.slice(4)=='-02-29'?'-02-28':x.date.slice(4));
  a.push(c)}
 save();draw()};
rows=q=>{orows(q);if(tab=='plants')for(const b of $('r').querySelectorAll('.item')){
 const id=b.innerHTML.match(/edit\('(\w+)'\)/)[1],x=list('plants').find(p=>p.id==id);
 b.insertAdjacentHTML('beforeend',`<label class="btn">📷 Фото в дневник<input type="file" accept="image/*" hidden onchange="diary('${id}',this)"></label>`+((x.diary||[]).length?`<details><summary>Дневник (${x.diary.length})</summary>${x.diary.map((d,i)=>`<div>${ru(d.d)}<img src="${esc(d.p)}" alt="Фото"><button onclick="delShot('${id}',${i})">Удалить фото</button></div>`).join('')}</details>`:''))}};
async function diary(id,el){if(!el.files[0])return;const keep=pic;pic='';const t=document.createElement('img');t.id='pv';$('m').append(t);await photo(el);t.remove();
 const x=list('plants').find(p=>p.id==id);(x.diary||(x.diary=[])).push({d:day(),p:pic});pic=keep;save();draw()}
function delShot(id,i){if(confirm('Удалить фото?')){list('plants').find(p=>p.id==id).diary.splice(i,1);save();draw()}}
function today(){
 const t=list('tasks').filter(x=>!x.done&&x.date&&x.date<=day()),stale=!D.backup||Date.now()-D.backup>30*864e5;
 $('m').innerHTML=`<h2>Сегодня ${ru(day())}</h2>${stale&&Object.values(D.items).some(a=>a.length)?'<div class="warn">Пора сохранить копию записей.<button onclick="backup();draw()">💾 Сохранить копию</button></div>':''}
 ${t.map(x=>`<button onclick="finish('${x.id}')">⬜ ${esc(x.title)} (${ru(x.date)})</button>`).join('')||'<p>На сегодня дел нет.</p>'}
 <h2>Добавить дело на сегодня</h2>${['💧 Полить','🧪 Подкормить','🌬️ Проветрить теплицу','🧺 Собрать урожай','🌿 Прополоть'].map(n=>`<button onclick="quick('${n}')">${n}</button>`).join('')}
 <button class="main" onclick="go('notes');edit()">📝 Записать заметку</button><button onclick="go('tasks')">📅 Все дела и план</button><button onclick="go('weather')">🌤️ Погода и заморозки</button>`;
}
function quick(n){list('tasks').unshift({id:newId(),title:n,date:day(),y:new Date().getFullYear()});save();draw()}
function finish(id){list('tasks').find(x=>x.id==id).done=1;save();draw()}
const KIND={bed:['🥕 Грядка',34,10,'#b98a62'],house:['🏡 Теплица',30,22,'#bfe3ee'],tree:['🌳 Дерево',16,12,'#8fca74'],bush:['🫐 Куст',12,9,'#b5dc8c'],flower:['🌷 Клумба',20,12,'#f5c3d5'],home:['🏠 Дом',30,18,'#d9d2c5']};
const ACT=['Полито','Опрыскано','Опылено','Подкормлено','Урожай собран'];
const plan=()=>{D.map=D.map||{};return D.map[Y]||(D.map[Y]=[])};
let steps=[];
const snapMap=()=>steps.push([Y,JSON.stringify(plan())]);
function undo(){const s=steps.pop();if(!s)return alert('Отменять нечего');Y=s[0];D.map[Y]=JSON.parse(s[1]);sel=null;save();draw()}
function dup(){const o=obj();snapMap();sel=newId();plan().push({...o,id:sel,log:[],note:'',x:Math.max(0,Math.min(100-o.w,o.x+4)),y:Math.max(0,Math.min(100-o.h,o.y+4))});save();draw()}
function map(){
 const a=plan(),o=a.find(x=>x.id==sel);
 $('m').innerHTML=yearBar()+`<button onclick="move=!move;draw()">${move?'✅ Закончить расстановку':'✋ Расставить и добавить'}</button>
 ${move?`<div class="row" style="flex-wrap:wrap">${Object.entries(KIND).map(([k,v])=>`<button style="width:48%" onclick="addObj('${k}')">＋ ${v[0]}</button>`).join('')}</div>`:''}
 ${move?'<button onclick="undo()">↶ Отменить действие</button>':''}
 ${!a.length&&D.map[Y-1]?.length?`<button onclick="copyMap()">Взять план ${Y-1} года</button>`:''}
 <div id="plan" style="position:relative;height:520px;background:#e4efd8 repeating-linear-gradient(90deg,#0002 0 1px,transparent 1px 10%);color:#111;border:3px solid #1f5130;margin-top:8px;overflow:hidden">${a.map(x=>`<div data-id="${x.id}" style="position:absolute;left:${x.x}%;top:${x.y}%;width:${x.w}%;height:${x.h}%;background:${KIND[x.k][3]};border:${x.id==sel?'4px solid #c0392b':'1px solid #333'};font-size:14px;border-radius:8px;text-align:center;overflow:hidden;${move?'touch-action:none':''}">${esc(x.name||KIND[x.k][0])}</div>`).join('')}</div>
 <div id="p">${o?panel(o):'<p>Нажмите на предмет, чтобы отметить уход.</p>'}</div>`;
 for(const el of $('plan').children){const x=a.find(i=>i.id==el.dataset.id);
  el.onclick=()=>{if(!move){sel=x.id;draw()}};
  el.onpointerdown=e=>{if(!move)return;sel=x.id;el.setPointerCapture(e.pointerId);const r=$('plan').getBoundingClientRect(),sx=e.clientX,sy=e.clientY,bx=x.x,by=x.y,before=JSON.stringify(a),sn=v=>Math.round(v/2)*2;
   el.onpointermove=m=>{x.x=Math.max(0,Math.min(100-x.w,sn(bx+(m.clientX-sx)/r.width*100)));x.y=Math.max(0,Math.min(100-x.h,sn(by+(m.clientY-sy)/r.height*100)));el.style.left=x.x+'%';el.style.top=x.y+'%'};
   el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;if(x.x!=bx||x.y!=by)steps.push([Y,before]);save();draw()}}}
}
function panel(o){const log=o.log||[];return `<div class="item"><b>${KIND[o.k][0]}</b><label>Что здесь растёт</label><input value="${esc(o.name)}" onchange="setObj('name',this.value)">
 ${move?`<div class="row"><button onclick="size(1.2)">Больше</button><button onclick="size(.8)">Меньше</button></div><button onclick="dup()">⧉ Сделать копию</button><button onclick="turn()">🔄 Повернуть</button><button onclick="delObj()">🗑️ Убрать</button>`:
 ACT.map((n,i)=>`<button onclick="mark(${i})">${log.some(l=>l.d==day()&&l.a==n)?'✅':'⬜'} ${n}</button>`).join('')+`<label>Комментарий</label><textarea onchange="setObj('note',this.value)">${esc(o.note)}</textarea><details><summary>История</summary>${log.slice().reverse().map(l=>`<div>${ru(l.d)} — ${esc(l.a)}</div>`).join('')}</details>`}</div>`}
const obj=()=>plan().find(x=>x.id==sel);
function addObj(k){snapMap();const [,w,h]=KIND[k],a=plan();let px=2,py=2;
 search:for(let y=2;y<=100-h;y+=2)for(let x=2;x<=100-w;x+=2)if(!a.some(o=>x<o.x+o.w&&x+w>o.x&&y<o.y+o.h&&y+h>o.y)){px=x;py=y;break search}
 sel=newId();a.push({id:sel,k,w,h,x:px,y:py,name:''});save();draw()}
function setObj(k,v){obj()[k]=v;save()}
function size(f){const o=obj();snapMap();o.w=Math.max(8,Math.min(100,o.w*f));o.h=Math.max(6,Math.min(100,o.h*f));save();draw()}
function turn(){const o=obj();snapMap();[o.w,o.h]=[Math.min(100,o.h*1.5),o.w/1.5];save();draw()}
function delObj(){if(confirm('Убрать с плана?')){snapMap();D.map[Y]=plan().filter(x=>x.id!=sel);sel=null;save();draw()}}
function mark(i){const o=obj(),log=o.log||(o.log=[]),j=log.findIndex(l=>l.d==day()&&l.a==ACT[i]);j<0?log.push({d:day(),a:ACT[i]}):log.splice(j,1);save();draw()}
function copyMap(){D.map[Y]=D.map[Y-1].map(x=>({...x,log:[],note:''}));save();draw()}
const CAT={
'Овощи':'Томат: рассада в марте, в теплицу с середины мая|Перец и баклажан: рассада в конце февраля – марте, растить в теплице|Огурец: посев на рассаду в конце апреля|Кабачок, тыква, патиссон: рассада в начале мая|Капуста белокочанная, цветная, брокколи: рассада в апреле|Морковь, свёкла: посев в мае|Редис, репа, редька, дайкон: с конца апреля или в конце лета|Картофель: посадка в середине мая|Лук-севок, лук-порей, шалот: весна|Чеснок озимый: посадка в конце сентября – начале октября|Горох, бобы: май|Фасоль: в начале июня',
'Зелень':'Укроп|Петрушка|Салат|Шпинат|Щавель|Руккола|Базилик: только в тепле|Кинза|Сельдерей|Мята и мелисса|Ревень',
'Ягоды и деревья':'Клубника|Малина|Смородина|Крыжовник|Жимолость|Черника садовая|Облепиха|Ирга|Яблоня зимостойких сортов|Груша|Вишня|Слива',
'Цветы':'Тюльпаны и нарциссы: посадка в сентябре|Пионы|Флоксы|Лилейники|Астры|Бархатцы|Петуния|Георгины|Розы: укрывать на зиму|Гортензия',
'Удобрения и почва':'Компост|Перегной|Зола: калий, снижает кислотность|Доломитовая мука: раскисление почвы|Мочевина: азот, весной|Аммиачная селитра: азот|Суперфосфат: фосфор|Сульфат калия: калий, конец лета|Нитроаммофоска: комплексное|Монофосфат калия|Борная кислота: для завязи|Торф|Биогумус|Грунт для рассады|Мульча',
'Защита и инвентарь':'Фитоспорин: от болезней|Медный купорос|Бордоская смесь|Зелёное мыло: от тли|Укрывной материал|Плёнка для теплицы|Секатор|Лейка|Шланг|Колышки и подвязки|Торфяные горшочки|Кассеты для рассады'};
const CL=Object.entries(CAT).flatMap(([g,s])=>s.split('|').map(n=>({g,n})));
let grp='Овощи';
function catalog(){$('m').innerHTML=`<h2>Справочник: юг Петербурга</h2><p class="warn">Сроки примерные, смотрите прогноз. Средства применяйте по инструкции.</p><input id="q" placeholder="🔍 Искать во всех разделах" oninput="find()"><div class="chips">${Object.keys(CAT).map(g=>`<button onclick="grp='${g}';$('q').value='';find()">${g}</button>`).join('')}</div><div id="c"></div>`;find()}
function find(){const q=$('q').value.trim().toLowerCase().replace(/ё/g,'е');
 for(const b of $('m').querySelectorAll('.chips button'))b.className=!q&&b.textContent==grp?'main':'';
 const res=CL.map((c,i)=>({...c,i})).filter(c=>q?c.n.toLowerCase().replace(/ё/g,'е').includes(q):c.g==grp);
 $('c').innerHTML=res.map(c=>{const [n,info]=c.n.split(': ');return `<details class="item" ontoggle="more(this,${c.i})"><summary><b>${n}</b></summary><p>${info||c.g}</p>${c.i<CL.findIndex(x=>x.g=='Удобрения и почва')?`<button onclick="take('plants',${c.i})">＋ В мои растения</button>`:''}<button onclick="take('buy',${c.i})">🛒 В покупки</button></details>`}).join('')||'<p>Ничего не найдено.</p>'}
function take(k,i){const [n,info]=CL[i].n.split(': ');list(k).unshift({id:newId(),title:n,text:info||'',y:new Date().getFullYear()});save();alert('Добавлено: '+n)}
settings=()=>{oset();$('m').insertAdjacentHTML('afterbegin',`<button class="main" onclick="go('cat')">📚 Справочник</button>${[['tasks','✅ Дела'],['notes','📝 Заметки'],['beds','🟫 Грядки и севооборот']].map(([k,n])=>`<button onclick="go('${k}')">${n}</button>`).join('')}<button onclick="D.big=!D.big;save();draw()">🔠 ${D.big?'Обычный':'Крупнее'} текст</button>`);
 $('m').insertAdjacentHTML('beforeend',`<button onclick="D.on.map=D.on.map===false;save();draw()">${D.on.map!==false?'✅ Включено':'⬜ Выключено'}: План дачи</button>`)};
const ob=backup;backup=()=>{D.backup=Date.now();save();ob()};
function clean(n){
 const bad=()=>{throw new Error('bad')},obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:bad(),arr=v=>Array.isArray(v)?v:bad();
 const id=v=>/^[a-z0-9]+$/i.test(v)?v:bad(),num=v=>Number.isFinite(v)?v:bad();
 const img=v=>!v||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)?v:bad();
 const str=o=>{for(const k of ['title','text','cat','rate','fam','qty','name','note','date','sown','pick','out','until'])if(k in o&&typeof o[k]!='string')bad()};
 obj(n);obj(n.on);
 for(const [k,a] of Object.entries(obj(n.items))){if(!Object.hasOwn(S,k))bad();
  for(const x of arr(a)){obj(x);id(x.id);str(x);if(typeof x.title!='string')bad();img(x.photo);
   if('y' in x)num(x.y);if('year' in x)num(x.year);
   for(const h of arr(x.hist||[])){num(h.year);if(typeof h.fam!='string')bad()}
   for(const d of arr(x.diary||[])){img(d.p);if(typeof d.d!='string')bad()}}}
 for(const a of Object.values(obj(n.map||{})))for(const o of arr(a)){id(o.id);str(o);if(!Object.hasOwn(KIND,o.k))bad();[o.x,o.y,o.w,o.h].forEach(num);
  for(const l of arr(o.log||[]))if(typeof l.d!='string'||typeof l.a!='string')bad()}
 if(n.geo)arr(n.geo).forEach(num);
 return n}
async function restore(el){try{const n=clean(JSON.parse(await el.files[0].text()));
 if(!confirm('Заменить все записи записями из копии?'))return;
 await req('readwrite',s=>s.put(D,'prev'));D=n;await save();go('today')}catch{alert('Этот файл не подходит или повреждён. Записи не изменены.')}}
async function undoRestore(){const p=await req('readonly',s=>s.get('prev'));
 if(!p)return alert('Возвращать нечего');
 if(confirm('Вернуть записи, которые были до восстановления?')){D=p;await save();go('today')}}
const st=settings;settings=()=>{st();$('m').insertAdjacentHTML('beforeend','<button onclick="undoRestore()">↩️ Отменить восстановление</button>')};

const HINT={today:'Дела на сегодня и быстрые кнопки.',plants:'Ваши растения и сорта: даты посева, фото, оценка урожая.',map:'План участка: что где растёт и какой был уход.',buy:'Что купить в магазине. Купленное отмечайте «Готово».',notes:'Любые записи с бумажек: рецепты, советы, телефоны.',tasks:'Что и когда сделать. Здесь же план на будущий год.',beds:'Что росло на каждой грядке по годам, чтобы чередовать культуры.',stock:'Что уже лежит в сарае: удобрения, семена, грунт.',weather:'Прогноз на пять дней и предупреждение о заморозках.',cat:'Подсказки по растениям, удобрениям и инвентарю.',set:'Остальные разделы, настройки и копия записей.'};
const dr=draw;draw=()=>{dr();$('m').insertAdjacentHTML('afterbegin',`<p class="hint">${HINT[tab]||''}</p>`)};

const B='https://fb.ru/article/178802/sorta-tomatov-dlya-leningradskoy-oblasti-sorta-tomatov-dlya-teplits-i-otkryitogo-grunta',O='https://orchardo.ru/31657-tomatyi-dlya-leningradskoy-oblasti-sorta.html',K='https://2sotki.ru/vyraschivanie-skorospelyh-kultur-v-usloviyah-leningradskoy-oblasti.html',Z='https://naked-science.ru/article/column/sorta-klubniki-dlya-lenin';
const INFO={
'Томат':['Свет и тепло. Рассаду перед высадкой закаливайте. Поливайте под корень, теплицу проветривайте: сырость помогает фитофторе. Не сажайте после картофеля, перца и баклажанов.',[['Ленинградский скороспелый','для теплицы',B],['Карлик 1185','для открытого грунта',B],['Невский','для плёночных укрытий',B],['Грунтовый грибовский 1180','для парника',B],['Северёнок','раннеспелый, грядки и плёнка',O],['Мишка на севере','раннеспелый салатный',O],['Сибирский скороспелый','80–90 дней, холодостойкий',K]]],
'Огурец':['Любит тёплую плодородную почву и тёплую воду. Корни неглубоко, поэтому рыхлите осторожно. Собирайте часто.',[['Герман','40–45 дней, хрустящие короткие плоды',K]]],
'Клубника':['Солнечное место без застоя воды. Мульчируйте, убирайте лишние усы, на новое место пересаживайте раз в 3–4 года.',[['Мальга','раннеспелый',Z],['Дульсинея','самый сладкий в исследовании НовГУ',Z],['Мунира','много растворимых веществ',Z]]],
'Картофель':['Клубни заранее прорастите на свету. Окучивайте 2 раза. Меняйте место каждый год.',[]],
'Морковь':['Рыхлая почва без свежего навоза. Всходы проредите, поливайте равномерно.',[]],
'Капуста':['Нужны солнце, влага и известкованная почва. Не сажайте после других капустных.',[]]};
function more(el,i){
 if(!el.open||el.dataset.done)return;el.dataset.done=1;
 const [n]=CL[i].n.split(': '),key=n.split(/[ ,]/)[0],inf=INFO[key],link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
 let h=inf?`<p>${inf[0]}</p>`:'';
 if(inf&&inf[1].length)h+=`<details><summary><b>Сорта (${inf[1].length})</b></summary>${inf[1].map(v=>`<p><b>${v[0]}</b>: ${v[1]}. ${link(v[2],'Источник')}<button onclick="takeSort('${key} ${v[0]}')">＋ В мои растения</button></p>`).join('')}</details>`;
 el.querySelector('p').insertAdjacentHTML('afterend',h+'<div class="wiki"></div>');
 const box=el.querySelector('.wiki'),names={'Томат':'Томат','Огурец':'Огурец обыкновенный','Перец':'Перец стручковый','Капуста':'Капуста огородная','Кабачок':'Кабачок','Клубника':'Клубника'};
 fetch('https://ru.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(names[key]||n.split(/[,:]/)[0])).then(r=>r.ok?r.json():Promise.reject()).then(w=>{
  if(w.type!='standard')return;
  box.innerHTML=(w.thumbnail?`<img src="${esc(w.thumbnail.source)}" alt="${esc(w.title)}">`:'')+`<p>${link(esc(w.content_urls.mobile.page),'Статья и фото: Википедия')}</p>`}).catch(()=>{delete el.dataset.done;el.dataset.done='';box.textContent='Фото появится при наличии интернета.'})}
function takeSort(n){list('plants').unshift({id:newId(),title:n,y:new Date().getFullYear()});save();alert('Добавлено: '+n)}

const nv=nav;nav=()=>{nv();for(const b of $('n').children){const k=b.getAttribute('onclick').match(/'(\w+)'/)[1];b.querySelector('span').innerHTML=`<img src="${k}.webp" alt="">`}};
const du=draw;draw=()=>{du();$('m').dataset.tab=tab;
 if(tab=='today')$('m').insertAdjacentHTML('afterbegin','<img class="banner" src="banner.webp" alt="">');
 const art={buy:'empty',notes:'note',tasks:'note'}[tab]||'can';
 for(const p of $('m').querySelectorAll('p'))if(/пока пусто|дел нет/.test(p.textContent)){p.className='empty';p.insertAdjacentHTML('afterbegin',`<img src="${art}.webp" alt="">`)}
 if(tab=='map')for(const el of $('plan').children){const o=plan().find(x=>x.id==el.dataset.id);
  el.style.background=`url(${o.k}.webp) center/100% 100% no-repeat`;el.style.border=o.id==sel?'3px dashed #c0392b':'0';
  el.innerHTML=`<span class="tag">${esc(o.name||KIND[o.k][0].slice(3))}</span>`}};
