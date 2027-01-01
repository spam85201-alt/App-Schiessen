// Eigene Meldungsfenster (die System-Meldungen zeigen immer die Webadresse an)
let dialogClose=null;
function ask(text,onlyOk){return new Promise(done=>{dialogClose?.(false);const d=document.createElement('div');d.className='modal-backdrop';d.style.cssText='position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:24px;background:#000a';
d.innerHTML='<div role="alertdialog" aria-modal="true" style="background:var(--card);color:var(--ink);border:1px solid var(--sig);border-radius:16px;padding:20px;max-width:360px;width:100%"><p></p><div class="row">'+(onlyOk?'':'<button>Abbrechen</button>')+'<button class="p">OK</button></div></div>';
d.querySelector('p').textContent=text;const close=v=>{dialogClose=null;d.remove();done(v)};dialogClose=close;d.querySelectorAll('button').forEach(b=>b.onclick=()=>close(b.className==='p'));document.body.appendChild(d)})}
window.alert=text=>{ask(text,true)};
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>parseFloat(String(v).replace(',','.'))||0;
const START=['Grundstellung','Grundstellung verdeckt','Bereitschaftsstellung','Einsatzstellung','Kontaktstellung','Schiessstellung'];
const MORE=['Barrikade','rechts','links','kniend','liegend','Einhändig dominante Hand','Einhändig support Hand'];
const ZONE=['A4','20x20','A6','X-Zone','Präz-Kreis'],COL=['Grün','Orange','Blau','Gelb'];
const stageNew=()=>({zone:[],zoneOwn:'',tcol:[],tcolOwn:'',d:'',n:'',t:'',noTime:false,max:'',noPts:false,start:[],info:'',more:[],moreOwn:''});
let db={tests:[{id:1,name:'Standard Test 1',fav:false,stages:[{...stageNew(),d:7,n:2,t:3,max:20}]}],log:[]};
try{db=JSON.parse(localStorage.tt)||db}catch(e){}
function upgrade(){
 db.menu??=[['Alle Schiesstests','#2a3c35'],['Favoriten','#2a3c35'],['SE Basilisk','#7a1f1f'],['Drills','#2a3c35'],['Verlauf','#2a3c35'],['Timer','#2a3c35']].map(([name,color])=>({name,color}));
 db.menu[1].name='Favoriten';db.menu[6]??={name:'IPSC',color:'#2a3c35'};db.seBg??='#22303a';db.homeOrder??=[0,3,1,4,5];if(!db.homeOrder.includes(6))db.homeOrder.splice(db.homeOrder.indexOf(3)+1,0,6);
 db.tests.forEach(t=>{t.color??='#2a3c35'});
}
// Reparatur: früher ging beim Schiessen die Distanz verloren
function repair(){const fix=(res,name,ipsc)=>(res||[]).forEach((r,j)=>{if(r.a===undefined||r.hd!==undefined)return;r.hd=ipsc?r.d:'';r.d=db.tests.find(t=>t.name===name)?.stages[j]?.d??''});
[...db.log,db.run].forEach(e=>{if(!e)return;if(e.people)e.people.forEach(p=>fix(p.res,e.name,e.ipsc));if(!e.people||db.run===e)fix(e.res,e.name,e.ipsc)})}
upgrade();repair();
// Alte Angaben übernehmen
function migrate(){db.tests.forEach(t=>t.stages.forEach(r=>{if(r.more?.includes('Supporthand'))r.more=r.more.map(x=>x==='Supporthand'?'Einhändig support Hand':x);if(r.more?.includes('Einhändig')){r.more=r.more.filter(x=>x!=='Einhändig');r.moreOwn=[r.moreOwn,'Einhändig'].filter(Boolean).join(', ')}if(r.files){t.files=[...(t.files||[]),...r.files];delete r.files}}))}
migrate();
// Farbthemen: Name, Hintergrund, Flächen, Schrift, Nebentext, Akzent
const THEMES=[['Waldgrün','#22303a','#2a3c35','#f3efe2','#a9b8b0','#ff7a1a'],['Nachtblau','#111a2e','#1f2d4a','#eef2ff','#a7b4d0','#ffc400'],['Anthrazit','#161616','#2b2b2b','#f5f5f5','#b0b0b0','#ff5248'],['Sand (hell)','#f4efe2','#e4dac4','#231f17','#6a6150','#e8731a'],['Hoher Kontrast','#000000','#1c1c1c','#ffffff','#dddddd','#ffe600'],['Bordeaux','#2a1016','#47202a','#fbeef0','#d3a9b1','#ff9f1c'],['Violett','#1b1330','#30244f','#f3eefc','#b9abd8','#c084fc'],['Petrol','#06262b','#0f3f46','#e8fbfb','#9cc9cb','#2dd4bf'],['Oliv','#26291a','#3b4028','#f2f0dc','#bfbd9c','#d9a521'],['Pink','#2b1022','#4a1f3c','#ffeef8','#e0aacb','#ff4fa3'],['Hellblau','#eaf4fb','#cfe4f3','#102433','#4a6477','#1e88e5'],['Weiss','#ffffff','#ececec','#151515','#555555','#ff7a1a']];
const inkOn=c=>{const n=parseInt(c.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140?'#111111':'#ffffff'};
document.head.insertAdjacentHTML('beforeend','<style>.test-edit-wrap{display:flex;flex-direction:column}.test-edit-wrap>.big{flex:1;height:auto}.test-edit-wrap .test-item{height:auto}.resume,.info-btn{background:var(--card)}.resume-head,.resume-head span{color:var(--ink)}</style>');
const theme=()=>{if(db.theme==='own'){const [b,c,a]=db.own;return['Eigenes',b,c,inkOn(b),inkOn(b),a]}return THEMES[db.theme||0]||THEMES[0]};
function ownColor(i,v){db.own??=theme().filter((x,k)=>k===1||k===2||k===5);db.own[i]=v;db.theme='own';applyTheme();save()}
function applyTheme(){['bg','card','ink','mute','sig'].forEach((k,i)=>document.documentElement.style.setProperty('--'+k,theme()[i+1]))}
function setTheme(i){db.theme=i;applyTheme();save();editHome()}
applyTheme();
const save=()=>{db.run=run;try{localStorage.tt=JSON.stringify(db)}catch(e){alert('Speichern fehlgeschlagen')}};
const find=id=>db.tests.find(t=>t.id==id);
let run=db.run||null;
document.addEventListener?.('visibilitychange',()=>run&&save());
const ink=c=>{const n=parseInt(c.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140?'#111':'#fff'};
const paint=c=>c==='#2a3c35'?'':`style="background:${c};color:${ink(c)}"`;
function show(title,html){stop();document.body.style.background='';app.innerHTML=(title?`<button onclick="home()">‹ Start</button><h2>${title}</h2>`:'')+html;scrollTo(0,0)}
const acts=['list()','list(1)',"list(0,'se')","list(0,'drill')",'history_()','timer()',"list(0,'ipsc')"];
let pageEdit=false,dragData=null;
// Zurück-Taste des Handys: ein Verlaufseintrag pro Ebene
let depth=0,parent=null,skip=false,lastList=()=>list();
function nav(d,up){parent=up;if(skip)return;const cur=history.state?.d||0;if(d>cur)for(let i=cur+1;i<=d;i++)history.pushState({d:i},'');else if(d<cur){skip=true;history.go(d-cur)}depth=d}
addEventListener('popstate',()=>{if(skip){skip=false;const cur=history.state?.d||0;if(depth>cur)for(let i=cur+1;i<=depth;i++)history.pushState({d:i},'');return}
const modal=$('#echoInfoModal');if(modal){modal.remove();history.pushState({d:depth},'');return}
if(dialogClose){dialogClose(false);history.pushState({d:depth},'');return}
if($('#editing')){history.pushState({d:depth},'');const up=parent;ask('Änderungen verwerfen?').then(ok=>{if(ok&&up)up()});return}
if(parent)parent()});
function home0(){
 pageEdit=false;nav(0,null);
 const active=run?`<div class="resume"><div class="resume-head"><b>OFFENES TRAINING</b><span>● Aktiv</span></div><h2>${esc(run.name)}</h2><p>Ein angefangener Durchlauf ist gespeichert.</p><button class="p resume-btn" onclick="sheet()">Training fortsetzen →</button><button class="resume-discard" onclick="ask('Offenes Training wirklich verwerfen? Alle noch nicht gespeicherten Ergebnisse gehen verloren.').then(ok=>{if(ok){run=null;save();home()}})">Training verwerfen</button></div>`:'';
 const buttons=db.homeOrder.map(i=>`<button class="big" ${paint(db.menu[i].color)} onclick="${acts[i]}">${esc(db.menu[i].name)}</button>`).join('');
 show('',`<h1><img src="icon-192.png" alt="">HitTrack</h1>${active}${buttons}<button onclick="editHome()">Startseite bearbeiten</button>`);
}
function editHome0(){
 const rows=db.homeOrder.map((idx,pos)=>`<div class="menu-edit-row"><div class="menu-edit-controls"><button onclick="moveHome(${pos},-1)" ${pos===0?'disabled':''}>↑</button><button onclick="moveHome(${pos},1)" ${pos===db.homeOrder.length-1?'disabled':''}>↓</button></div><div class="menu-edit-fields"><input aria-label="Buttonname" value="${esc(db.menu[idx].name)}" oninput="db.menu[${idx}].name=this.value;save()"><input aria-label="Buttonfarbe" type="color" value="${db.menu[idx].color==='#2a3c35'?theme()[2]:db.menu[idx].color}" oninput="db.menu[${idx}].color=this.value;save()"></div></div>`).join('');
 nav(1,home);show('Startseite bearbeiten',`<p><b>Farbthema</b></p><div class="grid">${THEMES.map((t,i)=>`<button style="background:${t[2]};color:${t[3]};border:3px solid ${i===(db.theme||0)?t[5]:t[2]}" onclick="setTheme(${i})">${i===(db.theme||0)?'✓ ':''}${t[0]}</button>`).join('')}</div><p>Reihenfolge, Namen und Farben der Hauptmenü-Buttons anpassen.</p>${rows}<button class="p" onclick="home()">Fertig</button>`);
}
function moveHome(pos,dir){const next=pos+dir;if(next<0||next>=db.homeOrder.length)return;[db.homeOrder[pos],db.homeOrder[next]]=[db.homeOrder[next],db.homeOrder[pos]];save();editHome()}
const back=c=>c==='se'?"list(0,'se')":c==='drill'?"list(0,'drill')":'list()';
function list0(fav,cat='test',keepEdit=false){
 if(!keepEdit)pageEdit=false;
 lastList=()=>list(fav,cat);lastFav=fav?1:0;lastCat=cat;nav(cat==='se'?2:1,cat==='se'?()=>list():home);
 const l=db.tests.filter(t=>fav?t.fav:(t.cat||'test')===cat),menuIndex=cat==='se'?2:cat==='drill'?3:cat==='ipsc'?6:0;
 const title=fav?'Favoriten':esc(db.menu[menuIndex].name);
 const items=l.map(t=>`<div class="test-edit-wrap"><button class="big test-item" data-test-id="${t.id}" data-cat="${cat}" draggable="true" ${t.color?paint(t.color):''} onpointerdown="dragStart(event,${t.id},'${cat}')" onclick="detail(${t.id})">${t.fav?'★ ':''}${esc(t.name)} <small class="drag-hint">⠿</small></button>${pageEdit?`<button class="edit-inline" onclick="editLook(${t.id})">Name / Farbe bearbeiten</button>`:''}</div>`).join('');
 const seButton=!fav&&cat==='test'?`<div class="test-edit-wrap"><button class="big" ${paint(db.menu[2].color)} onclick="list(0,'se')">${esc(db.menu[2].name)}</button>${pageEdit?`<button class="edit-inline" onclick="editMenuButton(2)">Name / Farbe bearbeiten</button>`:''}</div>`:'';
 show(title,(cat==='se'?'<button onclick="list()">‹ '+esc(db.menu[0].name)+'</button>':'')+`<div style="min-height:calc(100vh - 290px)"><div class="page-edit-bar"><button onclick="togglePageEdit(${fav?1:0},'${cat}')">Seite bearbeiten</button></div><div class="grid">${seButton}${items}</div>`+(l.length?'':'<p>Noch leer.</p>')+(cat==='se'?`<label>Hintergrundfarbe<input type="color" value="${db.seBg==='#22303a'?theme()[1]:db.seBg}" oninput="db.seBg=this.value;save();document.body.style.background=this.value"></label>`:'')+'</div>'+(fav?'':`<button class="p" onclick="edit(0,'${cat}')">Neuen ${cat==='drill'?'Drill':cat==='ipsc'?'IPSC-Test':cat==='se'?'Button':'Schiesstest'} erstellen</button>`));
 if(cat==='se')document.body.style.background=db.seBg==='#22303a'?'':db.seBg;
 if(pageEdit)$('.page-edit-bar button').textContent='Bearbeitung beenden';
}
function togglePageEdit(fav,cat){pageEdit=!pageEdit;list(fav,cat,true);if(pageEdit){const b=$('.page-edit-bar button');if(b)b.textContent='Bearbeitung beenden'}}
function editMenuButton(i){nav(3,()=>list());show('Button bearbeiten',`<label>Name<input id="menuName" value="${esc(db.menu[i].name)}"></label><label>Farbe<input id="menuColor" type="color" value="${db.menu[i].color}"></label><button class="p" onclick="db.menu[${i}].name=$('#menuName').value;db.menu[${i}].color=$('#menuColor').value;save();list()">Speichern</button>`)}
function editLook(id){const t=find(id),done=lastList,cat=t.cat||'test';nav(3,done);show('Button bearbeiten',`<label>Name<input id="lookName" value="${esc(t.name)}"></label><label>Farbe<input id="lookColor" type="color" value="${t.color||'#2a3c35'}"></label><button class="p" onclick="saveLook(${id})">Speichern</button>`)}
function saveLook(id){const t=find(id),n=$('#lookName').value.trim();if(!n)return alert('Bitte einen Namen eingeben');t.name=n;t.color=$('#lookColor').value;save();lastList();togglePageEdit(lastFav,lastCat)}
let lastFav=0,lastCat='test';
function dragStart(e,id,cat){if(!pageEdit)return;dragData={id,cat};e.currentTarget.classList.add('dragging')}
function reorderTo(id,cat){if(!dragData)return;if(dragData.cat!==cat||dragData.id===id){dragData=null;document.querySelectorAll('.dragging').forEach(x=>x.classList.remove('dragging'));return;}const from=db.tests.findIndex(t=>t.id===dragData.id),ordered=db.tests.filter(t=>(t.cat||'test')===cat),fromPos=ordered.findIndex(t=>t.id===dragData.id),toPos=ordered.findIndex(t=>t.id===id),item=db.tests.splice(from,1)[0],target=db.tests.findIndex(t=>t.id===id);if(target>=0)db.tests.splice(target+(fromPos<toPos?1:0),0,item);dragData=null;save();list(0,cat,true);if(pageEdit){const b=$('.page-edit-bar button');if(b)b.textContent='Bearbeitung beenden'}}
document.addEventListener('pointerup',e=>{if(!dragData)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.test-item');if(target)reorderTo(Number(target.dataset.testId),dragData.cat);else{document.querySelectorAll('.dragging').forEach(x=>x.classList.remove('dragging'));dragData=null}});
document.addEventListener('dragstart',e=>{const item=e.target.closest('.test-item');if(item&&pageEdit)dragData={id:Number(item.dataset.testId),cat:item.dataset.cat||'test'}});
document.addEventListener('dragover',e=>{if(e.target.closest('.test-item'))e.preventDefault()});
document.addEventListener('drop',e=>{const item=e.target.closest('.test-item');if(item&&dragData){e.preventDefault();reorderTo(Number(item.dataset.testId),dragData.cat)}});

// Anhänge liegen in IndexedDB, im Durchgang steht nur der Verweis
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('hittrack',1);o.onupgradeneeded=()=>o.result.createObjectStore('files');o.onerror=()=>no(o.error);o.onsuccess=()=>{const tx=o.result.transaction('files',mode),q=fn(tx.objectStore('files'));tx.oncomplete=()=>{o.result.close();ok(q?.result)};tx.onabort=tx.onerror=()=>no(tx.error)}});
async function addFile(el){const f=el.files[0],st=draft;if(!f)return;if(f.size>15e6)return alert('Die Datei ist grösser als 15 MB.');const key=Date.now()+'-'+Math.random().toString(36).slice(2,7);try{await idb('readwrite',o=>o.put(f,key))}catch(e){return alert('Anhang konnte nicht gespeichert werden')}st.files=[...(st.files||[]),{key,name:f.name}];if($('#editing'))showForm()}
async function openFile(key,name){const f=await idb('readonly',o=>o.get(key)).catch(()=>null);if(!f)return alert('Anhang nicht gefunden');const u=URL.createObjectURL(f);$('#echoInfoModal')?.remove();app.insertAdjacentHTML('beforeend',`<div class="modal-backdrop" id="echoInfoModal" onclick="if(event.target===this)this.remove()"><div class="info-modal" style="max-height:85vh;overflow:auto"><button class="modal-close" onclick="$('#echoInfoModal').remove()">×</button>${f.type.startsWith('image/')?`<img src="${u}" style="max-width:100%">`:''}<p><a href="${u}" download="${esc(name)}" style="color:inherit">${esc(name)} herunterladen</a></p></div></div>`)}
const info=t=>(t.notes?`<p style="white-space:pre-wrap"><b>Material / Notizen:</b><br>${esc(t.notes)}</p>`:'')+clips(t);
const testFields=()=>draft.person?'':`<label>Notizen (benötigtes Material)<textarea rows="3" oninput="draft.notes=this.value">${esc(draft.notes)}</textarea></label><label>Foto oder Dokument anfügen<input type="file" accept="image/*,.pdf,.doc,.docx,.txt" onchange="addFile(this)"></label>${(draft.files||[]).map((f,k)=>`<div class="row">${clips({files:[f]})}<button type="button" style="flex:0 0 48px" onclick="draft.files.splice(${k},1);showForm()">×</button></div>`).join('')}`;
const clips=s=>(s.files||[]).map(f=>`<button type="button" data-n="${esc(f.name)}" onclick="openFile('${f.key}',this.dataset.n)">📎 ${esc(f.name)}</button>`).join('');
const splits=a=>a.map((x,i)=>(x-(i?a[i-1]:0)).toFixed(2)).join(' / ');
const shotText=r=>(r.shots?.length?`<br>Schüsse: ${splits(r.shots)}`:'')+(num(r.zeit)||r.shots?.length?`<br>Gesamtzeit: ${(num(r.zeit)||r.shots.at(-1)).toFixed(2)} s`:'');
const facts=s=>`${s.d} m, ${s.n} Schuss, ${s.noTime||!num(s.t)?'ohne Zeitlimite':s.t+' s'}, ${s.noPts||!num(s.max)?'ohne Punkte':'max. '+s.max+' Punkte'}`;
const pos=s=>[...(s.start||[]),s.info].filter(Boolean).join(', ');
const extra=s=>[...(s.more||[]),s.moreOwn].filter(Boolean).join(', ');
const join=(a,o)=>[...(a||[]),o].filter(Boolean).join(', ');
const desc=s=>(join(s.zone,s.zoneOwn)?`<br>Zielzone: ${esc(join(s.zone,s.zoneOwn))}`:'')+(join(s.tcol,s.tcolOwn)?`<br>Zielfarbe: ${esc(join(s.tcol,s.tcolOwn))}`:'')+(pos(s)?`<br>Startposition: ${esc(pos(s))}`:'')+(extra(s)?`<br>Details: ${esc(extra(s))}`:'')+clips(s);

function detail0(id){const t=find(id),c=t.cat||'test';nav(3,lastList);show(esc(t.name),`${info(t)}<button onclick="lastList()">‹ Zur Liste</button>`+t.stages.map((s,i)=>`<div class="box"><b>Durchgang ${i+1}</b><br>${facts(s)}${desc(s)}</div>`).join('')+
`<button class="p" onclick="start(${id})">Schiessen</button>
<button onclick="find(${id}).fav=!find(${id}).fav;save();detail(${id})">${t.fav?'★ Aus Favoriten entfernen':'☆ Zu Favoriten'}</button>
<button onclick="move(${id})">In der Liste nach oben</button><button onclick="edit(${id})">Bearbeiten</button><button onclick="del(${id})">Löschen</button>`)}
function move(id){const t=find(id),c=t.cat||'test',i=db.tests.indexOf(t);for(let j=i-1;j>=0;j--)if((db.tests[j].cat||'test')===c){db.tests[i]=db.tests[j];db.tests[j]=t;break}save();list(0,c)}
async function del(id){if(await ask('Wirklich löschen?')){const c=find(id).cat||'test';db.tests=db.tests.filter(t=>t.id!=id);save();list(0,c)}}

let draft;
function edit(id,cat){draft=id?structuredClone(find(id)):{id:Date.now(),name:'',cat,fav:false,color:'#2a3c35',stages:[stageNew()]};if(!id&&cat==='ipsc')Object.assign(draft.stages[0],{noTime:true,noPts:true});showForm()}
const boxes=(i,key,all)=>all.map(o=>`<label class="chk"><input type="checkbox" ${(draft.stages[i][key]||[]).includes(o)?'checked':''} onchange="tick(${i},'${key}','${o}',this.checked)">${o}</label>`).join('');
function tick(i,k,o,on){const s=draft.stages[i];s[k]=(s[k]||[]).filter(x=>x!==o);if(on)s[k].push(o);mark(i,k)}
const OWN={zone:'zoneOwn',tcol:'tcolOwn',start:'info',more:'moreOwn'};
const chosen=(i,k)=>join(draft.stages[i][k],draft.stages[i][OWN[k]]);
function mark(i,k){const e=$('#m'+k+i);if(e)e.textContent=chosen(i,k)?': '+chosen(i,k):''}
const fold=(i,k,title,all)=>`<details><summary>${title}<small id="m${k}${i}">${chosen(i,k)?': '+esc(chosen(i,k)):''}</small></summary>${boxes(i,k,all)}<label>Eigene Angabe<input value="${esc(draft.stages[i][OWN[k]])}" oninput="draft.stages[${i}].${OWN[k]}=this.value;mark(${i},'${k}')"></label></details>`;
const field=(i,k,label,mode='')=>`<label>${label}<input id="${k}${i}" ${mode} value="${esc(draft.stages[i][k])}" oninput="draft.stages[${i}].${k}=this.value"></label>`;
const off=(i,flag,k,label)=>`<label class="chk"><input type="checkbox" ${draft.stages[i][flag]?'checked':''} onchange="draft.stages[${i}].${flag}=this.checked;$('#${k}${i}').disabled=this.checked">${label}</label>`;
function showForm(to){nav(draft.person?5:4,draft.person?sheet:find(draft.id)?()=>detail(draft.id):()=>list(0,draft.cat||'test'));const y=scrollY,again=!!$('#editing'),dec='inputmode="decimal"';show('Bearbeiten',`<label id="editing">Name<input value="${esc(draft.name)}" oninput="draft.name=this.value"></label>${testFields()}<label>Farbe des Buttons<input type="color" value="${draft.color||'#2a3c35'}" oninput="draft.color=this.value"></label>`+
draft.stages.map((s,i)=>`<div class="box" id="s${i}"><b>Durchgang ${i+1}</b>`+'<div class="row top"><div>'+field(i,'d','Distanz (m)',dec)+field(i,'n','Anzahl Schuss',dec).replace('<label>','</div><div><label>')+'</div></div><div class="row top"><div>'+field(i,'t','Zeit (s)',dec+(s.noTime?' disabled':''))+off(i,'noTime','t','ohne Zeitlimite')+'</div><div>'+field(i,'max','Max. Punkte',dec+(s.noPts?' disabled':''))+off(i,'noPts','max','ohne Punkte')+'</div></div>'+fold(i,'zone','Zielzone',ZONE)+fold(i,'tcol','Zielfarbe',COL)
+fold(i,'start','Startposition',START)+fold(i,'more','Weitere Details',MORE)
+`<button onclick="copyStage(${i})">Durchgang duplizieren</button><button onclick="draft.stages.splice(${i},1);showForm()">Durchgang entfernen</button></div>`).join('')+
'<button onclick="addStage()">Durchgang hinzufügen</button><button class="p" onclick="keep()">Speichern</button><button onclick="draft.person?sheet():list(0,draft.cat||\'test\')">Abbrechen</button>');
if(to!=null)$('#s'+to)?.scrollIntoView();else if(again)scrollTo(0,y)}
function addStage(){const x=draft.cat==='ipsc';draft.stages.push({...stageNew(),noTime:x,noPts:x});showForm(draft.stages.length-1)}
function copyStage(i){const c=structuredClone(draft.stages[i]);if(c.shots)Object.assign(c,{p:'',zeit:'',shots:[]});draft.stages.splice(i+1,0,c);showForm(i+1)}
function keep(){if(!draft.name.trim())return alert('Bitte einen Namen eingeben');
draft.stages.forEach(s=>['d','n','t','max'].forEach(k=>s[k]=num(s[k])));
if(draft.person){const p=run.people[run.cur];p.name=draft.name;p.res=draft.stages.map(x=>({p:'',zeit:'',shots:[],...x}));save();return sheet()}
const i=db.tests.findIndex(t=>t.id==draft.id);i<0?db.tests.push(draft):db.tests[i]=draft;save();detail(draft.id)}

const isSE=t=>t.cat==='se'||/basilisk/i.test(t.name);
const HITS={a:'',c:'',hd:'',st:'',miss:'',ns:'',proc:''};
const fresh=t=>t.stages.map(s=>({...s,...HITS,p:'',zeit:'',shots:[]}));
async function start(id){const t=find(id);if(run&&run.id===id)return sheet();if(run&&!await ask('Ein anderes Training ist noch offen. Soll es verworfen und dieses Training gestartet werden?'))return;
if(t.cat==='ipsc')return nav(4,()=>detail(id)),show(esc(t.name),'<p>Wie viele Schützen?</p><div class="grid">'+[1,2,3,4].map(n=>`<button class="big" onclick="team(${id},${n})">${n}</button>`).join('')+'</div>');return nav(4,()=>detail(id)),show(esc(t.name),'<p>Wie viele Personen schiessen?</p><div class="grid">'+[1,2,3,4].map(n=>`<button class="big" onclick="team(${id},${n})">${n}</button>`).join('')+'</div>');}
function team(id,n){const t=find(id),own=!isSE(t)&&t.cat!=='ipsc';if(own&&n===1){run={id,name:t.name,res:fresh(t)};save();return sheet()}run={stagePts:own,id,name:t.name,ipsc:t.cat==='ipsc',pen:{miss:10,ns:10,proc:10},ppt:own?null:5,cur:0,people:Array.from({length:n},(_,i)=>({pf:'Minor',name:'Person '+(i+1),res:fresh(t),note:'',hits:''}))};run.res=run.people[0].res;save();sheet()}
function pick(i){run.cur=i;run.res=run.people[i].res;save();sheet()}
const stats=(p,ppt)=>{const time=p.res.reduce((a,r)=>a+num(r.zeit),0),hits=ppt===null?'–':num(p.hits);return{time,hits,pts:ppt===null?p.res.reduce((a,r)=>a+(r.noPts?0:num(r.p)),0):hits*ppt}};
const hf=x=>x.time>0?(x.pts/x.time).toFixed(2):'–';
function table(people,ppt){const rows=people.map(p=>({name:p.name,...stats(p,ppt)}));
return '<table><tr><th>Name</th><th>Zeit s</th><th>Treffer</th><th>Punkte</th><th>Hitfaktor</th></tr>'+rows.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.time.toFixed(2)}</td><td>${x.hits}</td><td>${x.pts}</td><td>${hf(x)}</td></tr>`).join('')+'</table>'}
const blank=r=>({...r,...HITS,p:'',zeit:'',shots:[]});
function copyPerson(){if(run.people.length>=4)return alert('Maximal 4 Personen');const res=structuredClone(run.people[run.cur].res).map(blank);run.people.push({pf:run.people[run.cur].pf,name:'Person '+(run.people.length+1),res,note:'',hits:''});pick(run.people.length-1);$('#pname').select()}
function editPerson(){const p=run.people[run.cur];draft={person:true,name:p.name,stages:structuredClone(p.res)};showForm()}
async function dropPerson(){if(run.people.length>1&&await ask('Diese Person entfernen?')){run.people.splice(run.cur,1);pick(0)}}
function sum(){const e=$('#sum');if(e)e.innerHTML=table(run.people,run.ppt);save()}
// ---------- IPSC ----------
const score=(r,pf,pen)=>Math.max(0,num(r.a)*5+num(r.c)*(pf==='Major'?4:3)+num(r.hd)*(pf==='Major'?2:1)+num(r.st)*5-num(r.miss)*pen.miss-num(r.ns)*pen.ns-num(r.proc)*pen.proc);
const factor=(pts,time)=>time>0?(pts/time).toFixed(4):'–';
const stageLine=(r,pf,pen)=>`${score(r,pf,pen)} Punkte, Hitfaktor ${factor(score(r,pf,pen),num(r.zeit))}`;
function ipscTable(people,pen){return '<table><tr><th>Name</th><th>Zeit s</th><th>Punkte</th><th>Hitfaktor</th></tr>'+people.map(p=>{const time=p.res.reduce((a,r)=>a+num(r.zeit),0),pts=p.res.reduce((a,r)=>a+score(r,p.pf,pen),0);return{name:p.name+' ('+p.pf+')',time,pts}}).sort((a,b)=>(b.pts/b.time||0)-(a.pts/a.time||0)).map(x=>`<tr><td>${esc(x.name)}</td><td>${x.time.toFixed(2)}</td><td>${x.pts}</td><td>${factor(x.pts,x.time)}</td></tr>`).join('')+'</table>'}
function ipscCalc(){const p=run.people[run.cur];p.res.forEach((r,i)=>{const e=$('#sc'+i);if(e)e.textContent=stageLine(r,p.pf,run.pen)});$('#sum').innerHTML=ipscTable(run.people,run.pen);save()}
function setIpsc(i,k,v){run.res[i][k]=v;ipscCalc()}
function ipscSheet(){const P=run.people,p=P[run.cur];run.res=p.res;
const inp=(i,r,k,l)=>`<label>${l}<input inputmode="decimal" value="${esc(r[k])}" oninput="setIpsc(${i},'${k}',this.value)"></label>`;
show(esc(run.name),'<div class="grid">'+P.map((x,i)=>`<button class="${i===run.cur?'p':''}" onclick="pick(${i})">${esc(x.name)}</button>`).join('')+`</div>${info(find(run.id)||{})}<label>Name<input id="pname" value="${esc(p.name)}" oninput="run.people[run.cur].name=this.value;ipscCalc()"></label><label>Powerfaktor<select onchange="run.people[run.cur].pf=this.value;ipscCalc()">${['Minor','Major'].map(f=>`<option ${p.pf===f?'selected':''}>${f}</option>`).join('')}</select></label><button onclick="editPerson()">Durchgänge dieser Person bearbeiten</button><button onclick="copyPerson()">Person duplizieren</button>${P.length>1?'<button onclick="dropPerson()">Diese Person entfernen</button>':''}`
+p.res.map((r,i)=>`<div class="box"><b>Durchgang ${i+1}</b><br><small>${r.d||0} m, ${r.n||0} Schuss${desc(r)}</small><div class="row">${inp(i,r,'a','A (Alpha)')}${inp(i,r,'c','C (Charlie)')}${inp(i,r,'hd','D (Delta)')}</div><div class="row">${inp(i,r,'st','Stahl / Fall')}${inp(i,r,'miss','Miss')}</div><div class="row">${inp(i,r,'ns','No-Shoot')}${inp(i,r,'proc','Verfahrensfehler')}</div>${inp(i,r,'zeit','Zeit (s)')}<button onclick="timer(${i})">Mit Timer schiessen</button><p id="sc${i}"><b>${stageLine(r,p.pf,run.pen)}</b></p></div>`).join('')
+`<details><summary>Punktabzüge einstellen</summary>${[['miss','Miss'],['ns','No-Shoot'],['proc','Verfahrensfehler']].map(([k,l])=>`<label>Abzug je ${l}<input inputmode="decimal" value="${run.pen[k]}" oninput="run.pen.${k}=num(this.value);ipscCalc()"></label>`).join('')}</details><label>Notizen<textarea rows="3" oninput="run.people[run.cur].note=this.value;save()">${esc(p.note)}</textarea></label><div id="sum">${ipscTable(P,run.pen)}</div><button class="p" onclick="finish()">Ergebnis speichern</button>`)}

function sheet(){sheet0();if(run?.stagePts)app.querySelectorAll('label').forEach(l=>{if(/\.hits=|run\.ppt=/.test(l.innerHTML))l.remove()})}
function sheet0(){const P=run.people,p=P&&P[run.cur];nav(4,find(run.id)?()=>detail(run.id):home);
if(run.ipsc)return ipscSheet();if(P)run.res=p.res;
show(esc(run.name),info(find(run.id)||{})+(P?'<div class="grid">'+P.map((x,i)=>`<button class="${i===run.cur?'p':''}" onclick="pick(${i})">${esc(x.name)}</button>`).join('')+`</div><label>Name<input id="pname" value="${esc(p.name)}" oninput="run.people[run.cur].name=this.value;sum()"></label><button onclick="editPerson()">Durchgänge dieser Person bearbeiten</button><button onclick="copyPerson()">Person duplizieren (mit allen Durchgängen)</button>${P.length>1?'<button onclick="dropPerson()">Diese Person entfernen</button>':''}`:'')
+run.res.map((r,i)=>`<div class="box"><b>${facts(r)}</b>${desc(r)}<div class="row">${(P&&!run.stagePts)||r.noPts?'':`<label>Punkte<input inputmode="decimal" value="${esc(r.p)}" oninput="run.res[${i}].p=this.value;save();if(run.people)sum()"></label>`}
<label>Zeit (s)<input inputmode="decimal" value="${esc(r.zeit)}" oninput="run.res[${i}].zeit=this.value;${P?'sum()':'save()'}"></label></div>
<small>${shotText(r)}</small><button onclick="timer(${i})">Mit Timer schiessen</button></div>`).join('')
+(P?`<label>Notizen zu dieser Person<textarea rows="3" oninput="run.people[run.cur].note=this.value;save()">${esc(p.note)}</textarea></label>
<label>Anzahl Treffer<input inputmode="numeric" value="${esc(p.hits)}" oninput="run.people[run.cur].hits=this.value;sum()"></label>
<label>Punkte pro Treffer<input inputmode="decimal" value="${run.ppt}" oninput="run.ppt=num(this.value);sum()"></label><div id="sum">${table(P,run.ppt)}</div>`:'')
+'<button class="p" onclick="finish()">Ergebnis speichern</button>')}
function finish0(){db.log.unshift({date:Date.now(),name:run.name,res:run.people?[]:run.res,people:run.people,ppt:run.ppt,ipsc:run.ipsc,pen:run.pen});run=null;save();history_()}

let histFilter='',histSort='new';
const CUP='<span style="float:right">🏆</span>';
const units=e=>e.people||[{res:e.res}];
function total(e,u){const times=u.res.map(r=>num(r.zeit)),done=u.res.every(r=>num(r.zeit)>0&&!(r.shots?.length&&!e.ipsc&&num(r.n)&&r.shots.length<num(r.n)));
const time=done?times.reduce((a,b)=>a+b,0):0,pts=e.ipsc?u.res.reduce((a,r)=>a+score(r,u.pf,e.pen),0):e.people&&e.ppt!==null?num(u.hits)*e.ppt:u.res.reduce((a,r)=>a+(r.noPts?0:num(r.p)),0);return{time,pts,hf:time?pts/time:0}}
const value=(x,m)=>m==='time'?(x.time?-x.time:null):x[m]||null;
const bestOf=(e,m)=>Math.max(...units(e).map(u=>value(total(e,u),m)??-Infinity));
const autoMetric=name=>{const all=db.log.filter(e=>e.name===name).flatMap(e=>units(e).map(u=>total(e,u)));return all.some(x=>x.hf)?'hf':all.some(x=>x.time)?'time':'pts'};
function stageValue(e,u,r){const time=num(r.zeit),pts=e.ipsc?score(r,u.pf,e.pen):r.noPts?0:num(r.p);if(!time||(r.shots?.length&&!e.ipsc&&num(r.n)&&r.shots.length<num(r.n)))return null;return pts?['hf',pts/time]:e.ipsc?null:['time',-time]}
function records(){const best={};db.log.forEach(e=>units(e).forEach(u=>u.res.forEach((r,j)=>{const v=stageValue(e,u,r);if(!v)return;const k=[e.name,j,v[0]].join('|'),b=best[k]??={max:-Infinity,count:0};b.count++;b.max=Math.max(b.max,v[1])})));return best}
function stageCup(best,e,u,r,j){const v=stageValue(e,u,r),b=v&&best[[e.name,j,v[0]].join('|')];return b&&b.count>1&&v[1]===b.max?CUP:''}
function entryCup(e){const m=histSort==='new'?autoMetric(e.name):histSort,all=db.log.filter(x=>x.name===e.name).flatMap(x=>units(x).map(u=>value(total(x,u),m))).filter(v=>v!=null);return all.length>(histSort==='new'?1:0)&&bestOf(e,m)===Math.max(...all)?CUP:''}
function history_0(){nav(1,home);show(esc(db.menu[4].name),db.log.map((e,i)=>i).sort((a,b)=>{if(histSort==='new')return a-b;const x=db.log[a],y=db.log[b];return !!entryCup(y)-!!entryCup(x)||x.name.localeCompare(y.name)||(bestOf(y,histSort)>bestOf(x,histSort)?1:bestOf(y,histSort)<bestOf(x,histSort)?-1:0)}).map(i=>{const e=db.log[i],best=records();if(histFilter&&e.name!==histFilter)return '';const r2=e.res.filter(r=>!r.noPts&&(String(r.p??'').trim()||num(r.max))),sum=k=>r2.reduce((a,r)=>a+num(r[k]),0);
if(e.ipsc)return `<div class="box"><b>${esc(e.name)}${entryCup(e)}</b> (IPSC)<br><small>${new Date(e.date).toLocaleString('de-CH')}</small>${ipscTable(e.people,e.pen)}<details><summary>Details</summary>${e.people.map(p=>`<p><b>${esc(p.name)}</b><br>${p.res.map((r,j)=>`${stageCup(best,e,p,r,j)}Durchgang ${j+1}: ${num(r.d)} m, A ${num(r.a)}, C ${num(r.c)}, D ${num(r.hd)}, Stahl ${num(r.st)}, Miss ${num(r.miss)}, NS ${num(r.ns)}, VF ${num(r.proc)}, ${num(r.zeit)} s, ${stageLine(r,p.pf,e.pen)}${clips(r)}`).join('<br>')}<br>${esc(p.note)}</p>`).join('')}<button onclick="ask('Eintrag löschen?').then(ok=>{if(ok){db.log.splice(${i},1);save();history_()}})">Eintrag löschen</button></details></div>`;
if(e.people)return `<div class="box"><b>${esc(e.name)}${entryCup(e)}</b><br><small>${new Date(e.date).toLocaleString('de-CH')}</small>${table(e.people,e.ppt)}<details><summary>Details</summary>${e.people.map(p=>`<p><b>${esc(p.name)}</b><br>${p.res.map((r,j)=>`${stageCup(best,e,p,r,j)}Durchgang ${j+1}: ${num(r.d)} m${shotText(r)}${clips(r)}`).join('<br>')}<br>${esc(p.note)}</p>`).join('')}<button onclick="ask('Eintrag löschen?').then(ok=>{if(ok){db.log.splice(${i},1);save();history_()}})">Eintrag löschen</button></details></div>`;
return `<div class="box"><b>${esc(e.name)}${entryCup(e)}</b><br><small>${new Date(e.date).toLocaleString('de-CH')}</small>${r2.length?`<br>${sum('p')} Punkte${sum('max')?' von '+sum('max'):''}`:''}
<details><summary>Details</summary>${e.res.map((r,j)=>`<p>${stageCup(best,e,{res:e.res},r,j)}<b>Durchgang ${j+1}</b><br>${facts(r)}${desc(r)}${shotText(r)}${r.noPts||!String(r.p??'').trim()?'':'<br>Punkte: '+esc(r.p)}</p>`).join('')}
<button onclick="ask('Eintrag löschen?').then(ok=>{if(ok){db.log.splice(${i},1);save();history_()}})">Eintrag löschen</button></details></div>`}).join('')||'<p>Noch keine Ergebnisse.</p>')
if(histFilter&&!db.log.some(e=>e.name===histFilter)){histFilter='';return history_()}
$('h2').insertAdjacentHTML('afterend',`<label>Test filtern<select onchange="histFilter=this.value;history_()"><option value="">Alle Tests</option>${[...new Set(db.log.map(e=>e.name))].sort().map(n=>`<option ${n===histFilter?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`);
$('h2').insertAdjacentHTML('afterend',`<label>Sortieren<select onchange="histSort=this.value;history_()">${[['new','Neueste zuerst'],['time','Schnellste Zeit'],['pts','Meiste Punkte'],['hf','Bester Hitfaktor']].map(([v,l])=>`<option value="${v}" ${v===histSort?'selected':''}>${l}</option>`).join('')}</select></label>`);
app.insertAdjacentHTML('beforeend','<button onclick="backup()">Datensicherung herunterladen</button><label>Sicherung einlesen<input type="file" accept=".json" onchange="restore(this)"></label>')}
const asUrl=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});
async function getFiles(){const out={};try{const keys=await idb('readonly',o=>o.getAllKeys());for(const k of keys)out[k]=await asUrl(await idb('readonly',o=>o.get(k)))}catch(e){alert('Anhänge konnten nicht mitgesichert werden')}return out}
async function putFiles(files){for(const [k,u] of Object.entries(files||{})){const b=await(await fetch(u)).blob();await idb('readwrite',o=>o.put(b,k))}}
async function backup(){db.lastBackup=Date.now();save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...db,files:await getFiles()})],{type:'application/json'}));a.download='hittrack-sicherung.json';a.click()}
async function restore(el){try{const d=JSON.parse(await el.files[0].text());if(!d.tests||!d.log)throw 0;if(await ask('Aktuelle Daten ersetzen?')){await putFiles(d.files);delete d.files;db=d;upgrade();repair();migrate();save();history_()}}catch(e){alert('Keine gültige Sicherungsdatei')}}

