let pcat='';
let Y=new Date().getFullYear(),dirty=false,sel=null,move=false;tab='today';
const od=draw,oe=edit,os=done,odel=del,oset=settings,orows=rows;
const yearOf=x=>+(x.date||'').slice(0,4)||x.y||+(x.sown||'').slice(0,4)||new Date().getFullYear();
let bought=false;
const inYear=x=>tab=='buy'?!!x.done==bought:(tab=='plants'&&pcat&&x.cat!=pcat)?false:!['plants','tasks'].includes(tab)||yearOf(x)==Y;
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
history.replaceState({t:'today'},'');
onpopstate=e=>{dirty=false;tab=e.state?.t||'today';draw()};
const leave=async()=>!dirty||ask('Запись не сохранена. Выйти без сохранения?');
go=t=>{if(dirty){leave().then(ok=>{if(ok){dirty=false;go(t)}});return}dirty=false;tab=t;sel=cur=null;history.pushState({t},'');draw();scrollTo(0,0)};
edit=id=>{oe(id);history.pushState({t:tab,form:1},'');dirty=false;
 $('m').oninput=e=>{if($('title'))dirty=true};
 for(const b of $('m').querySelectorAll('button'))if(b.textContent=='Отмена')b.onclick=()=>{leave().then(ok=>{if(ok){dirty=false;history.back()}})};
 if($('pv'))$('pv').insertAdjacentHTML('afterend','<button onclick="pic=\'\';dirty=true;$(\'pv\').hidden=true">✖ Убрать фото</button>')};
done=async()=>{const isNew=!cur;await os();if(!$('title')){if(isNew){list(tab)[0].y=Y;save()}history.back()}};
del=async()=>{await odel();if(!$('title'))history.back()};
nav=()=>{$('n').innerHTML=[['plants','🌱','Растения'],['map','🗺️','Дача'],['today','🏠','Сегодня'],['buy','🛒','Купить'],['set','☰','Ещё']].filter(a=>a[0]!='map'||D.on.map!==false).map(([k,i,n])=>`<button class="${k==tab?'on':''}" onclick="go('${k}')"><span>${i}</span>${n}</button>`).join('')};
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
async function diary(id,el){const s=await pickImg(el);if(!s)return;
 const x=list('plants').find(p=>p.id==id);(x.diary||(x.diary=[])).push({d:day(),p:s.p});save();draw()}
async function delShot(id,i){if(await ask('Удалить фото?')){list('plants').find(p=>p.id==id).diary.splice(i,1);save();draw()}}
function today(){
 const t=list('tasks').filter(x=>!x.done&&x.date&&x.date<=day()),stale=!D.backup||Date.now()-D.backup>30*864e5;
 $('m').innerHTML=`<h2>Сегодня ${ru(day())}</h2>${stale&&Object.values(D.items).some(a=>a.length)?'<div class="warn">Пора сохранить копию записей.<button onclick="backup();draw()">💾 Сохранить копию</button></div>':''}
 ${t.map(x=>`<button onclick="finish('${x.id}')">⬜ ${esc(x.title)} (${ru(x.date)})</button>`).join('')||'<p>Свободный день ✔️</p>'}
 <h2>Добавить дело на сегодня</h2>${[['water','Полить'],['feed','Подкормить'],['vent','Проветрить'],['harvest','Собрать урожай'],['weed','Прополоть'],['cover','Укрыть на ночь']].map(([i,n])=>`<button class="small" onclick="quick('${n}')"><img class="pic" src="a_${i}.webp" alt=""> ${n}</button>`).join('')}
 <button class="main" onclick="go('notes');edit()">📝 Записать заметку</button><button onclick="go('tasks')">📅 Все дела и план</button><button onclick="go('weather')">🌤️ Погода и заморозки</button>`;
}
function quick(n){list('tasks').unshift({id:newId(),title:n,date:day(),y:new Date().getFullYear()});save();draw()}
function finish(id){list('tasks').find(x=>x.id==id).done=1;save();draw()}
const KIND={bed:['🥕 Грядка',34,10,'#b98a62'],house:['🏡 Теплица',30,22,'#bfe3ee'],tree:['🌳 Дерево',16,12,'#8fca74'],bush:['🫐 Куст',12,9,'#b5dc8c'],flower:['🌷 Клумба',20,12,'#f5c3d5'],home:['🏠 Дом',30,18,'#d9d2c5']};
const ACT=['Полито','Опрыскано','Опылено','Подкормлено','Урожай собран'];
const plan=()=>{D.map=D.map||{};return D.map[Y]||(D.map[Y]=[])};
let steps=[];
const snapMap=()=>steps.push([Y,JSON.stringify(plan()),JSON.stringify(lines())]);
function undo(){const s=steps.pop();if(!s)return alert('Отменять нечего');Y=s[0];D.map[Y]=JSON.parse(s[1]);D.lines[Y]=JSON.parse(s[2]||'[]');sel=null;save();draw()}
function dup(){const o=obj();snapMap();sel=newId();plan().push({...o,lock:0,id:sel,log:[],note:'',x:Math.max(0,Math.min(100-o.w,o.x+4)),y:Math.max(0,Math.min(100-o.h,o.y+4))});save();draw()}
function map(){
 const a=plan(),o=a.find(x=>x.id==sel);
 $('m').innerHTML=yearBar()+`<button onclick="move=!move;draw()">${move?'✅ Закончить расстановку':'✋ Расставить и добавить'}</button>
 ${move?`<div class="row" style="flex-wrap:wrap">${Object.entries(KIND).map(([k,v])=>`<button style="width:48%" onclick="addObj('${k}')">＋ ${v[0]}</button>`).join('')}</div>`:''}
 ${move?'<button onclick="undo()">↶ Отменить действие</button><label class="btn">🛰️ Фото участка под макет<input type="file" accept="image/*" hidden onchange="setBg(this)"></label>'+(D.bg?'<button onclick="delete D.bg;save();draw()">Убрать фото</button>':''):''}
 ${!a.length&&D.map[Y-1]?.length?`<button onclick="copyMap()">Взять план ${Y-1} года</button>`:''}
 <div id="plan" style="position:relative;height:520px;background:#e4efd8 repeating-linear-gradient(90deg,#0002 0 1px,transparent 1px 10%);color:#111;border:3px solid #1f5130;margin-top:8px;overflow:hidden;${D.bg?`background:url(${D.bg.p}) center/100% 100%;height:auto;aspect-ratio:${D.bg.r}`:''}">${a.map(x=>`<div data-id="${x.id}" style="position:absolute;left:${x.x}%;top:${x.y}%;width:${x.w}%;height:${x.h}%;background:${KIND[x.k][3]};border:${x.id==sel?'4px solid #c0392b':'1px solid #333'};font-size:14px;border-radius:8px;text-align:center;overflow:hidden;${move?'touch-action:none':''}">${esc(x.name||KIND[x.k][0])}</div>`).join('')}</div>
 <div id="p">${o?panel(o):'<p>Нажмите на предмет, чтобы отметить уход.</p>'}</div>`;
 for(const el of $('plan').children){const x=a.find(i=>i.id==el.dataset.id);
  el.onclick=()=>{if(!move){sel=x.id;draw()}};
   if(move&&x.lock){el.style.touchAction='auto';el.onclick=()=>{sel=x.id;draw()}}
   el.onpointerdown=e=>{if(!move||x.lock)return;sel=x.id;el.setPointerCapture(e.pointerId);const P=$('plan'),sx=e.clientX,sy=e.clientY,bx=x.x,by=x.y,before=JSON.stringify(a);let on=false;
    el.onpointermove=m=>{const dx=m.clientX-sx,dy=m.clientY-sy;if(!on&&Math.hypot(dx,dy)<8)return;on=true;x.x=bx+dx/P.clientWidth*100;x.y=by+dy/P.clientHeight*100;fit(x);el.style.left=x.x+'%';el.style.top=x.y+'%'};
    el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;if(on)steps.push([Y,before,JSON.stringify(lines())]);save();draw()}}}
}
async function setBg(el){const x=await pickImg(el);if(!x)return;D.bg=x;save();draw()}
function panel(o){const log=o.log||[];return `<div class="item"><b>${KIND[o.k][0]}</b><label>Что здесь растёт</label><input value="${esc(o.name)}" onchange="setObj('name',this.value)">
 ${move?`<button onclick="szm=szm===sel?null:sel;draw()">${szm===o.id?'✅ Готово с размером':'📐 Изменить размер'}</button>${szm===o.id?[['Ширина',1,0],['Длина',0,1]].map(([n,a,b])=>`<div class="row" style="align-items:center"><button onclick="size(${-a},${-b})">−</button><b style="flex:1;text-align:center">${n}</b><button onclick="size(${a},${b})">＋</button></div>`).join(''):''}<button onclick="dup()">⧉ Сделать копию</button><button onclick="turn()">🔄 Повернуть</button><button onclick="delObj()">🗑️ Убрать</button>`:
 ACT.map((n,i)=>`<button onclick="mark(${i})">${log.some(l=>l.d==day()&&l.a==n)?'✅':'⬜'} ${n}</button>`).join('')+`<label>Комментарий</label><textarea onchange="setObj('note',this.value)">${esc(o.note)}</textarea><details><summary>История</summary>${log.slice().reverse().map(l=>`<div>${ru(l.d)} — ${esc(l.a)}</div>`).join('')}</details>`}</div>`}
const obj=()=>plan().find(x=>x.id==sel);
function addObj(k){snapMap();const [,w,h]=KIND[k],a=plan();let px=2,py=2;
 search:for(let y=2;y<=100-h;y+=2)for(let x=2;x<=100-w;x+=2)if(!a.some(o=>x<o.x+o.w&&x+w>o.x&&y<o.y+o.h&&y+h>o.y)){px=x;py=y;break search}
 sel=newId();a.push({id:sel,k,w,h,x:px,y:py,name:''});save();draw()}
