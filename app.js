const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>parseFloat(String(v).replace(',','.'))||0;
let db={tests:[{id:1,name:'Standard Test 1',fav:false,stages:[{d:7,n:2,t:3,max:20,info:'Beispiel, bitte anpassen'},{d:15,n:4,t:8,max:40,info:''}]}],log:[]};
try{db=JSON.parse(localStorage.tt)||db}catch(e){}
const save=()=>{try{localStorage.tt=JSON.stringify(db)}catch(e){alert('Speichern fehlgeschlagen')}};
const find=id=>db.tests.find(t=>t.id==id);
let run=null; // laufender Schiesstest

function show(title,html){stop();app.innerHTML=(title?`<button onclick="home()">‹ Start</button><h2>${title}</h2>`:'')+html;scrollTo(0,0)}
function home(){show('',`<h1><img src="icon-192.png" alt="">TrefferTakt</h1>
<button class="big" onclick="list()">Alle Schießtests</button><button class="big" onclick="list(1)">Meine Schießtests</button>
<button class="big" onclick="history_()">Verlauf</button><button class="big" onclick="timer()">Timer</button>`)}

function list(fav){const l=db.tests.filter(t=>!fav||t.fav);
show(fav?'Meine Schießtests':'Alle Schießtests',l.map(t=>`<button class="big" onclick="detail(${t.id})">${t.fav?'★ ':''}${esc(t.name)}</button>`).join('')
+(l.length?'':'<p>Noch leer. Öffne einen Test und markiere ihn mit dem Stern.</p>')
+(fav?'':'<button class="p" onclick="edit()">Neuen Schießtest erstellen</button>'))}

function detail(id){const t=find(id);show(esc(t.name),t.stages.map((s,i)=>`<div class="box"><b>Durchgang ${i+1}</b><br>${s.d} m, ${s.n} Schuss, ${s.t} s, max. ${s.max} Punkte<br><small>${esc(s.info)}</small></div>`).join('')+
`<button class="p" onclick="start(${id})">Test schießen</button>
<button onclick="find(${id}).fav=!find(${id}).fav;save();detail(${id})">${t.fav?'★ Aus Meine Schießtests entfernen':'☆ Zu Meine Schießtests'}</button>
<button onclick="edit(${id})">Bearbeiten</button><button onclick="del(${id})">Löschen</button>`)}
function del(id){if(confirm('Diesen Test löschen?')){db.tests=db.tests.filter(t=>t.id!=id);save();list()}}

let draft;
function edit(id){draft=id?structuredClone(find(id)):{id:Date.now(),name:'',fav:false,stages:[{d:'',n:'',t:'',max:'',info:''}]};form()}
function form(){show('Schießtest bearbeiten',`<label>Name<input value="${esc(draft.name)}" oninput="draft.name=this.value"></label>`+
draft.stages.map((s,i)=>`<div class="box"><b>Durchgang ${i+1}</b>`+[['d','Distanz (m)'],['n','Anzahl Schuss'],['t','Zeit (s)'],['max','Maximale Punkte'],['info','Ablauf / Anschlag']].map(([k,l])=>`<label>${l}<input ${k=='info'?'':'inputmode="decimal"'} value="${esc(s[k])}" oninput="draft.stages[${i}].${k}=this.value"></label>`).join('')+
`<button onclick="draft.stages.splice(${i},1);form()">Durchgang entfernen</button></div>`).join('')+
`<button onclick="draft.stages.push({d:'',n:'',t:'',max:'',info:''});form()">Durchgang hinzufügen</button><button class="p" onclick="keep()">Test speichern</button>`)}
function keep(){if(!draft.name.trim())return alert('Bitte einen Namen eingeben');
draft.stages.forEach(s=>['d','n','t','max'].forEach(k=>s[k]=num(s[k])));
const i=db.tests.findIndex(t=>t.id==draft.id);i<0?db.tests.push(draft):db.tests[i]=draft;save();detail(draft.id)}

function start(id){const t=find(id);run={id,name:t.name,res:t.stages.map(s=>({...s,p:'',zeit:'',shots:[]}))};sheet()}
function sheet(){show(esc(run.name),run.res.map((r,i)=>`<div class="box"><b>${r.d} m, ${r.n} Schuss in ${r.t} s</b><br><small>${esc(r.info)}</small>
<div class="row"><label>Punkte (max. ${r.max})<input inputmode="decimal" value="${esc(r.p)}" oninput="run.res[${i}].p=this.value"></label>
<label>Zeit (s)<input inputmode="decimal" value="${esc(r.zeit)}" oninput="run.res[${i}].zeit=this.value"></label></div>
<button onclick="timer(${i})">Mit Timer schießen</button></div>`).join('')+'<button class="p" onclick="finish()">Ergebnis speichern</button>')}
function finish(){db.log.unshift({date:Date.now(),name:run.name,res:run.res});save();run=null;history_()}