// ---------- Timer ----------
let ac,stream,nodes=[],ticks=[],shots=[],stage=null,set={mode:'fixed',delay:3,reps:1,pause:5,thr:0.9,min:35,lock:120,n:0,par:0};
Object.assign(set,db.timerSet||{});
let power=[];
function keepSet(){db.timerSet={reps:set.reps,pause:set.pause,mode:set.mode,delay:set.delay,thr:set.thr,min:set.min,lock:set.lock};save()}
// Ein Knall bleibt länger laut als ein Klicken: nach dem Auslösen 40 ms lang die mittlere Lautstärke messen
function detector(sr,onShot,onIgnore){let c=null,last=-9;return(x,t,z)=>{const a=Math.abs(x);
if(!c){if(a<set.thr||t-last<=set.lock/1000)return;c={t,z,sum:0,n:0}}
c.sum+=x*x;if(++c.n<sr*.04)return;const k=Math.round(Math.sqrt(c.sum/c.n)*100);
if(k>=set.min){last=c.t;onShot(c.z,k)}else onIgnore(c.z,k);c=null}}
function timer0(i){nav(i==null?1:5,i==null?home:sheet);show('Timer','');stage=i??null;shots=[];
if(stage!==null){const r=run.res[stage];set.n=run.ipsc?0:r.n;set.par=r.noTime?0:r.t}
app.innerHTML=`<button onclick="${stage===null?'home()':'sheet()'}">‹ Zurück</button><div id="clock">0.00</div><div id="msg" style="text-align:center">Bereit${stage!==null&&run.people?': '+esc(run.people[run.cur].name):''}</div>
<div class="row timer-actions"><button class="p timer-start" onclick="go()">Start</button><button class="timer-stop" onclick="stop();$('#msg').textContent='Gestoppt'">Stopp</button></div>
<div class="row"><label>Startverzug<select onchange="set.mode=this.value;keepSet()">${[['off','Sofort'],['fixed','Fix'],['random','Zufällig']].map(([v,l])=>`<option value="${v}" ${set.mode==v?'selected':''}>${l}</option>`).join('')}</select></label><label>Startverzug in Sekunden<input inputmode="decimal" type="number" min="0" step="0.1" value="${set.delay}" oninput="set.delay=Math.max(0,num(this.value));keepSet()"></label></div><small>Bei Zufällig wird eine zufällige Verzögerung zwischen 0 und dem eingestellten Wert verwendet.</small>
<div class="row"><label>Schusszahl (0 = offen)<input inputmode="numeric" value="${set.n}" oninput="set.n=num(this.value)"></label><label>Zeitlimit s (0 = ohne)<input inputmode="decimal" value="${set.par}" oninput="set.par=num(this.value)"></label></div>
<label>Auslöseschwelle (höher = unempfindlicher): <b id="vThr">${Math.round(set.thr*100)}</b><input type="range" min="5" max="99" step="1" value="${Math.round(set.thr*100)}" oninput="set.thr=this.value/100;$('#vThr').textContent=this.value;keepSet()"></label>
<label>Knallfilter: Mindeststärke 0–90 (höher = unempfindlicher)<input id="minK" type="number" inputmode="numeric" min="0" max="90" value="${set.min}" oninput="set.min=Math.min(90,Math.max(0,num(this.value)));$('#minR').value=set.min;keepSet()"></label><input id="minR" type="range" min="0" max="90" value="${set.min}" oninput="set.min=+this.value;$('#minK').value=this.value;keepSet()"><meter id="lvl" max="1" value="0"></meter>
<div class="echo-row"><label for="echoLock">Echosperre in Millisekunden</label><button type="button" class="info-btn" onclick="echoInfo()" aria-label="Info zur Echosperre">i</button></div><input id="echoLock" inputmode="numeric" type="number" min="0" value="${set.lock}" oninput="set.lock=Math.max(0,num(this.value));keepSet()"><div id="out"></div><details><summary>Notizen zum Timer</summary><textarea rows="5" placeholder="Keller: Schwelle 90, Filter 45&#10;Aussenschiessplatz: ...&#10;Trockentraining: ..." oninput="db.timerNotes=this.value;save()">${esc(db.timerNotes)}</textarea></details>`}
function echoInfo(){if($('#echoInfoModal'))return;app.insertAdjacentHTML('beforeend',`<div class="modal-backdrop" id="echoInfoModal" role="dialog" aria-modal="true" aria-labelledby="echoInfoTitle" onclick="if(event.target===this)this.remove()"><div class="info-modal"><button class="modal-close" onclick="$('#echoInfoModal').remove()" aria-label="Schliessen">×</button><h3 id="echoInfoTitle">Was bedeutet Echosperre?</h3><p>Die Echosperre ist die Mindestzeit zwischen zwei erkannten Schüssen. Sie hilft, Nachhall oder mehrfach erkannte Impulse desselben Schusses auszublenden.</p><p><b>Höherer Wert:</b> Weniger Fehlauslösungen durch Echo. Sehr schnelle Folgeschüsse können aber übersehen werden.</p><p><b>Tieferer Wert:</b> Schnelle Folgeschüsse werden besser erkannt. Dafür können Echos eher als zusätzliche Treffer zählen.</p><button class="p" onclick="$('#echoInfoModal').remove()">Verstanden</button></div></div>`)}