function setObj(k,v){obj()[k]=v;save()}
function size(f){const o=obj();snapMap();o.w=Math.max(8,Math.min(100,o.w*f));o.h=Math.max(6,Math.min(100,o.h*f));save();draw()}
function turn(){const o=obj();snapMap();[o.w,o.h]=[Math.min(100,o.h*1.5),o.w/1.5];save();draw()}
async function delObj(){if(await ask('Убрать с плана?')){snapMap();D.map[Y]=plan().filter(x=>x.id!=sel);sel=null;save();draw()}}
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
 for(const a of Object.values(obj(n.map||{})))for(const o of arr(a)){id(o.id);str(o);if(!Object.hasOwn(KIND,o.k))bad();[o.x,o.y,o.w,o.h].forEach(num);['rot','sk'].forEach(k=>k in o&&num(o[k]));
  for(const l of arr(o.log||[]))if(typeof l.d!='string'||typeof l.a!='string')bad()}
 if(n.geo)arr(n.geo).forEach(num);delete n.wx;delete n.hist;
 for(const a of Object.values(obj(n.lines||{})))for(const l of arr(a)){id(l.id);if(!Object.hasOwn(PEN,l.k))bad();arr(l.pts).forEach(p=>arr(p).forEach(num))}
 return n}
async function restore(el){try{const n=clean(JSON.parse(await el.files[0].text()));
 if(!await ask('Заменить все записи записями из копии?'))return;
 await req('readwrite',s=>s.put(D,'prev'));D=n;await save();go('today')}catch{alert('Этот файл не подходит или повреждён. Записи не изменены.')}}
async function undoRestore(){const p=await req('readonly',s=>s.get('prev'));
 if(!p)return alert('Возвращать нечего');
 if(await ask('Вернуть записи, которые были до восстановления?')){D=p;await save();go('today')}}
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
 if(tab=='today')$('m').insertAdjacentHTML('afterbegin','<img class="banner" src="'+seasonImg()+'" alt="">');
 const art={buy:'empty',notes:'note',tasks:'note'}[tab]||'can';
 for(const p of $('m').querySelectorAll('p'))if(/пока пусто|дел нет/.test(p.textContent)){p.className='empty';p.insertAdjacentHTML('afterbegin',`<img src="${art}.webp" alt="">`)}
 if(tab=='map')for(const el of $('plan').children){const o=plan().find(x=>x.id==el.dataset.id);
  el.style.background=IMG.includes(o.k)?`url(${IMGS[o.k+'.webp']}) center/100% 100% no-repeat`:KIND[o.k][3];el.style.border=o.id==sel?'3px dashed #c0392b':'0';
  el.innerHTML=`<span class="tag">${esc(o.name||KIND[o.k][0].replace(/^\S+ /,''))}</span>`}};

Object.assign(KIND,{lawn:['🌿 Зелёная зона',40,18,'#a9d58a'],play:['⚽ Игровая',30,16,'#f2d58b'],park:['🚗 Парковка',26,18,'#b9b9b4'],water:['💧 Вода',14,9,'#9fd0e8'],compost:['♻️ Компост',14,9,'#a5835f'],shed:['🛖 Сарай',20,14,'#c9a27a']});
const PEN={path:['Тропинка','#c9a56b',10,''],road:['Дорожка','#9b968c',22,''],fence:['Забор','#7a4a24',6,'8 5']};
let pen='';
const lines=()=>{D.lines=D.lines||{};return D.lines[Y]||(D.lines[Y]=[])};
const cm=copyMap;copyMap=()=>{lines().push(...((D.lines||{})[Y-1]||[]));cm()};
const d3=draw;draw=()=>{d3();
 if(tab=='buy')$('r').insertAdjacentHTML('beforebegin',`<div class="row"><button class="${bought?'':'main'}" onclick="bought=false;draw()">Купить</button><button class="${bought?'main':''}" onclick="bought=true;draw()">Куплено</button></div>`);
 if(tab=='today'){const c=frost();if(c.length)$('m').insertAdjacentHTML('afterbegin',`<p class="warn">❄️ Возможны заморозки: ${c.map(ru).join(', ')}</p>`);}
 if(tab=='map')tools()};
function tools(){const P=$('plan');
 if(move){const old=$('m').querySelector('div.row[style*="flex-wrap"]');if(old)old.outerHTML=picker()}
 $('m').insertAdjacentHTML('afterbegin',`<button class="fsb" onclick="fs=!fs;draw()">${fs?'✕ Выйти из полного экрана':'⛶ На весь экран'}</button>`);
 if(!move&&$('p'))for(const b of $('p').querySelectorAll('button')){const k=Object.keys(ACTI).find(n=>b.textContent.includes(n));if(k)b.insertAdjacentHTML('afterbegin',`<img class="pic" src="a_${ACTI[k]}.webp" alt="">`)}
 for(const el of P.children){const o=plan().find(x=>x.id==el.dataset.id);el.style.zIndex=['lawn','play','park'].includes(o.k)?0:2;el.style.transform=`rotate(${o.rot||0}deg) skewX(${o.sk||0}deg)`;
  if(o.lock)el.insertAdjacentHTML('afterbegin','🔒 ');
  if(move&&o.id==sel&&szm===o.id&&!o.lock){el.insertAdjacentHTML('beforeend','<i class="grip">↘</i>');const g=el.lastChild;g.onclick=ev=>ev.stopPropagation();
   g.onpointerdown=ev=>{ev.stopPropagation();snapMap();g.setPointerCapture(ev.pointerId);const r=P.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY,w=o.w,h=o.h;
    const x0=o.x,y0=o.y;
    g.onpointermove=m=>{m.stopPropagation();o.x=x0;o.y=y0;o.w=w;o.h=h;const dx=m.clientX-sx,dy=m.clientY-sy;resize(o,w*r.width/100+lx(dx,dy,o),h*P.clientHeight/100+ly(dx,dy,o),r.width,P.clientHeight);Object.assign(el.style,{left:o.x+'%',top:o.y+'%',width:o.w+'%',height:o.h+'%'})};
    g.onpointerup=ev2=>{ev2.stopPropagation();save();draw()}}}}
 const W=P.clientWidth,H=P.clientHeight,px=l=>l.pts.map(p=>[p[0]*W/100,p[1]*H/100]).join(' ');
 const poly=l=>`<polyline points="${px(l)}" fill="none" stroke="${l.k=='fence'?PEN.fence[1]:'url(#t_'+l.k+')'}" stroke-width="${PEN[l.k][2]}" stroke-dasharray="${PEN[l.k][3]}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const defs=['path','road','gravel'].map(k=>`<pattern id="t_${k}" patternUnits="userSpaceOnUse" width="48" height="48"><image href="t_${k}.webp" width="48" height="48" preserveAspectRatio="none"/></pattern>`).join('');
 P.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none"><defs>${defs}</defs>${lines().map(poly).join('')}</svg>`);
 if(!move||!D.adv){pen='';return}
 P.insertAdjacentHTML('beforebegin',`<div class="chips">${[...Object.entries(PEN).map(([k,v])=>[k,'✏️ '+v[0]]),['erase','🧽 Стереть линию']].map(([k,n])=>`<button class="${pen==k?'main':''}" onclick="pen=pen=='${k}'?'':'${k}';draw()">${n}</button>`).join('')}</div>${pen?'<p class="hint">'+(pen=='erase'?'Коснитесь линии, чтобы стереть.':'Ведите пальцем по плану.')+'</p>':''}`);
 if(!pen)return;
 P.insertAdjacentHTML('beforeend','<div style="position:absolute;inset:0;z-index:5;touch-action:none"></div>');
 const t=P.lastChild,svg=t.previousSibling,at=ev=>{const r=t.getBoundingClientRect();return [(ev.clientX-r.left)/r.width*100,(ev.clientY-r.top)/r.height*100].map(v=>Math.round(Math.max(0,Math.min(100,v))*10)/10)};
 let cur2=null;
 t.onpointerdown=ev=>{const p=at(ev);
  if(pen=='erase'){const i=lines().findIndex(l=>l.pts.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<4));if(i>=0){snapMap();lines().splice(i,1);save();draw()}return}
  t.setPointerCapture(ev.pointerId);cur2={id:newId(),k:pen,pts:[p]};svg.insertAdjacentHTML('beforeend',poly(cur2))};
 t.onpointermove=ev=>{if(!cur2)return;const p=at(ev),q=cur2.pts.at(-1);if(Math.hypot(p[0]-q[0],p[1]-q[1])>1.5){cur2.pts.push(p);svg.lastChild.setAttribute('points',px(cur2))}};
 t.onpointerup=()=>{if(cur2&&cur2.pts.length>1){snapMap();lines().push(cur2);save()}cur2=null;draw()}}
