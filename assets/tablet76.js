/* AUTOSERVIS TOMI · isolated customer signing tablet TEST76.
   No admin access, single active document, token from one-time pairing. */
(()=>{'use strict';
const API='https://api.autoservistomi.sk/index.php?action=tablet_public76&op=';
const root=document.getElementById('tablet76-app');
let token=localStorage.getItem('tomi_tablet76_token')||'',pending=null,current=null,ink=false,points=0,strokes=0,paint=null,stopped=false,polling=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={intake:'Prijímací protokol',handover:'Odovzdávací protokol + zákazkový list',work_order:'Zákazkový list',quote:'Cenová ponuka',inspection:'Obhliadka vozidla'};
function layout(body,small=false){root.innerHTML=`<section class="kiosk ${small?'pair-layout':''}"><header class="kiosk-head"><strong>AUTOSERVIS <span style="color:#e8c43c">TOMI</span></strong><span>Podpisový terminál</span></header><div class="kiosk-body">${body}</div></section>`;}
async function call(op,method='GET',b){const h={'Accept':'application/json'};if(token)h.Authorization='Bearer '+token;if(b!==undefined)h['Content-Type']='application/json';
 const r=await fetch(API+op,{method,headers:h,body:b===undefined?undefined:JSON.stringify(b),cache:'no-store'});
 const d=await r.json().catch(()=>({error:'Server nevrátil platnú odpoveď'}));if(!r.ok)throw Error(d.error||'Spojenie zlyhalo');return d;}
function pairView(message=''){layout(`<h1>Spárovanie tabletu</h1><p>Jednorazový párovací kód vygeneruje pracovník servisu v administrácii. Po spárovaní zostane tablet pripravený na podpisovanie.</p>${message?`<p class="alert">${esc(message)}</p>`:''}<form id="pairForm"><label for="pairCode">Párovací kód</label><input id="pairCode" type="text" autocomplete="off" autocapitalize="characters" maxlength="10" required placeholder="10 znakov"><div class="buttons" style="margin-top:16px"><button>Spárovať tablet</button></div></form>`,true);
 root.querySelector('#pairForm').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button');btn.disabled=true;try{const d=await call('pair','POST',{code:root.querySelector('#pairCode').value});token=d.token;localStorage.setItem('tomi_tablet76_token',token);pending=null;idle();}catch(err){pairView(err.message)}};
}
function idle(message=''){current=null;paint=null;points=0;strokes=0;layout(`<div class="status-pill">● Recepcia · ${pending?'Dokument pripravený':'Pripravené'}</div><h1 style="margin-top:26px">Vitajte v Autoservise TOMI</h1><p>Dokument na podpis vám pripraví pracovník servisu.</p><div class="notice" id="pendingMessage">${pending?'Pripravený dokument: '+esc(names[pending.document_type]||'Dokument'):'Zatiaľ nečaká žiadny dokument.'}</div>${message?`<p>${esc(message)}</p>`:''}<div class="buttons"><button id="openDoc" ${pending?'':'disabled'}>✍ Podpísať dokument</button></div><p class="sub">Po podpise alebo zrušení sa obrazovka automaticky vráti do tohto režimu.</p>`);
 root.querySelector('#openDoc').onclick=()=>pending&&openDoc(pending.id);
}
function kv(label,value){return `<div class="line"><b>${esc(label)}:</b> ${esc(value||'—')}</div>`}
function price(x){return (Number(x)||0).toLocaleString('sk-SK',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
function docHtml(s){const p=s.protocol||{};let html=`<h2>${esc(names[s.document_type]||'Servisný dokument')}</h2>${kv('Číslo zákazky',s.job_number)}${kv('Zákazník',s.customer)}${kv('Vozidlo',s.vehicle)}${kv('EČV',s.plate)}${kv('VIN',s.vin)}`;
 if(s.document_type==='intake'||s.document_type==='handover'){
  html+=`<h3>Dôvod prijatia / požiadavka zákazníka</h3><p>${esc(s.intake_reason||s.customer_request||'—')}</p><h3>Stav vozidla pri prijatí</h3>${kv('Palivo',({unknown:'Nezadané',reserve:'Rezerva',quarter:'1/4',half:'1/2',threequarter:'3/4',full:'Plná'})[p.fuel_in]||'Nezadané')}${kv('Doklady',p.equipment_docs?'Áno':'Nie')}${kv('Servisná knižka',p.equipment_book?'Áno':'Nie')}${kv('Rezerva',p.equipment_spare?'Áno':'Nie')}${kv('Ďalšia výbava',p.equipment_other)}${kv('Vizuálny stav',({ok:'Bez viditeľného poškodenia',damage:'Zaznamenané poškodenia'})[p.visual_condition]||'Neurčené')}${kv('Poškodenia',p.damage_notes)}${kv('Skúšobná jazda',({yes:'Povolená',no:'Nepovolená'})[p.allow_test_drive]||'Neuvedené')}`;
  if(s.document_type==='handover')html+=`<h3>Odovzdanie vozidla</h3>${kv('Kilometre pri odovzdaní',p.handover_km)}${kv('Stav vozidla',p.handover_condition)}${kv('Výhrady',p.handover_objections)}`;
 }
 if(['quote','work_order','handover'].includes(s.document_type)){
  html+='<h3>'+(s.document_type==='quote'?'Cenová ponuka':'Zákazkový list – vykonané práce a materiál')+'</h3><table><thead><tr><th>Úkon / diel</th><th>Množstvo</th><th>Spolu</th></tr></thead><tbody>'+(s.items||[]).map(i=>`<tr><td>${esc(i.description)}</td><td>${esc(i.quantity)} ${esc(i.unit)}</td><td>${price(Number(i.quantity)*Number(i.sale_unit_net)*(s.price_mode==='company'?1+Number(i.vat_rate)/100:1))}</td></tr>`).join('')+'</tbody></table>';
  html+=kv('Celkom',(s.items||[]).reduce((a,i)=>a+Number(i.quantity)*Number(i.sale_unit_net)*(s.price_mode==='company'?1+Number(i.vat_rate)/100:1),0).toLocaleString('sk-SK',{minimumFractionDigits:2})+' €');
  if((s.customer_notes||[]).length)html+=`<h3>Odporúčania</h3>${(s.customer_notes||[]).map(x=>'<p>'+esc(x)+'</p>').join('')}`;
 }
 if(s.document_type==='inspection'){
  html+='<h3>Zistenia pri obhliadke</h3>'+(s.findings||[]).map(f=>kv(f.description,f.severity)).join('');
  html+=`<h3>Odporúčaný postup</h3><p>${esc(s.recommendations||'—')}</p>`;
 }
 return html;
}
async function openDoc(id){try{const d=await call('document&id='+encodeURIComponent(id));current=d;pending={id:d.request_id,document_type:d.document_type};
 layout(`<h1>Skontrolujte dokument</h1><p class="sub">Dokument je pripravený na podpis prstom. Pred potvrdením skontrolujte jeho obsah.</p><section class="doc-paper">${docHtml(d.snapshot)}</section><label for="signerName">Meno a priezvisko podpisujúceho</label><input id="signerName" type="text" maxlength="180" value="${esc(d.snapshot.customer)}" required><label>Vlastnoručný podpis</label><canvas id="signatureCanvas" class="signature-pad" width="880" height="320" aria-label="Podpisová plocha"></canvas><p class="signature-help">Podpíšte sa prstom alebo perom na dotykovej obrazovke.</p><div class="buttons"><button class="secondary" id="clearSign">Vymazať podpis</button></div><label class="check"><input type="checkbox" id="ackDoc"><span>Prečítal/-a som dokument a potvrdzujem uvedené údaje.</span></label><div class="buttons"><button id="submitSign">Potvrdiť a podpísať</button><button class="danger" id="cancelSign">Zrušiť</button></div><div id="signError"></div>`);
 const canvas=root.querySelector('#signatureCanvas'),ctx=canvas.getContext('2d');ctx.strokeStyle='#1d304b';ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';let writing=false;
 const coord=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
 canvas.onpointerdown=e=>{e.preventDefault();writing=true;canvas.setPointerCapture(e.pointerId);const [x,y]=coord(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();strokes++;};
 canvas.onpointermove=e=>{if(!writing)return;e.preventDefault();const [x,y]=coord(e);ctx.lineTo(x,y);ctx.stroke();points++;};
 canvas.onpointerup=canvas.onpointercancel=()=>{writing=false;};
 root.querySelector('#clearSign').onclick=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);points=0;strokes=0;};
 root.querySelector('#cancelSign').onclick=()=>cancelCurrent();
 root.querySelector('#submitSign').onclick=async()=>{
  const btn=root.querySelector('#submitSign');if(points<2||strokes<1){root.querySelector('#signError').textContent='Najprv sa podpíšte do vyznačenej plochy.';return;}
  btn.disabled=true;try{const b={request_id:d.request_id,signer_name:root.querySelector('#signerName').value.trim(),signature_png:canvas.toDataURL('image/png'),acknowledged:root.querySelector('#ackDoc').checked};await call('sign','POST',b);pending=null;idle('Ďakujeme. Dokument bol úspešne podpísaný.');}
  catch(err){const box=root.querySelector('#signError');if(box)box.innerHTML='<p class="alert">'+esc(err.message)+'</p>';if(btn)btn.disabled=false;}
 };
 }catch(err){pending=null;idle('Dokument už nie je dostupný. '+err.message)}}
async function cancelCurrent(){const req=current?.request_id;if(req){try{await call('cancel','POST',{request_id:req});}catch{}}pending=null;idle('Podpis bol zrušený.');}
async function poll(){if(!token||polling||stopped)return;polling=true;try{const d=await call('poll');const last=pending?.id;pending=d.request||null;
  if(current){if(!pending||pending.id!==current.request_id){current=null;idle('Požiadavka bola ukončená alebo zrušená.')}return;}
  if(last!==pending?.id)idle();
 }catch(err){if(/spárovan|odpojen/i.test(err.message)){token='';localStorage.removeItem('tomi_tablet76_token');pending=null;pairView(err.message)}}finally{polling=false;}}
window.addEventListener('pagehide',()=>{stopped=true});
if(token)idle();else pairView();
setInterval(poll,4000);if(token)poll();
})();