function stop(){ticks.forEach(clearTimeout);ticks=[];nodes.forEach(n=>{try{n.stop?.()}catch(e){}n.disconnect()});nodes=[];stream?.getTracks().forEach(t=>t.stop());stream=null;ac?.close();ac=null}
function beep(at,f){const o=ac.createOscillator();o.type='square';o.frequency.value=f;o.connect(ac.destination);o.start(at);o.stop(at+.3);nodes.push(o)}

async function go(){stop();shots=[];power=[];$('#out').innerHTML='';$('#clock').textContent='0.00';
try{ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();
stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
catch(e){stop();$('#msg').textContent='Kein Mikrofonzugriff. Bitte in den Browser-Einstellungen erlauben.';return}
navigator.wakeLock?.request('screen').catch(()=>{});
let t0=Infinity,ref=null,feed=null,on=false;const results=[];
const src=ac.createMediaStreamSource(stream),p=ac.createScriptProcessor(1024,1,1);
p.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0),sr=ac.sampleRate,begin=e.playbackTime-d.length/sr;let peak=0;
for(let i=0;i<d.length;i++){const a=Math.abs(d[i]),t=begin+i/sr;if(a>peak)peak=a;
if(!on||t<t0)continue;
// Startton im Mikrofon als Nullpunkt: gleicht die Verzögerung des Handys aus
if(ref===null&&t<t0+.3){if(a>.08)ref=t;continue}
const z=t-(ref??t0);
if(z>.32)(feed??=detector(sr,hit,skipped))(d[i],t,z)}
const m=$('#lvl');if(m)m.value=peak};
src.connect(p);p.connect(ac.destination);nodes.push(src,p);
const reps=Math.max(1,Math.min(50,Math.round(set.reps)||1));
const later=(f,sec)=>ticks.push(setTimeout(f,sec*1000));
function round(k){const delay=set.mode==='off'?0:set.mode==='random'?Math.random()*set.delay:set.delay,label=reps>1?`Durchlauf ${k} von ${reps}: `:'';
shots=[];power=[];ref=null;feed=null;on=true;$('#out').innerHTML='';$('#clock').textContent='0.00';
t0=ac.currentTime+delay+0.1;beep(t0,1800);if(set.par)beep(t0+set.par,900);
$('#msg').textContent=label+(delay?'Achtung ...':'Los!');later(()=>$('#msg').textContent=label+'Los!',delay+.1);
if(reps>1)later(()=>{on=false;results.push(shots.length?`${k}: ${shots.length} Schuss, erster ${shots[0].toFixed(2)} s, gesamt ${shots.at(-1).toFixed(2)} s`:`${k}: kein Schuss`);
$('#reps').innerHTML=results.map(x=>`<p>${x}</p>`).join('');
if(k<reps){$('#msg').textContent=`Pause vor Durchlauf ${k+1}`;later(()=>round(k+1),set.pause)}else $('#msg').textContent='Fertig'},delay+.1+(set.par?set.par+1:5))}
$('#reps').innerHTML='';round(1)}