// урожай и повторы
S.harvest={icon:'🧺',name:'Урожай',add:'сбор урожая',f:[['title','Что собрали'],['qty','Сколько (кг, штук, банок)'],['date','Когда','date'],['text','Впечатления','area']]};
const EVERY={'каждый день':1,'каждые 3 дня':3,'каждую неделю':7,'каждые 2 недели':14,'каждый месяц':30};
S.tasks.f.push(['every','Повторять',['',...Object.keys(EVERY)]]);
function repeat(x){if(x&&x.done&&EVERY[x.every]&&!x.next){const d=new Date();d.setDate(d.getDate()+EVERY[x.every]);x.next=1;list('tasks').push({...x,id:newId(),done:0,next:0,date:d.toLocaleDateString('sv')});save()}}
const tk=tick;tick=id=>{tk(id);if(tab=='tasks'){repeat(list('tasks').find(x=>x.id==id));draw()}};
const fn=finish;finish=id=>{fn(id);repeat(list('tasks').find(x=>x.id==id));draw()};
// календарь
let mon=day().slice(0,7),pick=day();
const SEASON=['Проверьте запасы семян и составьте план.','Замочите и посейте перец, баклажаны.','Посев томатов на рассаду.','Рассада капусты, огурцов в конце месяца.','Посев зелени и моркови, картофель, теплица.','Высадка теплолюбивых после заморозков, полив и прополка.','Подкормки, сбор ягод, проветривание.','Сбор урожая, заготовки, семена.','Уборка корнеплодов, посадка тюльпанов.','Озимый чеснок, уборка участка, укрытия.','Инвентарь на хранение, защита деревьев.','Отдых и планы на следующий сезон.'];
function calendar(){const [y,m]=mon.split('-').map(Number),first=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate(),t=list('tasks');
 let c=['пн','вт','ср','чт','пт','сб','вс'].map(d=>`<small>${d}</small>`).join('')+'<span></span>'.repeat(first);
 for(let i=1;i<=n;i++){const d=mon+'-'+String(i).padStart(2,'0');c+=`<button class="${d==pick?'main':''} ${d==day()?'now':''}" onclick="pick='${d}';draw()">${i}${t.some(x=>x.date==d&&!x.done)?'<b>•</b>':''}</button>`}
 $('m').innerHTML=`<div class="row"><button onclick="turnMonth(-1)">◀</button><button onclick="mon=day().slice(0,7);pick=day();draw()">${new Date(y,m-1).toLocaleDateString('ru',{month:'long',year:'numeric'})}</button><button onclick="turnMonth(1)">▶</button></div><div class="cal">${c}</div><p class="hint">${SEASON[m-1]}</p><h2>${ru(pick)}</h2>${t.filter(x=>x.date==pick).map(x=>`<button onclick="${x.done?'':`finish('${x.id}')`}">${x.done?'✅':'⬜'} ${esc(x.title)}</button>`).join('')||'<p>Дел нет.</p>'}<button class="main" onclick="addOn()">＋ Дело на этот день</button>`}
