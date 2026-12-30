import {chromium} from 'playwright-core';
import fs from 'fs';
import {fileURLToPath} from 'url';
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const stub=fs.readFileSync(here('./stub-supabase.js'),'utf8');
const html=fs.readFileSync(here('../index.html'),'utf8');
const runs=[],samples=[];
for(let i=0;i<1205;i++){
  const d=new Date(Date.UTC(2026,11,29,6,0)-i*86400000*0.7);
  const n=i===0?4500:(i===1?0:300);
  runs.push({id:'r'+i,title:i===0?'Mödling - SOS-Kinderdorf Hinterbrühl lang lang lang':i===2?'<img src=x onerror=window.__xss=1>XSS':'Lauf '+i,start_time:d.toISOString(),distance_m:10000+i,duration_s:3500,avg_hr:140,max_hr:160,elevation_gain:100,avg_speed:2.9,n_samples:n,has_detail:n>0});
}
for(const id of['r0','r3']){const n=id==='r0'?4500:300;for(let t=0;t<n;t++)samples.push({run_id:id,t,hr:130+20*Math.sin(t/300),lat:48.07+t*2e-6,lon:16.29+Math.sin(t/500)*1e-3,alt:230+40*Math.sin(t/700),speed:(id==='r0'&&t>2000&&t<2300)?0.1:2.9+0.3*Math.sin(t/200)})}
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:stub}));
await p.route('https://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));
await p.route('https://app.test/vendor/**',r=>r.fulfill({contentType:'text/javascript',body:stub}));
await p.route('https://app.test/pip/**',r=>r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(here('..'+new URL(r.request().url()).pathname))}));
await p.route('https://app.test/sw.js',r=>r.fulfill({contentType:'text/javascript',body:'// leer'}));
await p.addInitScript(`window.__DB=${JSON.stringify({runs,run_samples:samples,run_feedback:[{run_id:'r0',rpe:3,legs:'leicht müde',note:null,fazit:null}]})};`);
const res={};
await p.goto('https://app.test/');
await p.waitForSelector('#login:not(.hidden)'); res.loginShown=true;res.lastrun=null;
await p.fill('#em','test@example.invalid');await p.fill('#pw','falsch');await p.click('#go');
await p.waitForFunction(()=>document.getElementById('lerr').textContent.length>0);
res.wrongPwMsg=await p.textContent('#lerr'); res.stillLogin=await p.isVisible('#login');
await p.screenshot({path:'/tmp/1_wrongpw.png'});
await p.fill('#pw','richtig');await p.click('#go');
await p.waitForSelector('#app:not(.hidden)');await p.addStyleTag({content:'html #app[data-t] [data-tab]{display:block!important}'});await p.waitForSelector('.run');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/home.png',fullPage:true});
res.bigImgs=await p.evaluate(()=>[...document.querySelectorAll('#app img')].filter(v=>v.getBoundingClientRect().width>100).map(v=>v.src));if(res.bigImgs.length)errs.push('Zu großes Bild: '+res.bigImgs.join('|'));res.bigSvgs=await p.evaluate(()=>[...document.querySelectorAll('#app svg')].filter(v=>!v.closest('#horizon,#weg,#yrb,#hardbar,#zones,#weeks,#cal,#c_alt,#c_map,#goalchart,.stamp,.brand,defs')&&v.getBoundingClientRect().width>100).map(v=>v.outerHTML.slice(0,80)));if(res.bigSvgs.length)errs.push('Zu große SVG: '+res.bigSvgs.join('|'));res.lastrun=await p.textContent('#lastrun');res.kpis=await p.$$eval('#kpis .kpi b',e=>e.map(x=>x.textContent));
res.runCount=res.kpis[2]; res.weekBars=await p.$$eval('#weeks rect',e=>e.length);
res.firstRows=await p.$$eval('.run .t',e=>e.slice(0,3).map(x=>x.textContent));
res.months=await p.$$eval('#mon option',e=>e.length);
res.runsCalls=await p.evaluate(()=>window.__calls.filter(c=>c.table==='runs').map(c=>c.returned));
await p.waitForSelector('#zones rect');await p.fill('#z1','140');await p.dispatchEvent('#z1','change');await p.waitForTimeout(200);res.rpc=await p.evaluate(()=>window.__rpc);res.zsum=await p.textContent('#zsum');res.bad=await p.evaluate(()=>{const z=document.getElementById('z2');z.value='100';z.dispatchEvent(new Event('change'));return document.getElementById('zsum').textContent});res.goal=await p.evaluate(()=>({sum:document.getElementById('goalsum').innerText,note:document.getElementById('goalnote').textContent.slice(0,400),circles:document.querySelectorAll('#goalchart circle').length}));await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.fill('#gdate','2027-03-28');await p.dispatchEvent('#gdate','change');res.days=await p.textContent('#goalsum');await p.evaluate(()=>document.getElementById('goalchart').scrollIntoView());await p.screenshot({path:'/tmp/5_goal.png'});res.listOverflow=await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);
await p.click('.run[data-id="r0"]');
await p.waitForFunction(()=>!document.getElementById('c_map').textContent.includes('lädt')&&document.getElementById('dnote').textContent.length>0,{timeout:15000});
res.samplesCalls=await p.evaluate(()=>window.__calls.filter(c=>c.table==='run_samples').map(c=>c.returned));
res.note=await p.textContent('#dnote');
res.paths=await p.$$eval('#c_alt path,#c_map path',e=>e.length);
await p.screenshot({path:'/tmp/3_detail.png',fullPage:true});res.detailOverflow=await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth,Math.max(...[...document.querySelectorAll('#detail *')].map(e=>e.getBoundingClientRect().right))]);
res.kpiLabels=await p.$$eval('#dk .kpi',e=>e.map(x=>x.innerText.replace(/\n/g,' | ')));res.dnote=await p.textContent('#dnote');{const bb=await p.$eval('#c_alt svg',e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.width,r.height]});await p.mouse.move(bb[0]+bb[2]*0.5,bb[1]+bb[3]/2);await p.mouse.down();await p.mouse.move(bb[0]+bb[2]*0.52,bb[1]+bb[3]/2);res.tip=await p.$eval('#c_alt .tip',e=>[e.textContent,getComputedStyle(e).display]);await p.mouse.up();}
res.same=await p.evaluate(()=>({hidden:document.getElementById('same').classList.contains('hidden'),rows:document.querySelectorAll('#samelist .run').length,txt:document.getElementById('samelist').innerText.slice(0,260)}));await p.screenshot({path:'/tmp/4_same.png'});await p.click('#back');await p.click('.run[data-id="r3"]');await p.waitForFunction(()=>document.getElementById('dnote').textContent.includes('Messpunkte, dargestellt'));res.fallbackNote=await p.textContent('#dnote');res.sampleCallsR3=await p.evaluate(()=>window.__calls.filter(c=>c.table==='run_samples').length);await p.click('#back');
await p.click('.run[data-id="r1"]'); await p.waitForTimeout(300);
res.noSamples=await p.textContent('#c_alt');
await p.click('#back');
res.xssFired=await p.evaluate(()=>window.__xss===1);
res.xssTitleShown=(await p.$$eval('.run .t',e=>e.map(x=>x.textContent))).some(t=>t.includes('<img'));
// Abmelden
await p.fill('#q','lauf 50');await p.waitForTimeout(100);res.searchRows=await p.$$eval('.run',e=>e.length);await p.fill('#q','');await p.selectOption('#mon','');await p.selectOption('#dist','12-16');res.distRows=await p.$$eval('.run',e=>e.length);res.moreNote=await p.$$eval('#list .m',e=>e.map(x=>x.textContent).filter(x=>x.includes('weitere')));
await p.click('#out'); await p.waitForSelector('#login:not(.hidden)'); res.logout=true;
await p.fill('#em','');await p.click('#forgot');res.forgotEmpty=await p.textContent('#lerr');
await p.fill('#em','test@example.invalid');await p.click('#forgot');res.forgot=await p.textContent('#lerr');res.resetArgs=await p.evaluate(()=>window.__reset);
await p.evaluate(()=>window.__cb('PASSWORD_RECOVERY'));res.recoverShown=await p.isVisible('#recover');
await p.fill('#np','kurz');await p.click('#npb');res.shortMsg=await p.textContent('#rerr');
await p.fill('#np','langespasswort');await p.click('#npb');await p.waitForTimeout(300);res.upd=await p.evaluate(()=>window.__upd);
res.errors=errs.filter(e=>!/fetching the script/.test(e));
const checks=[
 ['Login-Fehlermeldung',res.wrongPwMsg==='Anmeldung fehlgeschlagen.'&&res.stillLogin],
 ['>1000 Läufe vollständig geladen',res.runCount==='1205'&&res.runsCalls.join()==='1000,205'],
 ['Wochenbalken (16)',res.weekBars===16],
 ['Einzellauf aus Zusammenfassung (0 Rohdaten-Abfragen)',res.samplesCalls.length===0],
 ['Rückfall auf Rohdaten >1000 Punkte, falls keine Zusammenfassung',res.sampleCallsR3>=1],
 ['kein Überlaufen am Handy',res.listOverflow[0]<=res.listOverflow[1]&&res.detailOverflow[0]<=res.detailOverflow[1]],
 ['Schadcode im Titel wird nicht ausgeführt',res.xssFired===false&&res.xssTitleShown===true],
 ['Zonen ändern ruft Datenbank mit neuen Grenzen',JSON.stringify(res.rpc).includes('"easy_max":140')],
 ['Passwort-Zurücksetzen',res.recoverShown===true&&res.upd&&res.upd.password==='langespasswort'],
 ['Antippen im Diagramm zeigt Wert',res.tip&&res.tip[1]==='block'],
 ['Gleiche Strecke benennen',res.named&&res.named.p_name==='Hauptstrecke'],
 ['Ziel-Karte zeigt 23:07',String(res.goal.sum).includes('23:07')],
];
let bad=0;for(const [n,okk] of checks){console.log((okk?'OK   ':'FEHLT ')+n);if(!okk)bad++}
if(bad){console.log(JSON.stringify(res,null,1));process.exitCode=1}
await b.close();
