const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>parseFloat(String(v).replace(',','.'))||0;
const START=['Grundstellung','Grundstellung verdeckt','Bereitschaftsstellung','Einsatzstellung','Kontaktstellung','Schiessstellung'];
const MORE=['Barrikade','rechts','links','kniend','liegend','Supporthand','Einhändig'];
const ZONE=['A4','20x20','A6','X-Zone','Präz-Kreis'],COL=['Grün','Orange','Blau','Gelb'];
const stageNew=()=>({zone:[],zoneOwn:'',tcol:[],tcolOwn:'',d:'',n:'',t:'',noTime:false,max:'',noPts:false,start:[],info:'',more:[],moreOwn:''});
let db={tests:[{id:1,name:'Standard Test 1',fav:false,stages:[{...stageNew(),d:7,n:2,t:3,max:20}]}],log:[]};
try{db=JSON.parse(localStorage.tt)||db}catch(e){}
function upgrade(){db.menu??=[['Alle Schiesstests','#2a3c35'],['Meine Schiesstests','#2a3c35'],['SE Basilisk','#7a1f1f'],['Drills','#2a3c35'],['Verlauf','#2a3c35'],['Timer','#2a3c35']].map(([name,color])=>({name,color}));db.seBg??='#22303a'}
upgrade();
const save=()=>{db.run=run;try{localStorage.tt=JSON.stringify(db)}catch(e){alert('Speichern fehlgeschlagen')}};
const find=id=>db.tests.find(t=>t.id==id);
let run=db.run||null;
document.addEventListener?.('visibilitychange',()=>run&&save());
const ink=c=>{const n=parseInt(c.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140?'#111':'#fff'};
const paint=c=>`style="background:${c};color:${ink(c)}"`;

function show(title,html){stop();document.body.style.background='';app.innerHTML=(title?`<button onclick="home()">‹ Start</button><h2>${title}</h2>`:'')+html;scrollTo(0,0)}
const acts=['list()','list(1)',"list(0,'se')","list(0,'drill')",'history_()','timer()'];
function home(){show('',`<h1><img src="icon-192.png" alt="">HitTrack</h1>`+db.menu.map((m,i)=>i===2?'':`<button class="big" ${paint(m.color)} onclick="${acts[i]}">${esc(m.name)}</button>`).join('')+'<button onclick="editHome()">Startseite bearbeiten</button>')}
function editHome(){show('Startseite bearbeiten',db.menu.map((m,i)=>`<div class="row"><input value="${esc(m.name)}" oninput="db.menu[${i}].name=this.value;save()"><input type="color" value="${m.color}" oninput="db.menu[${i}].color=this.value;save()"></div>`).join('')+'<button class="p" onclick="home()">Fertig</button>')}

const back=c=>c==='se'?"list(0,'se')":c==='drill'?"list(0,'drill')":'list()';
function list(fav,cat='test'){const l=db.tests.filter(t=>fav?t.fav:(t.cat||'test')===cat);
const title=esc(db.menu[fav?1:cat==='se'?2:cat==='drill'?3:0].name);
show(title,(cat==='se'?'<button onclick="list()">‹ '+esc(db.menu[0].name)+'</button>':'')+'<div class="grid">'+(!fav&&cat==='test'?`<button class="big" ${paint(db.menu[2].color)} onclick="list(0,'se')">${esc(db.menu[2].name)}</button>`:'')+l.map(t=>`<button class="big" ${t.color?paint(t.color):''} onclick="detail(${t.id})">${t.fav?'★ ':''}${esc(t.name)}</button>`).join('')+'</div>'
+(l.length?'':'<p>Noch leer.</p>')+(fav?'':`<button class="p" onclick="edit(0,'${cat}')">Neuen ${cat==='drill'?'Drill':cat==='se'?'Button':'Schiesstest'} erstellen</button>`)
+(cat==='se'?`<label>Hintergrundfarbe<input type="color" value="${db.seBg}" oninput="db.seBg=this.value;save();document.body.style.background=this.value"></label>`:''));
if(cat==='se')document.body.style.background=db.seBg}

const facts=s=>`${s.d} m, ${s.n} Schuss, ${s.noTime||!num(s.t)?'ohne Zeitlimite':s.t+' s'}, ${s.noPts||!num(s.max)?'ohne Punkte':'max. '+s.max+' Punkte'}`;
const pos=s=>[...(s.start||[]),s.info].filter(Boolean).join(', ');
const extra=s=>[...(s.more||[]),s.moreOwn].filter(Boolean).join(', ');
const join=(a,o)=>[...(a||[]),o].filter(Boolean).join(', ');
const desc=s=>(join(s.zone,s.zoneOwn)?`<br>Zielzone: ${esc(join(s.zone,s.zoneOwn))}`:'')+(join(s.tcol,s.tcolOwn)?`<br>Zielfarbe: ${esc(join(s.tcol,s.tcolOwn))}`:'')+(pos(s)?`<br>Startposition: ${esc(pos(s))}`:'')+(extra(s)?`<br>Details: ${esc(extra(s))}`:'');

function detail(id){const t=find(id),c=t.cat||'test';show(esc(t.name),`<button onclick="${back(c)}">‹ Zur Liste</button>`+t.stages.map((s,i)=>`<div class="box"><b>Durchgang ${i+1}</b><br>${facts(s)}${desc(s)}</div>`).join('')+
`<button class="p" onclick="start(${id})">Schiessen</button>
<button onclick="find(${id}).fav=!find(${id}).fav;save();detail(${id})">${t.fav?'★ Aus Favoriten entfernen':'☆ Zu Favoriten'}</button>
<button onclick="move(${id})">In der Liste nach oben</button><button onclick="edit(${id})">Bearbeiten</button><button onclick="del(${id})">Löschen</button>`)}
function move(id){const t=find(id),c=t.cat||'test',i=db.tests.indexOf(t);for(let j=i-1;j>=0;j--)if((db.tests[j].cat||'test')===c){db.tests[i]=db.tests[j];db.tests[j]=t;break}save();list(0,c)}
function del(id){if(confirm('Wirklich löschen?')){const c=find(id).cat||'test';db.tests=db.tests.filter(t=>t.id!=id);save();list(0,c)}}

let draft;
function edit(id,cat){draft=id?structuredClone(find(id)):{id:Date.now(),name:'',cat,fav:false,color:'#2a3c35',stages:[stageNew()]};showForm()}
const boxes=(i,key,all)=>all.map(o=>`<label class="chk"><input type="checkbox" ${(draft.stages[i][key]||[]).includes(o)?'checked':''} onchange="tick(${i},'${key}','${o}',this.checked)">${o}</label>`).join('');
function tick(i,k,o,on){const s=draft.stages[i];s[k]=(s[k]||[]).filter(x=>x!==o);if(on)s[k].push(o);mark(i,k)}
const OWN={zone:'zoneOwn',tcol:'tcolOwn',start:'info',more:'moreOwn'};
const chosen=(i,k)=>join(draft.stages[i][k],draft.stages[i][OWN[k]]);
function mark(i,k){const e=$('#m'+k+i);if(e)e.textContent=chosen(i,k)?': '+chosen(i,k):''}
const fold=(i,k,title,all)=>`<details><summary>${title}<small id="m${k}${i}">${chosen(i,k)?': '+esc(chosen(i,k)):''}</small></summary>${boxes(i,k,all)}<label>Eigene Angabe<input value="${esc(draft.stages[i][OWN[k]])}" oninput="draft.stages[${i}].${OWN[k]}=this.value;mark(${i},'${k}')"></label></details>`;
const field=(i,k,label,mode='')=>`<label>${label}<input id="${k}${i}" ${mode} value="${esc(draft.stages[i][k])}" oninput="draft.stages[${i}].${k}=this.value"></label>`;
const off=(i,flag,k,label)=>`<label class="chk"><input type="checkbox" ${draft.stages[i][flag]?'checked':''} onchange="draft.stages[${i}].${flag}=this.checked;$('#${k}${i}').disabled=this.checked">${label}</label>`;
function showForm(to){const y=scrollY,again=!!$('#editing'),dec='inputmode="decimal"';show('Bearbeiten',`<label id="editing">Name<input value="${esc(draft.name)}" oninput="draft.name=this.value"></label><label>Farbe des Buttons<input type="color" value="${draft.color||'#2a3c35'}" oninput="draft.color=this.value"></label>`+
draft.stages.map((s,i)=>`<div class="box" id="s${i}"><b>Durchgang ${i+1}</b>`+'<div class="row top"><div>'+field(i,'d','Distanz (m)',dec)+field(i,'n','Anzahl Schuss',dec).replace('<label>','</div><div><label>')+'</div></div><div class="row top"><div>'+field(i,'t','Zeit (s)',dec+(s.noTime?' disabled':''))+off(i,'noTime','t','ohne Zeitlimite')+'</div><div>'+field(i,'max','Max. Punkte',dec+(s.noPts?' disabled':''))+off(i,'noPts','max','ohne Punkte')+'</div></div>'+fold(i,'zone','Zielzone',ZONE)+fold(i,'tcol','Zielfarbe',COL)
+fold(i,'start','Startposition',START)+fold(i,'more','Weitere Details',MORE)
+`<button onclick="copyStage(${i})">Durchgang duplizieren</button><button onclick="draft.stages.splice(${i},1);showForm()">Durchgang entfernen</button></div>`).join('')+
'<button onclick="draft.stages.push(stageNew());showForm(draft.stages.length-1)">Durchgang hinzufügen</button><button class="p" onclick="keep()">Speichern</button><button onclick="draft.person?sheet():list(0,draft.cat||\'test\')">Abbrechen</button>');
if(to!=null)$('#s'+to)?.scrollIntoView();else if(again)scrollTo(0,y)}
function copyStage(i){const c=structuredClone(draft.stages[i]);if(c.shots)Object.assign(c,{p:'',zeit:'',shots:[]});draft.stages.splice(i+1,0,c);showForm(i+1)}
function keep(){if(!draft.name.trim())return alert('Bitte einen Namen eingeben');
draft.stages.forEach(s=>['d','n','t','max'].forEach(k=>s[k]=num(s[k])));
if(draft.person){const p=run.people[run.cur];p.name=draft.name;p.res=draft.stages.map(x=>({p:'',zeit:'',shots:[],...x}));save();return sheet()}
const i=db.tests.findIndex(t=>t.id==draft.id);i<0?db.tests.push(draft):db.tests[i]=draft;save();detail(draft.id)}

const isSE=t=>t.cat==='se'||/basilisk/i.test(t.name);
const fresh=t=>t.stages.map(s=>({...s,p:'',zeit:'',shots:[]}));
function start(id){const t=find(id);
if(run&&run.id===id&&confirm('Angefangenen Durchlauf fortsetzen?'))return sheet();
if(isSE(t))return show(esc(t.name),'<p>Wie viele Personen schiessen?</p><div class="grid">'+[1,2,3,4].map(n=>`<button class="big" onclick="team(${id},${n})">${n}</button>`).join('')+'</div>');
run={id,name:t.name,res:fresh(t)};sheet()}
function team(id,n){const t=find(id);run={id,name:t.name,ppt:5,cur:0,people:Array.from({length:n},(_,i)=>({name:'Person '+(i+1),res:fresh(t),note:'',hits:''}))};run.res=run.people[0].res;save();sheet()}
function pick(i){run.cur=i;run.res=run.people[i].res;save();sheet()}
const stats=(p,ppt)=>{const time=p.res.reduce((a,r)=>a+num(r.zeit),0),hits=num(p.hits);return{time,hits,pts:hits*ppt}};
const hf=x=>x.time>0?(x.pts/x.time).toFixed(2):'–';
function table(people,ppt){const rows=people.map(p=>({name:p.name,...stats(p,ppt)}));
return '<table><tr><th>Name</th><th>Zeit s</th><th>Treffer</th><th>Punkte</th><th>Hitfaktor</th></tr>'+rows.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.time.toFixed(2)}</td><td>${x.hits}</td><td>${x.pts}</td><td>${hf(x)}</td></tr>`).join('')+'</table>'}
const blank=r=>({...r,p:'',zeit:'',shots:[]});
function copyPerson(){if(run.people.length>=4)return alert('Maximal 4 Personen');const res=structuredClone(run.people[run.cur].res).map(blank);run.people.push({name:'Person '+(run.people.length+1),res,note:'',hits:''});pick(run.people.length-1);$('#pname').select()}
function editPerson(){const p=run.people[run.cur];draft={person:true,name:p.name,stages:structuredClone(p.res)};showForm()}
function dropPerson(){if(run.people.length>1&&confirm('Diese Person entfernen?')){run.people.splice(run.cur,1);pick(0)}}
function sum(){const e=$('#sum');if(e)e.innerHTML=table(run.people,run.ppt);save()}
function sheet(){const P=run.people,p=P&&P[run.cur];if(P)run.res=p.res;
show(esc(run.name),(P?'<div class="grid">'+P.map((x,i)=>`<button class="${i===run.cur?'p':''}" onclick="pick(${i})">${esc(x.name)}</button>`).join('')+`</div><label>Name<input id="pname" value="${esc(p.name)}" oninput="run.people[run.cur].name=this.value;sum()"></label><button onclick="editPerson()">Durchgänge dieser Person bearbeiten</button><button onclick="copyPerson()">Person duplizieren (mit allen Durchgängen)</button>${P.length>1?'<button onclick="dropPerson()">Diese Person entfernen</button>':''}`:'')
+run.res.map((r,i)=>`<div class="box"><b>${facts(r)}</b>${desc(r)}<div class="row">${P||r.noPts?'':`<label>Punkte<input inputmode="decimal" value="${esc(r.p)}" oninput="run.res[${i}].p=this.value"></label>`}
<label>Zeit (s)<input inputmode="decimal" value="${esc(r.zeit)}" oninput="run.res[${i}].zeit=this.value;${P?'sum()':''}"></label></div>
${r.shots.length?'<small>Schüsse: '+r.shots.map(x=>x.toFixed(2)).join(', ')+'</small>':''}<button onclick="timer(${i})">Mit Timer schiessen</button></div>`).join('')
+(P?`<label>Notizen zu dieser Person<textarea rows="3" oninput="run.people[run.cur].note=this.value;save()">${esc(p.note)}</textarea></label>
<label>Anzahl Treffer<input inputmode="numeric" value="${esc(p.hits)}" oninput="run.people[run.cur].hits=this.value;sum()"></label>
<label>Punkte pro Treffer<input inputmode="decimal" value="${run.ppt}" oninput="run.ppt=num(this.value);sum()"></label><div id="sum">${table(P,run.ppt)}</div>`:'')
+'<button class="p" onclick="finish()">Ergebnis speichern</button>')}
function finish(){db.log.unshift({date:Date.now(),name:run.name,res:run.people?[]:run.res,people:run.people,ppt:run.ppt});run=null;save();history_()}

function history_(){show(esc(db.menu[4].name),db.log.map((e,i)=>{const r2=e.res.filter(r=>!r.noPts),sum=k=>r2.reduce((a,r)=>a+num(r[k]),0);
if(e.people)return `<div class="box"><b>${esc(e.name)}</b><br><small>${new Date(e.date).toLocaleString('de-CH')}</small>${table(e.people,e.ppt)}<details><summary>Details</summary>${e.people.map(p=>`<p><b>${esc(p.name)}</b><br>${p.res.map((r,j)=>`Durchgang ${j+1}: ${esc(r.zeit)||'–'} s${r.shots.length?' (Schüsse: '+r.shots.map(x=>x.toFixed(2)).join(', ')+')':''}`).join('<br>')}<br>${esc(p.note)}</p>`).join('')}<button onclick="if(confirm('Eintrag löschen?')){db.log.splice(${i},1);save();history_()}">Eintrag löschen</button></details></div>`;
return `<div class="box"><b>${esc(e.name)}</b><br><small>${new Date(e.date).toLocaleString('de-CH')}</small>${r2.length?`<br>${sum('p')} Punkte${sum('max')?' von '+sum('max'):''}`:''}
<details><summary>Details</summary>${e.res.map(r=>`<p>${facts(r)}${desc(r)}<br>Erzielt: ${r.noPts?'':(esc(r.p)||'–')+' P, '}${esc(r.zeit)||'–'} s${r.shots.length?'<br><small>Schüsse: '+r.shots.map(x=>x.toFixed(2)).join(', ')+'</small>':''}</p>`).join('')}
<button onclick="if(confirm('Eintrag löschen?')){db.log.splice(${i},1);save();history_()}">Eintrag löschen</button></details></div>`}).join('')||'<p>Noch keine Ergebnisse.</p>')
app.insertAdjacentHTML('beforeend','<button onclick="backup()">Datensicherung herunterladen</button><label>Sicherung einlesen<input type="file" accept=".json" onchange="restore(this)"></label>')}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='hittrack-sicherung.json';a.click()}
async function restore(el){try{const d=JSON.parse(await el.files[0].text());if(!d.tests||!d.log)throw 0;if(confirm('Aktuelle Daten ersetzen?')){db=d;upgrade();save();history_()}}catch(e){alert('Keine gültige Sicherungsdatei')}}

// ---------- Timer ----------
let ac,stream,nodes=[],ticks=[],shots=[],stage=null,set={mode:'fixed',delay:3,min:2,max:4,thr:0.5,lock:120,n:0,par:0};
function timer(i){show('Timer','');stage=i??null;shots=[];
if(stage!==null){const r=run.res[stage];set.n=r.n;set.par=r.noTime?0:r.t}
// Alte gespeicherte Timer-Einstellungen auf das neue Format abbilden.
if(set.mode==='r'){set.mode='random';set.min??=2;set.max??=4}
else if(set.mode!=='fixed'&&set.mode!=='random'){set.delay=Number(set.mode)||0;set.mode='fixed'}
app.innerHTML=`<button onclick="${stage===null?'home()':'sheet()'}">‹ Zurück</button><div id="clock">0.00</div><div id="msg" style="text-align:center">Bereit${stage!==null&&run.people?': '+esc(run.people[run.cur].name):''}</div>
<button class="p big" onclick="go()">Start</button><button onclick="stop();$('#msg').textContent='Gestoppt';$('#clock').textContent='0.00'">Stopp</button>
<label>Startverzug<select id="delayMode" onchange="set.mode=this.value;timerSettings()"><option value="fixed" ${set.mode==='fixed'?'selected':''}>Fixe Zeit</option><option value="random" ${set.mode==='random'?'selected':''}>Zufallszeit</option></select></label>
<div id="delaySettings"></div>
<div class="row"><label>Schusszahl (0 = offen)<input inputmode="numeric" value="${set.n}" oninput="set.n=num(this.value)"></label><label>Zeitlimit s (0 = ohne)<input inputmode="decimal" value="${set.par}" oninput="set.par=num(this.value)"></label></div>
<label>Auslöseschwelle (höher = unempfindlicher)<input type="range" min="0.05" max="0.95" step="0.05" value="${set.thr}" oninput="set.thr=+this.value"></label><meter id="lvl" max="1" value="0"></meter>
<label>Echosperre in Millisekunden<input inputmode="numeric" value="${set.lock}" oninput="set.lock=num(this.value)"></label><div id="out"></div>`;
timerSettings()}
function timerSettings(){const el=$('#delaySettings');if(!el)return;
el.innerHTML=set.mode==='fixed'?`<label>Startverzug in Sekunden<input type="number" min="0" max="60" step="0.1" value="${set.delay}" oninput="set.delay=Math.max(0,Math.min(60,num(this.value)))"></label>`:`<div class="row"><label>Minimum (Sek.)<input type="number" min="0" max="60" step="0.1" value="${set.min}" oninput="set.min=Math.max(0,Math.min(60,num(this.value)))"></label><label>Maximum (Sek.)<input type="number" min="0" max="60" step="0.1" value="${set.max}" oninput="set.max=Math.max(0,Math.min(60,num(this.value)))"></label></div>`}

function stop(){ticks.forEach(clearTimeout);ticks=[];nodes.forEach(n=>{try{n.stop?.()}catch(e){}n.disconnect()});nodes=[];stream?.getTracks().forEach(t=>t.stop());stream=null;ac?.close();ac=null}
function beep(at,f){const o=ac.createOscillator();o.type='square';o.frequency.value=f;o.connect(ac.destination);o.start(at);o.stop(at+.3);nodes.push(o)}

async function go(){stop();shots=[];$('#out').innerHTML='';$('#clock').textContent='0.00';
try{ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();
stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
catch(e){stop();$('#msg').textContent='Kein Mikrofonzugriff. Bitte in den Browser-Einstellungen erlauben.';return}
navigator.wakeLock?.request('screen').catch(()=>{});
let delay=set.mode==='random'?Math.min(set.min,set.max)+Math.random()*Math.abs(set.max-set.min):Math.max(0,set.delay);
if(!Number.isFinite(delay))delay=0;
const t0=ac.currentTime+delay+0.1;let ref=null,last=-9;
const src=ac.createMediaStreamSource(stream),p=ac.createScriptProcessor(1024,1,1);
p.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0),sr=ac.sampleRate,begin=e.playbackTime-d.length/sr;let peak=0;
for(let i=0;i<d.length;i++){const a=Math.abs(d[i]),t=begin+i/sr;if(a>peak)peak=a;
if(t<t0)continue;
// Startton im Mikrofon als Nullpunkt: gleicht die Verzögerung des Handys aus
if(ref===null&&t<t0+.3){if(a>.08)ref=t;continue}
const z=t-(ref??t0);
if(z>.32&&a>=set.thr&&t-last>set.lock/1000){last=t;hit(z)}}
const m=$('#lvl');if(m)m.value=peak};
src.connect(p);p.connect(ac.destination);nodes.push(src,p);
beep(t0,1800);if(set.par)beep(t0+set.par,900);
$('#msg').textContent=delay>0?'Start in ...':'Los!';
const countdown=()=>{const left=t0-ac.currentTime; if(left>0){$('#clock').textContent=Math.max(0,left-0.1).toFixed(1);$('#msg').textContent='Start in ...'}else{$('#clock').textContent='0.0';$('#msg').textContent='Los!';clearInterval(countId)}};
const countId=setInterval(countdown,30);ticks.push(countId);countdown()}

function hit(z){if(set.n&&shots.length>=set.n)return;shots.push(z);$('#clock').textContent=z.toFixed(2);
$('#out').innerHTML='<table><tr><th>Schuss</th><th>Zeit</th><th>Split</th></tr>'+shots.map((s,i)=>`<tr><td>${i+1}</td><td>${s.toFixed(2)}</td><td>${i?(s-shots[i-1]).toFixed(2):'–'}</td></tr>`).join('')+
`</table><p><b>Gesamtzeit: ${z.toFixed(2)} s</b>${set.par?(z<=set.par?' (im Zeitlimit)':' (über dem Zeitlimit)'):''}</p>`+(stage!==null?'<button class="p" onclick="take()">Zeit in den Test übernehmen</button>':'')}
function take(){const r=run.res[stage];r.shots=shots.slice();r.zeit=shots.at(-1).toFixed(2);save();sheet()}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
home();