function turnMonth(s){const [y,m]=mon.split('-').map(Number);mon=new Date(y,m-1+s,1).toLocaleDateString('sv').slice(0,7);pick=mon+'-01';draw()}
function addOn(){const d=pick;Y=+d.slice(0,4);go('tasks');edit();$('date').value=d}
// погода
const frost=()=>D.wx?D.wx.daily.time.filter((t,i)=>t>=day()&&D.wx.daily.temperature_2m_min[i]<=2):[];
weather=()=>{$('m').innerHTML=`<h2>Погода на даче</h2><p>${D.geo?'Ваш участок':'Юг Петербурга (место не задано)'}</p><div id="w">Загружаю…</div><button onclick="locate()">📍 Я сейчас на даче</button><button onclick="forecast()">🔄 Обновить</button>`;show();forecast()};
forecast=async()=>{const g=D.geo||[59.83,30.3];try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g[0]}&longitude=${g[1]}&current=weather_code,temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_min,temperature_2m_max,precipitation_sum,wind_gusts_10m_max,uv_index_max&wind_speed_unit=ms&timezone=auto&forecast_days=7`);
 if(!r.ok)throw 0;D.wx=await r.json();D.wx.at=new Date().toLocaleString('ru');save();show()}catch{if(!D.wx&&$('w'))$('w').textContent='Нет связи. Попробуйте позже.'}};
function show(){const w=D.wx;if(!w||!$('w'))return;const d=w.daily,h=w.hourly,c=w.current,R=Math.round;
 const i=Math.max(0,d.time.indexOf(day())),tips=[];
 if(frost().length)tips.push('❄️ Заморозки: '+frost().map(ru).join(', ')+'. Укройте растения.');
 if(d.precipitation_sum[i]>=5)tips.push('🌧️ Сегодня дождь, открытые грядки можно не поливать.');
 if(d.temperature_2m_max[i]>=25)tips.push('☀️ Жара: проветрите теплицу, поливайте вечером.');
 if(d.wind_gusts_10m_max[i]>=12)tips.push('💨 Сильный ветер: закройте теплицу и подвяжите высокие растения.');
 const now=c.time.slice(0,13),s=Math.max(0,h.time.findIndex(t=>t.startsWith(now)));
 $('w').innerHTML=`<div class="item"><b style="font-size:36px">${R(c.temperature_2m)}°</b><div>Влажность ${c.relative_humidity_2m}%, ветер ${R(c.wind_speed_10m)} м/с</div><small>Обновлено ${esc(w.at)}</small></div>${tips.map(t=>`<p class="warn">${t}</p>`).join('')}
 <h2>По часам</h2><div class="hours">${h.time.slice(s,s+24).map((t,j)=>`<div>${t.slice(11,16)}<b>${R(h.temperature_2m[s+j])}°</b><small>💧${h.precipitation_probability[s+j]}%</small></div>`).join('')}</div>
 <h2>Неделя</h2>${d.time.map((t,j)=>`<div class="item"><b>${new Date(t+'T12:00').toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'short'})}</b><div>Днём ${R(d.temperature_2m_max[j])}°, ночью ${R(d.temperature_2m_min[j])}°</div><div>Осадки ${d.precipitation_sum[j]} мм, порывы ${R(d.wind_gusts_10m_max[j])} м/с, УФ ${R(d.uv_index_max[j])}</div></div>`).join('')}`}
const d4=draw;draw=()=>{if(tab=='cal'){dirty=false;nav();$('m').dataset.tab=tab;calendar()}else d4()};

const IMG=['bed','house','tree','bush','flower','home','lawn','play','park','water','compost','shed','barrel','gazebo','fence'];
Object.assign(KIND,{barrel:['🛢️ Бочка',12,9,'#9fd0e8'],gazebo:['⛺ Беседка',22,17,'#d9a06a'],fence:['🚧 Секция забора',30,8,'#c98a55']});
KIND.water[0]='💧 Пруд';PEN.path[2]=18;PEN.road[2]=28;PEN.gravel=['Гравий','#cbb99a',24,''];
const PIC=[[/томат/,'tomato'],[/огур|кабач|тыкв/,'cucumber'],[/перец|баклаж/,'pepper'],[/морков|свёкл|редис|репа/,'carrot'],[/капуст|брокк|салат|шпинат/,'cabbage'],[/картоф/,'potato'],[/клубник|землян|малин/,'strawberry'],[/смородин|крыжов|жимол|черник|ирга|облепих/,'currant'],[/яблон|груш|вишн|слив/,'apple'],[/тюльпан|пион|флокс|лилей|астр|бархат|петун|георгин|роз|гортенз/,'flowers'],[/компост|перегной|зола|мука|мочевин|селитр|фосфат|сульфат|аммофоск|кислот|торф|биогумус|грунт|мульч/,'sack'],[/секатор|лейка|шланг|колышк|горшоч|кассет/,'tool']];
function pics(sel){for(const el of $('m').querySelectorAll(sel)){const n=el.textContent.toLowerCase(),f=PIC.find(p=>p[0].test(n));if(f)el.insertAdjacentHTML('afterbegin',`<img class="pic" src="v_${f[1]}.webp" alt="">`)}}
const fd=find;find=()=>{fd();pics('#c summary b')};
const d5=draw;draw=()=>{d5();if(tab=='plants')pics('#r .item>b')};
const rw=rows;rows=q=>{rw(q);if(tab=='plants')pics('#r .item>b:not(:has(img))')};
const sky=c=>c>=95?'storm':(c>=71&&c<=77)||c==85||c==86?'snow':c>=51?'rain':c==0?'sun':c<3?'partly':'cloud';
const wi=(n,s=56)=>`<img src="w_${n}.webp" alt="" style="width:${s}px;height:${s}px;object-fit:contain;vertical-align:middle;margin-right:8px">`;
const sh=show;show=()=>{sh();const w=D.wx;if(!w||!$('w'))return;
 const items=$('w').querySelectorAll('.item');
 if(w.current.weather_code!=null)items[0].insertAdjacentHTML('afterbegin',wi(sky(w.current.weather_code),88));
 if(w.daily.weather_code)w.daily.weather_code.forEach((c,i)=>items[i+1]?.insertAdjacentHTML('afterbegin',wi(sky(c))));
 for(const p of $('w').querySelectorAll('.warn'))p.insertAdjacentHTML('afterbegin',/Замороз/.test(p.textContent)?wi('frost',40):/ветер/.test(p.textContent)?wi('wind',40):'')};

// ===== этап 1: главный экран, Ещё, настройки, гид, звук, защита записей =====
const SEC={today:'#2f7d4f',plants:'#3f8f3a',map:'#b07a3a',buy:'#c0583a',set:'#6a5acd',tasks:'#2d7fa8',cal:'#2d7fa8',notes:'#a8872d',beds:'#8a5a3a',stock:'#7a6a55',harvest:'#d28a1e',weather:'#3a86b8',cat:'#4f9a7a',prefs:'#6b6b6b'};
HINT.today='';HINT.set='Все разделы приложения. Настройки спрятаны за шестерёнкой ⚙️ вверху справа.';HINT.prefs='Тема, размер текста, звук, гид и сохранность записей.';HINT.cal='Дела по дням месяца.';HINT.harvest='Что и сколько собрали, чтобы сравнивать годы.';
today=()=>{const t=list('tasks').filter(x=>!x.done&&x.date&&x.date<=day()),w=D.wx,i=w?w.daily.time.indexOf(day()):-1,note=list('notes')[0],next=list('tasks').filter(x=>!x.done&&x.date>day()).sort((a,b)=>a.date.localeCompare(b.date))[0],stale=!D.backup||Date.now()-D.backup>30*864e5;
 $('m').innerHTML=`<p class="greet">${greet()}</p><h2>${new Date().toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'})}</h2>
 ${stale&&Object.values(D.items).some(a=>a.length)?'<div class="warn">Пора сохранить копию записей.<button onclick="backup();draw()">💾 Сохранить копию</button></div>':''}
 <div class="grid"><div class="wg" style="--c:${SEC.weather}" onclick="go('weather')">${w?wi(sky(w.current.weather_code),56)+`<b>${Math.round(w.current.temperature_2m)}°</b><small>${i>=0?'ночью '+Math.round(w.daily.temperature_2m_min[i])+'°':''}</small>`:'<small>🌤️ Погода<br>нажмите, чтобы загрузить</small>'}</div>
 <div class="wg" style="--c:${SEC.cal}" onclick="go('cal')"><small>🗓️ Ближайшее</small><b>${next?esc(next.title):'Дел нет'}</b><small>${next?ru(next.date):''}</small></div></div>
 <div class="wg full" style="--c:${SEC.tasks}"><small>✅ Сегодня</small>${t.slice(0,4).map(x=>`<button onclick="finish('${x.id}')">⬜ ${esc(x.title)}</button>`).join('')||'<p>На сегодня дел нет.</p>'}<button class="small" onclick="go('tasks')">Все дела →</button></div>
 <div class="wg full" style="--c:${SEC.tasks}"><small>⚡ Быстро добавить на сегодня</small><div class="chips">${[['water','Полить'],['feed','Подкормить'],['vent','Проветрить'],['harvest','Собрать урожай'],['weed','Прополоть'],['cover','Укрыть на ночь']].map(([i,n])=>`<button class="small" onclick="quick('${n}')"><img class="pic" src="a_${i}.webp" alt=""> ${n}</button>`).join('')}</div></div>
 <div class="wg full" style="--c:${SEC.notes}" onclick="go('notes')"><small>📝 Последняя заметка</small><b>${note?esc(note.title):'Заметок пока нет'}</b></div>
 <button class="main" onclick="go('notes');edit()">＋ Записать заметку</button>`};
const MENU=[['cal','🗓️','Календарь'],['tasks','✅','Дела'],['notes','📝','Заметки'],['beds','🟫','Грядки'],['stock','📦','Запасы'],['harvest','🧺','Урожай'],['weather','🌤️','Погода'],['cat','📚','Справочник']];
const pf=draw;draw=()=>{
 document.documentElement.style.setProperty('--sec',SEC[tab]||'#2c6a3f');document.documentElement.dataset.theme=D.theme||'';
 if(tab=='set'){nav();dirty=false;$('m').dataset.tab=tab;$('m').style.zoom=D.zoom||1;$('m').innerHTML=`<p class="hint">${HINT.set}</p><div class="grid">${MENU.map(([k,i,n])=>`<button class="tile" style="--c:${SEC[k]}" onclick="go('${k}')"><span>${i}</span>${n}</button>`).join('')}</div>`;return}
 if(tab=='prefs'){nav();dirty=false;$('m').dataset.tab=tab;$('m').style.zoom=D.zoom||1;return prefs()}
 pf();$('m').style.zoom=D.zoom||(D.big?1.2:1);
 if(!D.seen&&!window.gOpen)guide(0)};
const sel3=(k,opts)=>`<div class="row wrapb">${opts.map(([v,n])=>`<button class="${(D[k]||'')==v?'main':''}" onclick="D['${k}']=${typeof v=='number'?v:"'"+v+"'"};save();draw()">${n}</button>`).join('')}</div>`;
async function prefs(){const sn=(await req('readonly',s=>s.get('snaps')))||[];
 $('m').innerHTML=`<h2>Настройки</h2><p class="hint">${HINT.prefs}</p>
 <h3>Вид</h3><label>Тема</label>${sel3('theme',[['','Как в телефоне'],['light','Светлая'],['dark','Тёмная']])}
 <label>Размер текста</label>${sel3('zoom',[[0,'Обычный'],[1.15,'Крупный'],[1.3,'Очень крупный'],[1.5,'Огромный']])}
 <label>Толщина шрифта</label>${sel3('fw',[['thin','Тоньше'],['','Обычный'],['bold','Жирнее']])}
 <button onclick="D.hc=!D.hc;save();draw()">${D.hc?'✅':'⬜'} Высокая контрастность</button><button onclick="D.calm=!D.calm;save();draw()">${D.calm?'✅':'⬜'} Без анимаций</button>
 <h3>Звук</h3><button onclick="D.sfx=!D.sfx;save();draw();blip()">${D.sfx?'✅':'⬜'} Звук нажатий</button><button onclick="toggleMusic()">${D.music?'✅':'⬜'} Спокойная музыка</button>
 <label>Мелодия</label><div class="chips">${[['','Основная (спокойная)'],...Object.entries(SONGS).map(([k,v])=>[k,v.n])].map(([v,n])=>`<button class="${(D.song||'')==v?'main':''}" onclick="setSong('${v}')">${n}</button>`).join('')}</div>
 <label>Громкость музыки</label><input type="range" min="0.05" max="1" step="0.05" value="${D.vol||.5}" onchange="D.vol=+this.value;save();setVol()">
 <h3>Помощь</h3><button onclick="D.seen=0;guide(0)">📖 Показать гид заново</button>
 <h3>Сохранность записей</h3><p class="hint">Записи лежат в памяти приложения и не стираются при его обновлении. Приложение само хранит несколько внутренних копий. Для надёжности сохраняйте копию в файл.</p>
 <button class="main" onclick="backup()">💾 Сохранить копию в файл</button>
 <label>Восстановить из файла</label><input type="file" accept=".json" onchange="restore(this)">
 <button onclick="undoRestore()">↩️ Отменить восстановление</button>
 ${sn.length?`<label>Внутренние копии</label>`+sn.map((s,i)=>`<button onclick="useSnap(${i})">${new Date(s.t).toLocaleString('ru')}</button>`).join(''):''}`}
async function useSnap(i){const sn=await req('readonly',s=>s.get('snaps'));try{const n=clean(JSON.parse(sn[i].j));if(!await ask('Вернуть записи на это время?'))return;await req('readwrite',s=>s.put(D,'prev'));D=n;await save();go('today')}catch{alert('Копия повреждена')}}
// внутренние копии: не чаще раза в 30 минут, последние 5
const sv0=save;save=async()=>{await sv0();try{const sn=(await req('readonly',s=>s.get('snaps')))||[];if(!sn[0]||Date.now()-sn[0].t>18e5){sn.unshift({t:Date.now(),j:JSON.stringify(D)});await req('readwrite',s=>s.put(sn.slice(0,5),'snaps'))}}catch{}};
addEventListener('pointerdown',()=>navigator.storage?.persist?.(),{once:true});
// гид
const GS=[['today','Главный экран «Сегодня»','Дела на сегодня, погода и последняя заметка. Дело отмечается нажатием.'],['plants','Растения','Записывайте сорта, даты посева, фото и оценку. Сорта есть в справочнике.'],['map','Дача','Нажмите «Расставить и добавить», перетаскивайте предметы и рисуйте дорожки. Нажатие на предмет отмечает полив и уход.'],['buy','Купить','Список покупок. Кнопка внутри отправляет его семье.'],['set','Ещё и настройки','В «Ещё» все разделы: календарь, дела, заметки, погода. Шестерёнка вверху справа — настройки, звук и копия записей.']];
function guide(i){window.gOpen=1;document.getElementById('gd')?.remove();const g=GS[i];
 document.body.insertAdjacentHTML('beforeend',`<div id="gd" class="gd"><div class="gc"><img src="${GI[g[0]]}" alt=""><h2>${g[1]}</h2><p>${g[2]}</p><button class="main" onclick="${i<GS.length-1?`guide(${i+1})`:'endGuide()'}">${i<GS.length-1?'Дальше ('+(i+1)+' из '+GS.length+')':'Начать'}</button><button class="small" onclick="endGuide()">Пропустить</button></div></div>`)}
function endGuide(){document.getElementById('gd')?.remove();window.gOpen=0;D.seen=1;save();draw()}
// звук
let AC,MG,mt;
const ac=()=>{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.connect(AC.destination);setVol()}if(AC.state=='suspended')AC.resume();return AC};
const setVol=()=>{if(MG)MG.gain.value=(D.vol||.5)*.5};
function blip(){if(!D.sfx)return;const c=ac(),o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(660,c.currentTime);o.frequency.exponentialRampToValueAtTime(520,c.currentTime+.12);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.18,c.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.18);o.connect(g);g.connect(MG);o.start();o.stop(c.currentTime+.2)}
addEventListener('click',e=>{if(e.target.closest('button,.btn,summary,.wg'))blip();if(D.music&&!mt)startMusic()});
function toggleMusic(){D.music=!D.music;save();if(D.music){mt=0;startMusic()}draw()}

// ===== этап 2а: картинки и редактор =====
let fs=false,og=0;
const seasonImg=()=>'s_'+['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()]+'.webp';
const GI={today:'g_clip.webp',plants:'g_book.webp',map:'g_plan.webp',buy:'g_share.webp',set:'g_cloud.webp'};
const ACTI={'Полито':'water','Опрыскано':'spray','Опылено':'pollen','Подкормлено':'feed','Урожай собран':'harvest'};
const NEW={well:['⛲ Колодец',12,14],bridge:['🌉 Мостик',24,14],bench:['🪑 Скамейка',18,10],arch:['🌹 Арка',14,14],tgreen:['🏡 Малая теплица',28,20],spruce:['🌲 Ель',14,16],fcorner:['🚧 Угол забора',16,12],gate:['🚪 Ворота',16,12],grill:['🔥 Мангал',18,14],pyramid:['🥬 Грядка-пирамида',20,16]};
for(const [k,v] of Object.entries(NEW)){KIND[k]=[v[0],v[1],v[2],'#d9c9a3'];IMG.push(k)}
const GROUPS=[['🏠 Постройки',['home','shed','house','tgreen','gazebo','grill']],['🌳 Растения',['bed','pyramid','tree','spruce','bush','flower','arch']],['🟩 Зоны',['lawn','play','park','water']],['🚧 Ограды и проходы',['fence','fcorner','gate','bridge']],['🪑 Прочее',['bench','well','barrel','compost']]];
const picker0=()=>`<div class="mode"><button class="${D.adv?'':'main'}" onclick="D.adv=false;pen='';save();draw()">Простой</button><button class="${D.adv?'main':''}" onclick="D.adv=true;save();draw()">Полный</button></div>`+GROUPS.map(([n,ks],i)=>`<details ${i==og?'open':''} ontoggle="if(this.open)og=${i}"><summary><b>${n}</b></summary><div class="pk">${ks.map(k=>`<button onclick="addObj('${k}')">${IMG.includes(k)?`<img src="${k}.webp" alt="">`:''}${KIND[k][0].replace(/^\S+ /,'')}</button>`).join('')}</div></details>`).join('');
const lx=(dx,dy,o)=>{const a=(o.rot||0)*Math.PI/180;return dx*Math.cos(a)+dy*Math.sin(a)},ly=(dx,dy,o)=>{const a=(o.rot||0)*Math.PI/180;return -dx*Math.sin(a)+dy*Math.cos(a)};
turn=()=>{snapMap();const o=obj();o.rot=((o.rot||0)+90)%360;save();draw()};
function tf(k,v){const o=obj();o[k]=+v;const el=$('plan').querySelector(`[data-id="${o.id}"]`);el.style.transform=`rotate(${o.rot||0}deg) skewX(${o.sk||0}deg)`}
const pn=panel;panel=o=>{const h=pn(o);return !move?h:h.replace(/<\/div>$/,`<label>Поворот</label><input type="range" min="0" max="345" step="15" value="${o.rot||0}" onpointerdown="snapMap()" oninput="tf('rot',this.value)" onchange="save()">${D.adv?`<label>Наклон</label><input type="range" min="-30" max="30" step="5" value="${o.sk||0}" onpointerdown="snapMap()" oninput="tf('sk',this.value)" onchange="save()">`:''}</div>`)};
PIC.unshift(...[[/кабачок|патиссон/,'zucchini'],[/тыкв/,'pumpkin'],[/баклаж/,'eggplant'],[/свёкл|свекл/,'beet'],[/редис|редьк|дайкон/,'radish'],[/лук|шалот|порей/,'onion'],[/чеснок/,'garlic'],[/горох|бобы/,'peas'],[/фасол/,'beans'],[/укроп/,'dill'],[/петрушк|кинза|сельдер/,'parsley'],[/салат|шпинат|руккол|щавел/,'lettuce'],[/малин/,'raspberry'],[/крыжовник/,'gooseberry'],[/груш/,'pear'],[/вишн|черешн/,'cherry'],[/слив|алыч/,'plum'],[/тюльпан|нарцисс/,'tulip'],[/роза|розы|розу/,'rose'],[/пион/,'peony'],[/георгин/,'dahlia'],[/подсолнух/,'sunflower'],[/мят|мелисс/,'mint'],[/ревень/,'rhubarb']]);
const d6=draw;draw=()=>{if(tab!='map')fs=false;d6();$('m').classList.toggle('fs',fs&&tab=='map')};

let showP=false;
const picker=()=>`<button class="main" onclick="showP=!showP;draw()">${showP?'▲ Скрыть список':'＋ Добавить предмет'}</button>`+(showP?picker0():'');
const ao=addObj;addObj=k=>{showP=false;ao(k)};

// все картинки лежат в images.js: подставляем их вместо имён файлов
(()=>{const rw=s=>typeof s=='string'?s.replace(/(src|href)="(\w+\.webp)"/g,(m,k,n)=>IMGS[n]?k+'="'+IMGS[n]+'"':m):s;
 for(const p of ['innerHTML','outerHTML']){const d=Object.getOwnPropertyDescriptor(Element.prototype,p);Object.defineProperty(Element.prototype,p,{...d,set(v){d.set.call(this,rw(v))}})}
 const ia=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(p,h){return ia.call(this,p,rw(h))};
 const fix=n=>{if(n.nodeType!=1)return;for(const i of [n,...n.querySelectorAll('img,image')]){const a=i.localName=='image'?'href':'src',v=i.getAttribute(a);if(v&&IMGS[v])i.setAttribute(a,IMGS[v])}};
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(fix))).observe(document,{childList:true,subtree:true});fix(document.documentElement)})();

// ===== этап 2б =====
// музыка: мажорная пентатоника, ровный ритм, без реверберации (не нагружает телефон)
function startMusic(){const c=ac(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;lp.connect(MG);
 const hz=s=>261.63*Math.pow(2,s/12),CH=[[0,4,7],[5,9,12],[7,11,14],[9,12,16]],PENT=[0,2,4,7,9],STEP=.46;
 const note=(f,t,d,v,type)=>{const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.05)};
 let t=c.currentTime+.2,beat=0,ch=CH[0];
 mt=setInterval(()=>{if(!D.music){clearInterval(mt);mt=0;return}
  if(t<c.currentTime)t=c.currentTime+.05;
  while(t<c.currentTime+1.2){
   if(!document.hidden){
    if(beat%8==0){let n;do{n=CH[Math.random()*4|0]}while(n==ch);ch=n;ch.forEach(s=>note(hz(s-12),t,3.4,.035,'triangle'))}
    if(Math.random()<.55){const s=(Math.random()<.6?ch[Math.random()*3|0]:PENT[Math.random()*5|0])+12*(Math.random()<.7?0:1),f=hz(s);note(f,t,1,.07);note(f*2,t,.5,.02)}
    if(beat%8==4&&Math.random()<.4)note(hz(ch[2]+24),t,.7,.025)}
   t+=STEP;beat++}},250)}
// погода
const MONTHS=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const wd=t=>new Date(t+'T12:00').toLocaleDateString('ru',{weekday:'short',day:'numeric'});
forecast=async()=>{const g=D.geo||[59.83,30.3];try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g[0]}&longitude=${g[1]}&current=weather_code,temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m&hourly=temperature_2m,precipitation_probability,relative_humidity_2m&daily=weather_code,temperature_2m_min,temperature_2m_max,precipitation_sum,wind_gusts_10m_max,uv_index_max&wind_speed_unit=ms&timezone=auto&forecast_days=7`);
 if(!r.ok)throw 0;D.wx=await r.json();D.wx.at=new Date().toLocaleString('ru');save();show()}catch{if(!D.wx&&$('w'))$('w').textContent='Нет связи. Попробуйте позже.'}};