function history_(){show('Verlauf',db.log.map((e,i)=>{const sum=k=>e.res.reduce((a,r)=>a+num(r[k]),0);
return `<div class="box"><b>${esc(e.name)}</b><br><small>${new Date(e.date).toLocaleString('de-CH')}</small><br>${sum('p')} von ${sum('max')} Punkten
<details><summary>Details</summary>${e.res.map(r=>`<p>${r.d} m: ${esc(r.p)||'–'} P, ${esc(r.zeit)||'–'} s (Vorgabe ${r.t} s)${r.shots.length?'<br><small>Schüsse: '+r.shots.map(x=>x.toFixed(2)).join(', ')+'</small>':''}</p>`).join('')}
<button onclick="if(confirm('Eintrag löschen?')){db.log.splice(${i},1);save();history_()}">Eintrag löschen</button></details></div>`}).join('')||'<p>Noch keine Ergebnisse. Schieße einen Test und speichere ihn.</p>')
app.insertAdjacentHTML('beforeend','<button onclick="backup()">Datensicherung herunterladen</button><label>Sicherung einlesen<input type="file" accept=".json" onchange="restore(this)"></label>')}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='treffertakt-sicherung.json';a.click()}
async function restore(el){try{const d=JSON.parse(await el.files[0].text());if(!d.tests||!d.log)throw 0;if(confirm('Aktuelle Daten ersetzen?')){db=d;save();history_()}}catch(e){alert('Keine gültige Sicherungsdatei')}}

// ---------- Timer ----------
let ac,stream,nodes=[],ticks=[],shots=[],stage=null,set={mode:'3',thr:0.5,lock:120,n:0,par:0};
function timer(i){show('Timer','');stage=i??null;shots=[];
if(stage!==null){const r=run.res[stage];set.n=r.n;set.par=r.t}
app.innerHTML=`<button onclick="${stage===null?'home()':'sheet()'}">‹ Zurück</button><div id="clock">0.00</div><div id="msg" style="text-align:center">Bereit</div>
<button class="p big" onclick="go()">Start</button><button onclick="stop();$('#msg').textContent='Gestoppt'">Stopp</button>
<label>Startsignal<select onchange="set.mode=this.value">${[['0','Sofort'],['3','Nach 3 Sekunden'],['r','Zufällig nach 2 bis 4 Sekunden']].map(([v,l])=>`<option value="${v}" ${set.mode==v?'selected':''}>${l}</option>`).join('')}</select></label>
<div class="row"><label>Schusszahl (0 = offen)<input inputmode="numeric" value="${set.n}" oninput="set.n=num(this.value)"></label><label>Zeitlimit s (0 = ohne)<input inputmode="decimal" value="${set.par}" oninput="set.par=num(this.value)"></label></div>
<label>Auslöseschwelle (höher = unempfindlicher)<input type="range" min="0.05" max="0.95" step="0.05" value="${set.thr}" oninput="set.thr=+this.value"></label><meter id="lvl" max="1" value="0"></meter>
<label>Echosperre in Millisekunden<input inputmode="numeric" value="${set.lock}" oninput="set.lock=num(this.value)"></label><div id="out"></div>`}

function stop(){ticks.forEach(clearTimeout);ticks=[];nodes.forEach(n=>{try{n.stop?.()}catch(e){}n.disconnect()});nodes=[];stream?.getTracks().forEach(t=>t.stop());stream=null;ac?.close();ac=null}
function beep(at,f){const o=ac.createOscillator();o.type='square';o.frequency.value=f;o.connect(ac.destination);o.start(at);o.stop(at+.3);nodes.push(o)}

async function go(){stop();shots=[];$('#out').innerHTML='';$('#clock').textContent='0.00';
try{ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();
stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
catch(e){stop();$('#msg').textContent='Kein Mikrofonzugriff. Bitte in den Browser-Einstellungen erlauben.';return}
navigator.wakeLock?.request('screen').catch(()=>{});
const delay=set.mode=='r'?2+Math.random()*2:+set.mode;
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
$('#msg').textContent=delay?'Achtung ...':'Los!';
ticks.push(setTimeout(()=>$('#msg').textContent='Los!',delay*1000+100))}

function hit(z){if(set.n&&shots.length>=set.n)return;shots.push(z);$('#clock').textContent=z.toFixed(2);
$('#out').innerHTML='<table><tr><th>Schuss</th><th>Zeit</th><th>Split</th></tr>'+shots.map((s,i)=>`<tr><td>${i+1}</td><td>${s.toFixed(2)}</td><td>${i?(s-shots[i-1]).toFixed(2):'–'}</td></tr>`).join('')+
`</table><p><b>Gesamtzeit: ${z.toFixed(2)} s</b>${set.par?(z<=set.par?' (im Zeitlimit)':' (über dem Zeitlimit)'):''}</p>`+(stage!==null?'<button class="p" onclick="take()">Zeit in den Test übernehmen</button>':'')}
function take(){const r=run.res[stage];r.shots=shots.slice();r.zeit=shots.at(-1).toFixed(2);sheet()}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
home();