function skipped(){} // Ignorierte Geräusche werden nicht angezeigt
function hit(z,k){if(set.n&&shots.length>=set.n)return;shots.push(z);power.push(k);$('#clock').textContent=z.toFixed(2);
$('#out').innerHTML='<table><tr><th>Schuss</th><th>Zeit</th><th>Split</th><th>Stärke</th></tr>'+shots.map((s,i)=>`<tr><td>${i+1}</td><td>${s.toFixed(2)}</td><td>${i?(s-shots[i-1]).toFixed(2):'–'}</td><td>${power[i]}</td></tr>`).join('')+
`</table><p><b>Gesamtzeit: ${z.toFixed(2)} s</b>${set.par?(z<=set.par?' (im Zeitlimit)':' (über dem Zeitlimit)'):''}</p>`+(stage!==null?'<button class="p" onclick="take()">Zeit in den Test übernehmen</button>':'')}
function take(){const r=run.res[stage];r.shots=shots.slice();r.zeit=shots.at(-1).toFixed(2);save();sheet()}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

// ---------- Erweiterungen ----------
db.lastBackup??=Date.now();db.profiles??=[{name:'Keller',thr:.9,min:35,lock:120},{name:'Aussenschiessplatz',thr:.85,min:30,lock:120},{name:'Trockentraining',thr:.2,min:0,lock:120}];save();