function showWx(){const w=D.wx;if(!w||!$('w'))return;const d=w.daily,h=w.hourly,c=w.current,R=Math.round;
 const now=c.time.slice(0,13),s=Math.max(0,h.time.findIndex(t=>t.startsWith(now)));
 $('w').innerHTML=`<div class="item">${wi(sky(c.weather_code),88)}<b style="font-size:36px">${R(c.temperature_2m)}°</b><div>${c.apparent_temperature!=null?'Ощущается как '+R(c.apparent_temperature)+'°, ':''}влажность ${c.relative_humidity_2m}%, ветер ${R(c.wind_speed_10m)} м/с</div><small>Обновлено ${esc(w.at)}</small></div>
 ${frost().length?`<p class="warn">${wi('frost',40)}Возможны заморозки: ${frost().map(ru).join(', ')}</p>`:''}
 <details class="item"><summary><b>🕒 По часам</b></summary><div class="hours">${h.time.slice(s,s+24).map((t,j)=>`<div>${t.slice(11,16)}<b>${R(h.temperature_2m[s+j])}°</b><small>💧${h.precipitation_probability[s+j]}%</small></div>`).join('')}</div></details>
 <details class="item"><summary><b>📅 Неделя</b></summary>${d.time.map((t,j)=>`<div>${wi(sky(d.weather_code?d.weather_code[j]:0),40)}<b>${wd(t)}</b>: днём ${R(d.temperature_2m_max[j])}°, ночью ${R(d.temperature_2m_min[j])}°, осадки ${d.precipitation_sum[j]} мм, порывы ${R(d.wind_gusts_10m_max[j])} м/с</div>`).join('')}</details>`}
show=showWx;
weather=()=>{$('m').innerHTML=`<h2>Погода на даче</h2><p>${D.geo?'Ваш участок':'Юг Петербурга (место не задано)'}</p><div id="w">Загружаю…</div><button class="main" onclick="advice()">🧭 Составить прогноз для участка</button><div id="adv"></div>
 <div class="wg" style="--c:#4f9a7a" onclick="go('obs')"><small>🐦 Дневник природы</small><b>Записать наблюдение</b><small>${esc((list('obs')[0]||{}).title||'птицы, первый снег, всходы…')}</small></div>
 <details class="item"><summary><b>📈 Прошлые годы</b></summary><div id="hist">Загружаю…</div></details>
 <button onclick="locate()">📍 Я сейчас на даче</button><button onclick="forecast()">🔄 Обновить</button>`;show();forecast();histShow()};
