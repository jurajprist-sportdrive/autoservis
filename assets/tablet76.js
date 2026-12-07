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
function pairView(message=''){layout(`<div class="kiosk-hero kiosk-hero-helmet"><span class="hero-caption">RACE CONTROL · PODPISOVÝ TERMINÁL</span></div><h1>Spárovanie tabletu</h1><p>Tablet sa pripája jednorazovo. Kód vytvorí pracovník servisu v administrácii. Po spárovaní zostane zariadenie pripravené na podpisy.</p>${message?`<p class="alert" role="alert">${esc(message)}</p>`:''}<form id="pairForm"><label for="pairCode">Jednorazový párovací kód</label><input id="pairCode" type="text" autocomplete="off" autocapitalize="characters" maxlength="10" required placeholder="10 znakov"><div class="buttons" style="margin-top:16px"><button type="submit">Spárovať tablet →</button></div></form>`,true);
 root.querySelector('#pairForm').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button');btn.disabled=true;try{const d=await call('pair','POST',{code:root.querySelector('#pairCode').value});token=d.token;localStorage.setItem('tomi_tablet76_token',token);pending=null;idle();}catch(err){pairView(err.message)}};
}
function idle(message=''){current=null;paint=null;points=0;strokes=0;layout(`<div class="kiosk-hero"><span class="hero-caption">AUTOSERVIS TOMI · MOTORSPORT EDITION</span></div><div class="kiosk-intro"><span class="status-pill ${pending?'waiting':''}">● ${pending?'Dokument pripravený':'Terminál pripravený'}</span><h1>${pending?'Dokument je pripravený':'Vitajte v Autoservise TOMI'}</h1><p>${pending?'Pripravený dokument: '+esc(names[pending.document_type]||'Servisný dokument')+'. Skontrolujte ho pred podpisom.':'Tablet je spárovaný a pripravený na podpisovanie. Dokument vám pripraví pracovník servisu.'}</p><div class="kiosk-actions"><button class="kiosk-primary" id="openDoc" ${pending?'':'disabled'}>✍ Podpísať dokument →</button></div>${message?`<p class="kiosk-success">${esc(message)}</p>`:''}</div><div class="kiosk-steps"><div><b>01</b>Zobrazenie dokumentu</div><div><b>02</b>Podpis zákazníka</div><div><b>03</b>Potvrdenie a uloženie</div></div>`);
 root.querySelector('#openDoc').onclick=()=>pending&&openDoc(pending.id);
}
function kv(label,value){return `<div class="doc-field"><small>${esc(label)}</small><strong>${esc(value||'—')}</strong></div>`}
function price(x){return (Number(x)||0).toLocaleString('sk-SK',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
function docHtml(s){const p=s.protocol||{};const tp=names[s.document_type]||'Servisný dokument';
 const fields=(items)=>`<div class="doc-info-grid">${items.map(([a,b])=>kv(a,b)).join('')}</div>`;
 const section=(title,body)=>`<section class="doc-section"><h3>${esc(title)}</h3>${body}</section>`;
 const note=x=>`<p class="doc-note">${esc(x||'—')}</p>`;
 let html=`<div class="doc-head"><div class="doc-brand">AUTOSERVIS <em>TOMI</em></div><div class="doc-no">Číslo zákazky<br><strong>${esc(s.job_number||'—')}</strong></div></div><h2 class="doc-title">${esc(tp)}</h2>`;
 html+=section('01 · Zákazník a vozidlo',fields([['Zákazník',s.customer],['Vozidlo',s.vehicle],['EČV',s.plate],['VIN',s.vin]]));
 let sec=2;
 if(s.document_type==='intake'||s.document_type==='handover'){
  html+=section(String(sec++).padStart(2,'0')+' · Dôvod prijatia',note(s.intake_reason||s.customer_request));
  html+=section(String(sec++).padStart(2,'0')+' · Stav vozidla pri príjme',fields([['Palivo',({unknown:'Nezadané',reserve:'Rezerva',quarter:'1/4',half:'1/2',threequarter:'3/4',full:'Plná'})[p.fuel_in]||'Nezadané'],['Doklady',p.equipment_docs?'Áno':'Nie'],['Servisná knižka',p.equipment_book?'Áno':'Nie'],['Rezerva',p.equipment_spare?'Áno':'Nie'],['Výbava',p.equipment_other||'—'],['Vizuálny stav',({ok:'Bez viditeľného poškodenia',damage:'Zaznamenané poškodenia'})[p.visual_condition]||'Neurčené'],['Skúšobná jazda',({yes:'Povolená',no:'Nepovolená'})[p.allow_test_drive]||'Neuvedené']]));
  if(p.damage_notes)html+=section(String(sec++).padStart(2,'0')+' · Zaznamenané poškodenia',note(p.damage_notes));
  if(s.document_type==='handover')html+=section(String(sec++).padStart(2,'0')+' · Odovzdanie vozidla',fields([['Kilometre pri odovzdaní',p.handover_km],['Stav vozidla',p.handover_condition],['Výhrady',p.handover_objections]]));
 }
 if(['quote','work_order','handover'].includes(s.document_type)){
  const items=s.items||[];
  const rows=items.map(i=>`<tr><td>${esc(i.description)}</td><td>${esc(i.quantity)} ${esc(i.unit)}</td><td class="doc-money">${price(Number(i.quantity)*Number(i.sale_unit_net)*(s.price_mode==='company'?1+Number(i.vat_rate)/100:1))}</td></tr>`).join('');
  const total=items.reduce((a,i)=>a+Number(i.quantity)*Number(i.sale_unit_net)*(s.price_mode==='company'?1+Number(i.vat_rate)/100:1),0);
  html+=section(String(sec++).padStart(2,'0')+' · '+(s.document_type==='quote'?'Cenová ponuka':'Zákazkový list – práce a materiál'),`<div class="doc-table-wrap"><table><thead><tr><th>Úkon / diel</th><th>Množstvo</th><th class="doc-money">Spolu</th></tr></thead><tbody>${rows||'<tr><td colspan="3">Bez položiek</td></tr>'}</tbody></table></div><div class="doc-total"><span>CELKOM</span><strong>${price(total)}</strong></div>`);
  if((s.customer_notes||[]).length)html+=section(String(sec++).padStart(2,'0')+' · Poznámky',(s.customer_notes||[]).map(note).join(''));
 }
 if(s.document_type==='inspection'){
  html+=section(String(sec++).padStart(2,'0')+' · Zistenia pri obhliadke',`<div class="doc-info-grid">${(s.findings||[]).map(f=>kv(f.description,f.severity)).join('')||kv('Zistenia','Bez záznamov')}</div>`);
  html+=section(String(sec++).padStart(2,'0')+' · Odporúčaný postup',note(s.recommendations));
 }
 return html;
}
async function openDoc(id){try{const d=await call('document&id='+encodeURIComponent(id));current=d;pending={id:d.request_id,document_type:d.document_type};
 layout(`<div class="status-pill waiting">● Dokument pripravený na podpis</div><h1>Skontrolujte dokument</h1><p class="sub">Pred podpisom si prečítajte celý dokument. Podpis potvrdí presne túto zobrazenú verziu.</p><section class="doc-paper" aria-label="Obsah dokumentu">${docHtml(d.snapshot)}</section><div class="kiosk-sign-layout"><div><label for="signerName">Meno a priezvisko podpisujúceho</label><input id="signerName" type="text" maxlength="180" value="${esc(d.snapshot.customer)}" required></div><div><div class="kiosk-sign-title">Vlastnoručný podpis zákazníka</div><canvas id="signatureCanvas" class="signature-pad" width="880" height="320" aria-label="Podpisová plocha"></canvas><p class="signature-help">Podpíšte sa prstom alebo dotykovým perom.</p><div class="buttons"><button class="secondary" id="clearSign">Vymazať podpis</button></div></div><label class="check"><input type="checkbox" id="ackDoc"><span>Prečítal/-a som dokument a potvrdzujem uvedené údaje.</span></label><div class="buttons"><button id="submitSign">✓ Potvrdiť podpis</button><button class="danger" id="cancelSign">Zrušiť</button></div><div id="signError" role="alert"></div></div>`);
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