// Sicherungs-Erinnerung
function home(){home0();if((db.log.length||db.tests.length>1)&&Date.now()-db.lastBackup>30*864e5)app.insertAdjacentHTML('beforeend','<div class="box">Deine letzte Datensicherung ist über 30 Tage her.<button class="p" onclick="backup().then(home)">Jetzt sichern</button><button onclick="db.lastBackup=Date.now()-23*864e5;save();home()">In 7 Tagen erinnern</button></div>')}

// Tests teilen und importieren
async function shareTest(id){const t=find(id),files={};for(const f of t.files||[]){const b=await idb('readonly',o=>o.get(f.key)).catch(()=>null);if(b)files[f.key]=await asUrl(b)}
const name=t.name.replace(/[^\wäöüÄÖÜ-]+/g,'_')+'.hittrack.txt',file=new File([JSON.stringify({hittrackTest:1,test:t,files})],name,{type:'text/plain'});
if(navigator.canShare?.({files:[file]}))try{return await navigator.share({files:[file],title:t.name})}catch(e){if(e.name==='AbortError')return}
const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click()}
async function importTest(el){try{const d=JSON.parse(await el.files[0].text()),t=d.test;if(!d.hittrackTest||!Array.isArray(t.stages))throw 0;
const str=v=>String(v??''),arr=v=>Array.isArray(v)?v.map(str):[],files=[];
for(const f of t.files||[]){const u=str(d.files?.[f.key]);if(!u.startsWith('data:'))continue;const key=Date.now()+'-'+Math.random().toString(36).slice(2,7),blob=await(await fetch(u)).blob();await idb('readwrite',o=>o.put(blob,key));files.push({key,name:str(f.name)})}
const cat=['drill','ipsc','se'].includes(t.cat)?t.cat:'test';
db.tests.push({id:Date.now(),name:str(t.name)||'Import',cat,fav:false,color:/^#[0-9a-f]{6}$/i.test(t.color)?t.color:'#2a3c35',notes:str(t.notes),files,
stages:t.stages.map(x=>({...stageNew(),d:num(x.d),n:num(x.n),t:num(x.t),max:num(x.max),noTime:!!x.noTime,noPts:!!x.noPts,start:arr(x.start),more:arr(x.more),zone:arr(x.zone),tcol:arr(x.tcol),info:str(x.info),moreOwn:str(x.moreOwn),zoneOwn:str(x.zoneOwn),tcolOwn:str(x.tcolOwn)}))});save();list(0,cat)}catch(e){alert('Keine gültige Test-Datei')}}
function list(fav,cat='test',keep=false){list0(fav,cat,keep);const b=app.lastElementChild;if(!fav&&b?.matches('button.p'))b.insertAdjacentHTML('beforebegin','<label>Test importieren<input type="file" accept=".txt,.json" onchange="importTest(this)"></label>')}
function detail(id){detail0(id);app.insertAdjacentHTML('beforeend',`<button onclick="shareTest(${id})">Test teilen</button>`)}