function advice(){const w=D.wx;if(!w)return alert('Сначала дождитесь загрузки погоды');
 const d=w.daily,i=Math.max(0,d.time.indexOf(day())),n=Math.min(3,d.time.length-i),R=Math.round,sl=a=>a.slice(i,i+n),mx=sl(d.temperature_2m_max),mn=sl(d.temperature_2m_min),pr=sl(d.precipitation_sum),gu=sl(d.wind_gusts_10m_max),uv=sl(d.uv_index_max);
 const h=w.hourly,rh=h.relative_humidity_2m?d.time.map(t=>{const v=h.relative_humidity_2m.filter((_,k)=>h.time[k].startsWith(t));return v.length?v.reduce((a,b)=>a+b)/v.length:null}):[],hv=sl(rh).filter(v=>v!=null),ah=hv.length?hv.reduce((a,b)=>a+b)/hv.length:null;
 const M=new Date().getMonth(),grow=M>=3&&M<=8,winter=M>=10||M<=1,rain=pr.reduce((a,b)=>a+b,0),lo=Math.min(...mn),hi=Math.max(...mx),wind=Math.max(...gu),avg=(hi+lo)/2,ex=[],td=[],rd=[];
 ex.push(`Днём от ${R(Math.min(...mx))}° до ${R(hi)}°, ночью от ${R(lo)}° до ${R(Math.max(...mn))}°.`);
 ex.push(rain<1?'Осадков почти не будет.':`Осадки: около ${rain.toFixed(1)} мм за ${n} дн.`);
 if(wind>=8)ex.push(`Порывы ветра до ${R(wind)} м/с.`);
 if(ah!=null)ex.push(`Влажность воздуха в среднем ${R(ah)}%.`);
 if(lo<=0)td.push('❄️ Ночью мороз ниже 0°: вечером укройте рассаду, огурцы и цветы нетканым материалом, в теплице закройте форточки. Землю лучше слегка полить заранее: она дольше держит тепло.');
 else if(lo<=2)td.push('🌡️ Возможен заморозок у земли: на ночь укройте рассаду и нежные растения.');
 else if(grow&&lo<=7)td.push('🌙 Ночи прохладные: томаты, перец и огурцы на ночь укройте или закройте теплицу.');
 if(hi>=30)td.push('🔥 Сильная жара: притените рассаду, замульчируйте землю, поливайте вечером тёплой водой и проветривайте теплицу с утра.');
 else if(hi>=25)td.push('☀️ Жарко: открывайте теплицу утром, поливайте вечером под корень.');
 if(rain>=10)td.push('🌧️ Ожидаются обильные осадки: полив не нужен, не ходите по размокшим грядкам, проверьте, не стоит ли вода в теплице и на клубнике.');
 else if(grow&&rain<2&&hi>=18)td.push('💧 Дождей нет, а тепло: польте грядки под корень утром или вечером, потом замульчируйте.');
 if(wind>=12)td.push('💨 Сильный ветер: закройте форточки теплицы, подвяжите высокие растения, уберите лёгкие укрытия.');
 if(grow&&ah!=null&&ah>=80&&avg>=10&&avg<=25)td.push('🍄 Сыро и не жарко — риск грибковых болезней (фитофтора, мучнистая роса): проветривайте, не мочите листья, осмотрите томаты и огурцы.');
 if(grow&&Math.max(...uv)>=6)td.push('😎 Яркое солнце (УФ '+R(Math.max(...uv))+'): молодую рассаду в полдень притените.');
 if(winter&&lo<=-15)td.push('🥶 Сильные морозы: проверьте укрытия роз, винограда и молодых деревьев.');
 if(winter&&hi>0&&lo<-3)td.push('🌨️ Оттепели чередуются с морозами: стряхивайте мокрый снег с хвойных и кустов, подзимние посевы не трогайте.');
 if(winter&&rain>=3&&lo<0)td.push('⛄ Будет снег: на укрытые грядки и кусты он полезен, не сгребайте его; с теплицы сбрасывайте тяжёлый снег.');
 if(!td.length)td.push('✅ Особых мер не требуется. Продолжайте обычный уход.');
 const a=d.temperature_2m_max,j0=i;
 for(let j=j0+1;j<d.time.length;j++){const df=a[j]-a[j0];if(df<=-8){rd.push(`📉 Похолодание около ${wd(d.time[j])}: днём на ${R(-df)}° холоднее, чем сегодня.`);break}if(df>=8){rd.push(`📈 Потепление около ${wd(d.time[j])}: днём на ${R(df)}° теплее, чем сегодня.`);break}}
 const wet=d.time.filter((t,j)=>j>=i&&d.precipitation_sum[j]>=5);if(wet.length)rd.push('🌧️ Заметные осадки: '+wet.map(wd).join(', ')+'.');
 if(frost().length)rd.push('❄️ Заморозки на неделе: '+frost().map(wd).join(', ')+'.');
 if(Math.max(...d.temperature_2m_max.slice(i).map((x,j)=>x-d.temperature_2m_min[i+j]))>=15)rd.push('↕️ Большие перепады между днём и ночью: рассаду выносите и закаляйте постепенно.');
 rd.push('📅 В '+MONTHS[M]+' обычно: '+SEASON[M]);
 $('adv').innerHTML=[['🔮 Чего ожидать',ex],['🛠️ Что сделать',td],['⚠️ К чему быть готовым',rd]].map(([t,l])=>`<div class="item"><b>${t}</b>${l.map(x=>`<div>• ${x}</div>`).join('')}</div>`).join('')+'<small>Подсказки составлены по правилам из данных прогноза. Это ориентир, а не гарантия.</small>';
 $('adv').scrollIntoView({behavior:D.calm?'auto':'smooth'})}
let histBusy=false;
async function loadHist(){const g=D.geo||[59.83,30.3],key=g.join(',');if(histBusy||D.hist&&D.hist.key==key&&D.hist.d==day())return;
 histBusy=true;const y0=new Date().getFullYear(),out={},md=day().slice(5);
 try{const url=`https://archive-api.open-meteo.com/v1/archive?latitude=${g[0]}&longitude=${g[1]}&start_date=${y0-5}-01-01&end_date=${y0-1}-12-31&daily=temperature_2m_min,temperature_2m_max,precipitation_sum&timezone=auto`;
  let r;for(let n=0;n<3;n++){r=await fetch(url).catch(()=>null);if(r&&r.ok)break;await new Promise(q=>setTimeout(q,2000*(n+1)))}
  if(!r||!r.ok)throw 0;const d=(await r.json()).daily;
  for(let y=y0-5;y<y0;y++){let sp='',fa='';d.time.forEach((t,i)=>{const v=d.temperature_2m_min[i];if(t.startsWith(y+'-')&&v!=null&&v<=0){if(t.slice(5)<'08-01')sp=t;else if(!fa)fa=t}});
   let ix=d.time.indexOf(y+'-'+md);if(ix<0)ix=d.time.indexOf(y+'-02-28');
   const w=k=>d[k].slice(Math.max(0,ix-3),ix+4).filter(v=>v!=null),sum=a=>a.reduce((p,q)=>p+q,0),avg=a=>a.length?R1(sum(a)/a.length):'—';
   out[y]={sp,fa,mx:avg(w('temperature_2m_max')),mn:avg(w('temperature_2m_min')),pr:R1(sum(w('precipitation_sum')))}}
  D.hist={key,d:day(),y:out};save();histBusy=false;histShow()
 }catch{histBusy=false;if($('hist')&&!D.hist)$('hist').innerHTML='Не удалось загрузить историю. <button onclick="histShow()">Повторить</button>'}}
const R1=v=>Math.round(v*10)/10;
function histShow(){const el=$('hist');if(!el)return;if(!D.hist||D.hist.key!=(D.geo||[59.83,30.3]).join(',')){el.textContent='Загружаю…';loadHist();return}
 el.innerHTML='<small>Эта неделя в прошлые годы и даты заморозков. Данные Open-Meteo.</small>'+Object.entries(D.hist.y).sort((a,b)=>b[0]-a[0]).map(([y,v])=>`<div class="item"><b>${y}</b><div>В эти дни: днём ${v.mx}°, ночью ${v.mn}°, осадки ${v.pr} мм</div><div>Последний весенний заморозок: ${v.sp?ru(v.sp):'—'}</div><div>Первый осенний: ${v.fa?ru(v.fa):'—'}</div></div>`).join('');loadHist()}
// дневник природы
const OBS=[['Синица','tit'],['Снегирь','bullfinch'],['Скворец','starling'],['Ласточка','swallow'],['Журавли','cranes'],['Первый снег','snow'],['Всходы','sprouts'],['Цветёт яблоня','bloom'],['Оттепель','thaw'],['Иней','frost'],['Радуга','rainbow'],['Грибы','mushrooms']];
S.obs={icon:'🐦',name:'Наблюдения',add:'наблюдение',f:[['title','Что заметили'],['date','Когда','date'],['text','Заметка','area']]};
Object.assign(SEC,{obs:'#4f9a7a',news:'#b05a7a'});HINT.obs='Птицы, погода и приметы: нажмите картинку, и запись появится с сегодняшней датой.';HINT.news='Свежие материалы с сайта ogorod.ru. Показаны только заголовки, текст читайте на сайте.';
MENU.push(['obs','🐦','Природа'],['news','📰','Новости']);
function obsScreen(){const a=list('obs').slice().sort((x,y)=>(y.date||'').localeCompare(x.date||''));
 $('m').innerHTML=`<p class="hint">${HINT.obs}</p><h2>Дневник природы</h2><input id="on" placeholder="Заметка к записи (необязательно)"><div class="pk">${OBS.map(([n,k])=>`<button onclick="obsAdd('${k}')"><img src="b_${k}.webp" alt="">${n}</button>`).join('')}<button onclick="obsAdd('')">✍️ Своя запись</button></div><h3>Записи</h3>${a.map(x=>{const o=OBS.find(q=>q[0]==x.title);return `<div class="item"><div class="oh">${o?`<img class="pic" src="b_${o[1]}.webp" alt="">`:'✍️'}<span><b>${esc(x.title)}</b><small>${ru(x.date)}</small></span></div>${x.text?`<div class="note">${esc(x.text)}</div>`:''}<button onclick="edit('${esc(x.id)}')">✏️ Изменить</button></div>`}).join('')||'<p>Записей пока нет.</p>'}`}
function obsAdd(k){const o=OBS.find(q=>q[1]==k),t=$('on').value.trim();
 if(!o){cur=null;edit();$('text').value=t;if(!$('date').value)$('date').value=day();return}
 list('obs').unshift({id:newId(),title:o[0],date:day(),text:t});save();draw()}
// новости
let NEWS=null,newsTried=false;
async function loadNews(){newsTried=true;try{const r=await fetch('news.json',{cache:'no-cache'});if(!r.ok)throw 0;const j=await r.json();NEWS=(j.items||[]).filter(x=>typeof x.title=='string'&&/^https:\/\/(www\.)?(ogorod\.ru|gazetasadovod\.ru)\//.test(x.url)).slice(0,15)}catch{NEWS=null}}
function newsScreen(){$('m').innerHTML=`<p class="hint">${HINT.news}</p><h2>Новости</h2>${(NEWS||[]).map(x=>`<a class="item nw" target="_blank" rel="noopener" href="${esc(x.url)}"><small>${ru(x.date)} · ${esc(x.source||'')}</small><b>${esc(x.title)}</b></a>`).join('')||'<p>Новости пока не загрузились. Они появятся, когда будет интернет.</p>'}<a class="btn" target="_blank" rel="noopener" href="https://www.ogorod.ru/">Открыть ogorod.ru</a><a class="btn" target="_blank" rel="noopener" href="https://gazetasadovod.ru/">Открыть gazetasadovod.ru</a>`}
const d8=draw;draw=()=>{
 if(tab=='obs'||tab=='news'){document.documentElement.style.setProperty('--sec',SEC[tab]);document.documentElement.dataset.theme=D.theme||'';nav();dirty=false;$('m').dataset.tab=tab;$('m').style.zoom=D.zoom||1;$('m').classList.remove('fs');
  if(tab=='obs')obsScreen();else{newsScreen();if(!newsTried)loadNews().then(()=>tab=='news'&&draw())}return}
 d8();
 if(tab=='today'){if(!newsTried)loadNews().then(()=>tab=='today'&&draw());const x=NEWS&&NEWS[0],g=$('m').querySelector('.grid');
  const w=x?`<a class="wg full nw" style="--c:${SEC.news}" target="_blank" rel="noopener" href="${esc(x.url)}"><small>📰 Новость · ${ru(x.date)}</small><b>${esc(x.title)}</b></a><button class="small" onclick="go('news')">Все новости →</button>`:`<div class="wg full" style="--c:${SEC.news}" onclick="go('news')"><small>📰 Новости</small><b>Открыть новости</b></div>`;
  if(g)g.insertAdjacentHTML('beforebegin',w)}};

HINT.weather='Погода на 7 дней, советы для участка, дневник природы и прошлые годы.';

// ===== ИИ-помощник =====
Object.assign(SEC,{ai:'#7a5ab8'});HINT.ai='Спросите про уход за растениями, погоду и дела. Ответы дают сторонний ИИ, проверяйте важное.';
MENU.push(['ai','🤖','Помощник']);
let chat=[];
const aiCtx=()=>{if(D.aiCtx===false)return '';const w=D.wx,i=w?w.daily.time.indexOf(day()):-1,p=[];
 p.push('Дата: '+day());
 if(w&&i>=0)p.push(`Погода сегодня: днём ${Math.round(w.daily.temperature_2m_max[i])}°, ночью ${Math.round(w.daily.temperature_2m_min[i])}°, осадки ${w.daily.precipitation_sum[i]} мм, порывы ${Math.round(w.daily.wind_gusts_10m_max[i])} м/с`+(frost().length?'; заморозки: '+frost().join(', '):''));
 const t=list('tasks').filter(x=>!x.done&&x.date&&x.date<=day()).slice(0,5).map(x=>x.title);if(t.length)p.push('Дела на сегодня: '+t.join(', '));
 const pl=list('plants').filter(x=>yearOf(x)==new Date().getFullYear()).slice(0,12).map(x=>x.title);if(pl.length)p.push('Растения в этом году: '+pl.join(', '));
 return p.join('\n')};
function aiScreen(){const ok=/^https:\/\//.test(D.aiUrl||'');
 $('m').innerHTML=`<p class="hint">${HINT.ai}</p><h2>Помощник</h2>${ok?'':'<p class="warn">Помощник не подключён. Откройте ⚙️ Настройки → «Помощник» и вставьте ссылку.</p>'}
 <div id="chat">${chat.map(c=>`<div class="item ${c.r}"><small>${c.r=='u'?'Вы':'Помощник'}</small><div>${esc(c.t).replace(/\n/g,'<br>')}</div></div>`).join('')}</div>
 <textarea id="aq" placeholder="Например: чем подкормить рассаду томатов?"></textarea><button class="main" id="ab" onclick="aiAsk()">Спросить</button>
 <div class="chips">${['Что делать на участке сегодня?','К чему готовиться на этой неделе?','Когда сеять томаты на рассаду?'].map(q=>`<button class="small" onclick="$('aq').value='${q}';aiAsk()">${q}</button>`).join('')}</div>
 <small>Помощник видит только то, что отправляется в вопросе: погоду, дела на сегодня и названия растений. Это можно отключить в настройках.</small>`}
async function aiAsk(){const q=$('aq').value.trim();if(!q)return;if(!/^https:\/\//.test(D.aiUrl||''))return alert('Сначала вставьте ссылку помощника в настройках');
 chat.push({r:'u',t:q});chat.push({r:'a',t:'Думаю…'});aiScreen();const b=$('ab');b.disabled=true;
 const ac=new AbortController(),to=setTimeout(()=>ac.abort(),25000);let a;
 try{const r=await fetch(D.aiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,ctx:aiCtx()}),signal:ac.signal});const j=await r.json();a=j.a||('Ошибка: '+(j.e||'нет ответа'))}catch{a='Нет связи или помощник сейчас недоступен.'}
 clearTimeout(to);chat[chat.length-1].t=a;if(tab=='ai')aiScreen()}
const d9=draw;draw=()=>{if(tab=='ai'){document.documentElement.style.setProperty('--sec',SEC.ai);document.documentElement.dataset.theme=D.theme||'';nav();dirty=false;$('m').dataset.tab=tab;$('m').style.zoom=D.zoom||1;$('m').classList.remove('fs');aiScreen();return}d9()};
const pr0=prefs;prefs=async()=>{await pr0();$('m').insertAdjacentHTML('beforeend',`<h3>Помощник</h3><p class="hint">Вставьте ссылку на ваш Cloudflare Worker (начинается с https://).</p><input id="au" placeholder="https://…workers.dev" value="${esc(D.aiUrl||'')}" onchange="D.aiUrl=this.value.trim();save()"><button onclick="D.aiCtx=D.aiCtx===false;save();draw()">${D.aiCtx!==false?'✅':'⬜'} Отправлять погоду, дела и названия растений вместе с вопросом</button>`)};

// толщина шрифта и готовая ссылка помощника
const AI_URL='https://sadovod.upasik7.workers.dev';
const d10=draw;draw=()=>{document.documentElement.dataset.fw=D.fw||'';if(!D.aiUrl)D.aiUrl=AI_URL;d10()};

// ===== проверка ТЗ: безопасные добавления =====
const greet=()=>{const h=new Date().getHours();return h<5?'Доброй ночи!':h<12?'Доброе утро!':h<18?'Добрый день!':'Добрый вечер!'};
function toast(t){document.querySelector('.toast')?.remove();document.body.insertAdjacentHTML('beforeend',`<div class="toast">${esc(t)}</div>`);setTimeout(()=>document.querySelector('.toast')?.remove(),2200)}
quick=n=>{if(list('tasks').some(x=>x.title==n&&x.date==day()&&!x.done)){toast('«'+n+'» уже в списке на сегодня');return}
 list('tasks').unshift({id:newId(),title:n,date:day(),y:new Date().getFullYear()});save();draw();toast('Добавлено: '+n)};
const PCATS=['Овощи','Фрукты и ягоды','Цветы','Деревья и кусты','Зелень','Другое'];
S.plants.f.splice(1,0,['cat','Категория',['',...PCATS]]);
const d11=draw;draw=()=>{const r=document.documentElement.dataset;D.hc?r.contrast='high':delete r.contrast;D.calm?r.calm='1':delete r.calm;d11();
 if(tab=='plants'){const s=$('m').querySelector('input[placeholder^="🔍"]');if(s)s.insertAdjacentHTML('beforebegin',`<div class="chips">${['',...PCATS].map(c=>`<button class="small ${pcat==c?'main':''}" onclick="pcat='${c}';draw()">${c||'Все'}</button>`).join('')}</div>`)}};
const netUpd=()=>{const n=$('net');if(n)n.hidden=navigator.onLine};addEventListener('online',netUpd);addEventListener('offline',netUpd);setTimeout(netUpd,300);
// мелодии
const MNN={C:0,D:2,E:4,F:5,G:7,A:9,B:11},nm=s=>{const m=s.match(/^([A-G])(#?)(\d)$/);if(!m)throw new Error('нота '+s);return 12*(+m[3]+1)+MNN[m[1]]+(m[2]?1:0)};
const parseSong=(str,beat)=>{let t=0;const ev=[];for(const tok of str.split(/\s+/).filter(Boolean)){const [n,d]=tok.split(':'),dur=(+d)*beat;if(!(dur>0))throw new Error('длительность '+tok);if(n!='R')ev.push([t,n.split('/').map(nm),dur]);t+=dur}return {ev,len:t}};
const SONGS={
 ode:{n:'Ода к радости (Бетховен)',beat:.55,mel:'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2',bass:'C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:4'},
 elise:{n:'К Элизе (Бетховен)',beat:.8,mel:'E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 R:.5 C4:.5 E4:.5 A4:.5 B4:1.5 R:.5 E4:.5 G#4:.5 B4:.5 C5:1.5 R:.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 R:.5 C4:.5 E4:.5 A4:.5 B4:1.5 R:.5 E4:.5 C5:.5 B4:.5 A4:2',bass:'R:3.5 A2:.5 E3/A3:1 R:.5 E2:.5 E3/G#3:1 R:.5 A2:.5 E3/A3:1.5 R:1.5 R:2 A2:.5 E3/A3:1 R:.5 E2:.5 E3/G#3:1 R:.5 A2:.5 E3/A3:1.5'},
 canon:{n:'Канон (Пахельбель)',beat:.75,mel:'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:1 F#5:1 A5:2 G5:1 F#5:1 E5:1 G5:1 F#5:1 D5:1 E5:1 C#5:1 D5:1 F#5:1 A5:1 A4:1 B4:1 G5:1 F#5:1 D5:1 F#5:1 E5:2 D5:4',bass:'D3:2 A2:2 B2:2 F#2:2 G2:2 D2:2 G2:2 A2:2 D3:2 A2:2 B2:2 F#2:2 G2:2 D2:2 G2:2 A2:2'},
 gymno:{n:'Гимнопедия (Сати)',beat:.9,mel:'R:6 F#5:2 A5:1 G5:3 F#5:2 C#5:1 B4:1.5 C#5:.5 D5:1 A4:5 F#5:2 A5:1 G5:3 F#5:2 C#5:1 B4:1.5 C#5:.5 D5:1 D5:5',bass:'G2:1 D3/B3/F#4:2 D2:1 A3/D4/F#4:2 G2:1 D3/B3/F#4:2 D2:1 A3/D4/F#4:2 G2:1 D3/B3/F#4:2 D2:1 A3/D4/F#4:2 G2:1 D3/B3/F#4:2 D2:1 A3/D4/F#4:2'},
 minuet:{n:'Менуэт соль мажор (Бах)',beat:.5,mel:'D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 B4:2 R:1',bass:'G3:3 G3:3 C3:3 B2:3 A2:3 G2:3 D3:3 G2:3'}};
for(const [k,s] of Object.entries(SONGS)){try{parseSong(s.mel,s.beat);parseSong(s.bass,s.beat)}catch(err){delete SONGS[k]}}
function startSong(key){const c=ac(),S=SONGS[key],A=parseSong(S.mel,S.beat),B=parseSong(S.bass,S.beat),len=Math.max(A.len,B.len),hz=m=>440*Math.pow(2,(m-69)/12);
 const pluck=(f,t,d,v,type)=>{const o=c.createOscillator(),g=c.createGain(),end=t+Math.min(d*1.3+.4,3);o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,end);o.connect(g);g.connect(MG);o.start(t);o.stop(end+.05)};
 let base=c.currentTime+.4,ia=0,ib=0;
 mt=setInterval(()=>{if(!D.music||D.song!=key){clearInterval(mt);mt=0;return}
  const now=c.currentTime,lim=now+1.5;
  const run=(X,i,v,ty)=>{while(i<X.ev.length&&base+X.ev[i][0]<lim){const [t,ns,d]=X.ev[i++],st=base+t;if(st>=now-.05)ns.forEach(m=>pluck(hz(m),st,d,v,ty))}return i};
  ia=run(A,ia,.12);ib=run(B,ib,.07,'triangle');
  if(ia>=A.ev.length&&ib>=B.ev.length){base=Math.max(base+len+4+Math.random()*5,now+1);ia=ib=0}},250)}
const sm0=startMusic;startMusic=()=>{if(SONGS[D.song])startSong(D.song);else sm0()};
function setSong(v){D.song=v;save();if(D.music){clearInterval(mt);mt=0;startMusic()}draw()}

// поворот, размер и закрепление: границы считаются по повёрнутому предмету
let szm=null;
function fit(o){const P=$('plan'),W=P.clientWidth,H=P.clientHeight,a=(o.rot||0)*Math.PI/180,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a));
 let w=o.w*W/100,h=o.h*H/100;const cx=o.x*W/100+w/2,cy=o.y*H/100+h/2,k=Math.min(1,W/(w*c+h*n),H/(w*n+h*c));w*=k;h*=k;
 const bw=(w*c+h*n)/2,bh=(w*n+h*c)/2,lim=(v,m,M)=>Math.max(m,Math.min(M,v));
 o.w=w/W*100;o.h=h/H*100;o.x=(lim(cx,bw,W-bw)-w/2)/W*100;o.y=(lim(cy,bh,H-bh)-h/2)/H*100}
function resize(o,nw,nh,W,H){const a=(o.rot||0)*Math.PI/180,c=Math.cos(a),n=Math.sin(a),w=o.w*W/100,h=o.h*H/100;nw=Math.max(28,nw);nh=Math.max(24,nh);
 const dx=(nw-w)/2,dy=(nh-h)/2,cx=o.x*W/100+w/2+dx*c-dy*n,cy=o.y*H/100+h/2+dx*n+dy*c;
 o.w=nw/W*100;o.h=nh/H*100;o.x=(cx-nw/2)/W*100;o.y=(cy-nh/2)/H*100;fit(o)}
size=(a,b)=>{const o=obj(),P=$('plan'),W=P.clientWidth,H=P.clientHeight,w=o.w*W/100,h=o.h*H/100,nw=Math.max(28,w+a*12),nh=Math.max(24,h+b*12);snapMap();
 o.x-=(nw-w)/2/W*100;o.y-=(nh-h)/2/H*100;o.w=nw/W*100;o.h=nh/H*100;fit(o);save();draw()};
turn=()=>{snapMap();const o=obj();o.rot=((o.rot||0)+90)%360;fit(o);save();draw()};
tf=(k,v)=>{const o=obj();o[k]=+v;fit(o);const el=$('plan').querySelector(`[data-id="${o.id}"]`);Object.assign(el.style,{left:o.x+'%',top:o.y+'%',width:o.w+'%',height:o.h+'%',transform:`rotate(${o.rot||0}deg) skewX(${o.sk||0}deg)`})};
function lockObj(){const o=obj();snapMap();o.lock=o.lock?0:1;szm=null;save();draw()}
const pnl=panel;panel=o=>{if(!move)return pnl(o);const b=`<button class="main" onclick="lockObj()">${o.lock?'🔓 Открепить':'🔒 Закрепить на месте'}</button>`;
 return o.lock?`<div class="item"><b>${esc(o.name||KIND[o.k][0])}</b><div>Закреплён: не двигается и не меняется.</div>${b}</div>`:b+pnl(o)};

// красивые окна вместо системных
function ask(msg,yesNo=true){return new Promise(ok=>{const d=document.createElement('dialog'),del=/^(Удалить|Убрать)/.test(msg);d.className='dlg';
 d.innerHTML=`<div class="di">${del?'🗑️':yesNo?'🤔':'🌿'}</div><p></p><div class="db">${yesNo?'<button value="">Отмена</button>':''}<button value="1" class="${del?'red':'yes'}">${del?msg.split(' ')[0]:yesNo?'Да':'Понятно'}</button></div>`;
 d.querySelector('p').textContent=msg;d.querySelectorAll('button').forEach(b=>b.onclick=()=>d.close(b.value));
 d.onclose=()=>{d.remove();ok(!!d.returnValue)};document.body.append(d);d.showModal()})}
window.alert=m=>{ask(String(m),false)};

// план по нескольким фото
let shots=[],shotNote='',scanning=false;
async function addShots(el){const files=[...el.files];el.value='';
 for(const f of files){if(shots.length>=6){alert('Можно не больше 6 фото.');break}
  try{shots.push((await shrink(f)).p)}catch{alert('Одно из фото не открылось, остальные добавлены.')}}draw()}
const shotBox=()=>`<div class="item"><b>План по фото (ИИ)</b><div>Добавьте 2–6 снимков дачи с разных сторон, лучше с крыльца или из окна второго этажа.</div>
 <div class="th">${shots.map((p,i)=>`<button onclick="shots.splice(${i},1);draw()" aria-label="Убрать фото ${i+1}"><img src="${p}" alt="">✕</button>`).join('')}</div>
 <label class="btn">📸 Добавить фото<input type="file" accept="image/*" multiple hidden onchange="addShots(this)"></label>
 <textarea placeholder="Подсказка: например, ворота внизу, дом слева, теплица за домом" oninput="shotNote=this.value">${esc(shotNote)}</textarea>
 <button class="main" onclick="scan(this)" ${shots.length||D.bg?'':'disabled'}>🤖 Построить план</button></div>`;
const d12=draw;draw=()=>{d12();if(tab=='map'&&move)$('plan').insertAdjacentHTML('afterend',shotBox())};
async function scan(btn){if(scanning||!(shots.length||D.bg))return;
 if(!await ask('Фото участка и подсказка будут отправлены в Google Gemini. Продолжить?'))return;
 scanning=true;btn.disabled=true;btn.textContent='⏳ Изучаю фото, это до минуты…';
 const a=plan(),year=Y,ac=new AbortController(),timer=setTimeout(()=>ac.abort(),90000),top=!!D.bg;
 try{const imgs=(top?[D.bg.p]:[]).concat(shots).map(p=>p.split(',')[1]);
  const r=await fetch(D.aiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({imgs,top,note:shotNote}),signal:ac.signal}),j=await r.json();
  if(!j.items)throw new Error(j.e=='empty'?'сначала обновите код воркера в Cloudflare':j.e||'нет ответа');
  const lim=v=>Math.max(0,Math.min(1000,+v||0))/10,add=[];
  for(const i of j.items){const b=i.box_2d;if(!Object.hasOwn(KIND,i.k)||!Array.isArray(b))continue;
   const y=lim(b[0]),x=lim(b[1]),h=lim(b[2])-y,w=lim(b[3])-x;if(w<1||h<1)continue;
   add.push({id:newId(),k:i.k,name:String(i.name||'').slice(0,40),x,y,w,h,log:[],note:''})}
  if(!add.length)alert('Предметы не найдены. Добавьте фото с обзором пошире и напишите подсказку.');
  else if(!a.length||await ask('Найдено предметов: '+add.length+'. Добавить их к тем, что уже на плане?')){Y=year;snapMap();a.push(...add);save();alert('Готово. Это черновик: передвиньте предметы на свои места. «Отменить действие» уберёт все добавленные.')}
 }catch(e){alert('Не получилось: '+(e.name=='AbortError'?'сервер долго не отвечает':e.message))}
 clearTimeout(timer);scanning=false;if(tab=='map')draw()}