// Timer: Profile und Wiederholmodus
function useProfile(i){const p=db.profiles[i];if(!p)return;Object.assign(set,{thr:p.thr,min:p.min,lock:p.lock,profile:i});keepSet();timer(stage??undefined)}
function saveProfile(){const p=db.profiles[set.profile];if(!p)return alert('Bitte zuerst ein Profil wählen');Object.assign(p,{thr:set.thr,min:set.min,lock:set.lock});save();alert('Gespeichert in '+p.name)}
function timer(i){timer0(i);$('.timer-actions').insertAdjacentHTML('afterend',`<div id="reps"></div><label>Timer-Profil<select onchange="useProfile(this.value)"><option value="">Profil wählen</option>${db.profiles.map((p,k)=>`<option value="${k}" ${k==set.profile?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><button onclick="saveProfile()">Aktuelle Werte im Profil speichern</button><div class="row"><label>Wiederholungen<input inputmode="numeric" value="${set.reps}" oninput="set.reps=num(this.value);keepSet()"></label><label>Pause (s)<input inputmode="decimal" value="${set.pause}" oninput="set.pause=Math.max(1,num(this.value));keepSet()"></label></div>`)}

// Persönliche Bestmarke
function party(){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:90;overflow:hidden;display:flex;align-items:center;justify-content:center';
d.innerHTML='<style>@keyframes fall{to{transform:translateY(115vh) rotate(540deg)}}</style>'+Array.from({length:40},()=>`<span style="position:absolute;top:-8vh;left:${Math.random()*95}%;font-size:26px;animation:fall ${2+Math.random()*2}s ${Math.random()}s linear forwards">${['🎉','🎯','⭐','🏆'][Math.random()*4|0]}</span>`).join('')+'<div class="box" style="font-size:26px;text-align:center;position:relative">🏆<br><b>Neue Bestmarke!</b></div>';
d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),4500)}
function finish(){finish0();const e=db.log[0],m=autoMetric(e.name),old=db.log.slice(1).filter(x=>x.name===e.name).map(x=>bestOf(x,m)).filter(Number.isFinite);if(old.length&&bestOf(e,m)>Math.max(...old))party()}

// Fortschrittsdiagramm
function chart(){const m=histSort==='new'?autoMetric(histFilter):histSort,series={};
db.log.filter(e=>e.name===histFilter).reverse().forEach(e=>units(e).forEach(u=>{const v=total(e,u)[m];if(v)(series[u.name||'Ich']??=[]).push({date:e.date,v})}));
const all=Object.values(series).flat();if(all.length<2)return '<p>Für das Diagramm braucht es mindestens zwei Ergebnisse mit Wert.</p>';
const lo=Math.min(...all.map(x=>x.v)),hi=Math.max(...all.map(x=>x.v)),times=[...new Set(all.map(x=>x.date))].sort((a,b)=>a-b),X=d=>times.length<2?170:45+times.indexOf(d)*270/(times.length-1),Y=v=>hi===lo?80:140-(v-lo)/(hi-lo)*120,colors=['var(--sig)','#4cc9f0','#80ed99','#f72585','#ffd60a'];
const day=d=>new Date(d).toLocaleDateString('de-CH');
return `<div class="box"><b>${{time:'Zeit in s (tiefer ist besser)',pts:'Punkte',hf:'Hitfaktor'}[m]}</b><svg viewBox="0 0 330 175" style="width:100%" fill="currentColor" font-size="11"><text x="0" y="24">${+hi.toFixed(2)}</text><text x="0" y="144">${+lo.toFixed(2)}</text><text x="45" y="170">${day(times[0])}</text><text x="315" y="170" text-anchor="end">${day(times.at(-1))}</text>${Object.values(series).map((l,k)=>`<polyline fill="none" style="stroke:${colors[k%5]}" stroke-width="2.5" points="${l.map(x=>X(x.date)+','+Y(x.v)).join(' ')}"/>${l.map(x=>`<circle cx="${X(x.date)}" cy="${Y(x.v)}" r="4" style="fill:${colors[k%5]}"/>`).join('')}`).join('')}</svg><small>${Object.keys(series).map((n,k)=>`<span style="color:${colors[k%5]}">● </span>${esc(n)}`).join(' &nbsp; ')}</small></div>`}
function history_(){history_0();if($('#chart'))return;const html=`<div id="chart">${histFilter?chart():'<p><small>Wähle unter «Test filtern» einen Test, um dein Fortschrittsdiagramm zu sehen.</small></p>'}</div>`,first=app.querySelector('.box');first?first.insertAdjacentHTML('beforebegin',html):app.insertAdjacentHTML('beforeend',html)}

// Eigenes Farbthema
function editHome(){editHome0();const c=db.own||[theme()[1],theme()[2],theme()[5]];app.querySelector('.grid').insertAdjacentHTML('afterend',`<details ${db.theme==='own'?'open':''}><summary>Eigene Farben</summary>${['Hintergrund','Buttons und Felder','Akzent'].map((l,i)=>`<label>${l}<input type="color" value="${c[i]}" oninput="ownColor(${i},this.value)"></label>`).join('')}</details>`)}
home();
