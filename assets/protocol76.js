/* TEST76 – administrácia: jednotný panel dokumentov a podpisy.
   Používa existujúce API prihlásenie; žiadny zásah do mobilného MECHANIKA. */
(()=>{'use strict';
const api=()=>window.TomiAuth?.request;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types={intake:'Prijatie vozidla',handover:'Odovzdanie + zákazkový list',work_order:'Samostatný zákazkový list',quote:'Cenová ponuka',inspection:'Obhliadka'};
const cache={};window.TomiProtocol76={cache,open:openProtocol,sign:openSign};
function overlay(title,body){document.querySelector('#t76Overlay')?.remove();const el=document.createElement('div');el.className='sj-inspection-overlay t76-overlay';el.id='t76Overlay';
 el.innerHTML=`<section class="sj-inspection-dialog t76-dialog" role="dialog" aria-modal="true"><header class="sj-inspection-head"><div><small>AUTOSERVIS TOMI · TEST 76</small><h2>${esc(title)}</h2></div><button class="btn outline small" type="button" data-close>Zavrieť ×</button></header><div class="t76-content">${body}</div></section>`;
 document.body.append(el);el.querySelector('[data-close]').onclick=()=>el.remove();el.addEventListener('click',e=>{if(e.target===el)el.remove()});return el;}
async function get(jobId){const d=await api()('protocol76&job_id='+encodeURIComponent(jobId));cache[String(jobId)]=d;return d;}
function one(i){return document.querySelector('#t76Overlay '+i)}
function selectOpts(options,value){return options.map(([key,label])=>`<option value="${esc(key)}" ${String(value)===key?'selected':''}>${esc(label)}</option>`).join('')}
const fuel=[['unknown','Nezadané'],['reserve','Rezerva'],['quarter','¼'],['half','½'],['threequarter','¾'],['full','Plná']];
const stageKeys={intake:['fuel_in','equipment_docs','equipment_book','equipment_spare','equipment_other','visual_condition','damage_notes','allow_test_drive'],handover:['handover_km','handover_condition','handover_objections']};
function formHTML(p,stage){if(stage==='intake')return `<div class="t76-grid"><label>Palivo pri príjme<select name="fuel_in">${selectOpts(fuel,p.fuel_in||'unknown')}</select></label><label>Vizuálny stav vozidla<select name="visual_condition">${selectOpts([['unchecked','Nezadané'],['ok','Bez viditeľného poškodenia'],['damage','Viditeľné poškodenia']],p.visual_condition||'unchecked')}</select></label><label>Skúšobná jazda<select name="allow_test_drive">${selectOpts([['unset','Nevybrané'],['yes','Zákazník povoľuje'],['no','Zákazník nepovoľuje']],p.allow_test_drive||'unset')}</select></label><label>Ďalšia výbava<input name="equipment_other" maxlength="500" value="${esc(p.equipment_other||'')}"></label></div><div class="t76-checks"><label><input name="equipment_docs" type="checkbox" ${+p.equipment_docs?'checked':''}> Odovzdané doklady</label><label><input name="equipment_book" type="checkbox" ${+p.equipment_book?'checked':''}> Servisná knižka</label><label><input name="equipment_spare" type="checkbox" ${+p.equipment_spare?'checked':''}> Rezerva / sada</label></div><label>Zistené poškodenia / vizuálny stav<textarea name="damage_notes" rows="3">${esc(p.damage_notes||'')}</textarea></label>`;
 return `<div class="t76-grid"><label>Stav tachometra pri odovzdaní (km)<input type="number" min="0" name="handover_km" value="${esc(p.handover_km??'')}"></label><label>Stav pri odovzdaní<textarea name="handover_condition" rows="2">${esc(p.handover_condition||'')}</textarea></label></div><label>Výhrady zákazníka / ďalšie informácie<textarea name="handover_objections" rows="3">${esc(p.handover_objections||'')}</textarea></label>`;
}
function signatureList(d,type,signer){return (d.signatures||[]).filter(s=>s.document_type===type&&s.signer_type===signer).slice(0,1).map(s=>`<div class="t76-signed"><span>✓ ${esc(s.signer_name)}</span><small>${esc(s.signed_at)} UTC</small>${s.signature_data?`<img alt="Podpis zákazníka" src="${s.signature_data}">`:''}</div>`).join('')}
async function openProtocol(jobId){let d;try{d=await get(jobId)}catch(e){alert('Protokol: '+e.message);return}
 const p=d.protocol||{},reasons=d.reasons||[];
 const reasonList=reasons.map(r=>`<div class="t76-reason"><div><b>${esc(r.reason)}</b><small>${Number(r.visible_in_protocol)?'Zobrazuje sa v protokole':'Iba interne'}</small></div><div><button class="btn outline small" data-reason-edit="${r.id}">Upraviť</button> <button class="btn outline small" data-reason-toggle="${r.id}">${Number(r.visible_in_protocol)?'Skryť':'Zobraziť'}</button> <button class="btn outline small t74-danger" data-reason-remove="${r.id}">Odstrániť</button></div></div>`).join('')||'<p class="muted">Zatiaľ bez zadaného dôvodu prijatia.</p>';
 const html=`<div class="t76-intro">Zákazka <b>${esc(d.job.job_number)}</b> · ${esc(d.job.vehicle)} · <b>${esc(d.job.plate)}</b><p>Všetky polia upravuješ priamo v tomto dokumente. Prijatie aj odovzdanie sú v jednom protokole.</p></div><section class="t76-block"><h3>01 · Dôvod prijatia / požiadavka zákazníka</h3>${reasonList}<form id="t76ReasonForm" class="t76-form"><label>Nový dôvod prijatia<textarea name="reason" rows="2" maxlength="3000" required placeholder="Napr. výmena predných brzdových platničiek"></textarea></label><label class="t76-inline"><input type="checkbox" name="visible" checked> Zobraziť v prijímacom protokole</label><button class="btn" type="submit">+ Pridať požiadavku</button></form></section>
 <section class="t76-block"><h3>02 · Príjem vozidla</h3><form id="t76Intake" class="t76-form">${formHTML(p,'intake')}<button class="btn" type="submit">Uložiť príjem</button></form><div class="t76-sign-row"><div><small>ZA SERVIS · PRÍJEM</small>${signatureList(d,'intake','staff')||'<button class="btn outline" data-staff-sign="intake">✍ Podpísať za servis</button>'}</div><div><small>ZÁKAZNÍK · PRÍJEM</small>${signatureList(d,'intake','customer')||'<span>Čaká na podpis z tabletu</span>'}</div></div></section>
 <section class="t76-block"><h3>03 · Odovzdanie vozidla</h3><form id="t76Handover" class="t76-form">${formHTML(p,'handover')}<button class="btn" type="submit">Uložiť odovzdanie</button></form><div class="t76-sign-row"><div><small>ZA SERVIS · ODOVZDANIE</small>${signatureList(d,'handover','staff')||'<button class="btn outline" data-staff-sign="handover">✍ Podpísať za servis</button>'}</div><div><small>ZÁKAZNÍK · ODOVZDANIE</small>${signatureList(d,'handover','customer')||'<span>Čaká na podpis z tabletu</span>'}</div></div></section>
 <section class="t76-block"><h3>04 · Podpísané verzie dokumentov</h3>${(d.signatures||[]).filter(s=>s.signer_type==='customer').map(s=>`<div class="t76-reason"><div><b>${esc(types[s.document_type]||s.document_type)}</b><small>${esc(s.signer_name)} · ${esc(s.signed_at)} UTC</small></div><button class="btn outline small" type="button" data-signed-pdf="${s.id}">Podpísaná verzia · PDF</button></div>`).join('')||'<p class="muted">Zatiaľ bez zákazníckych podpisov.</p>'}</section>
 <div class="t76-footer-actions"><button class="btn outline" id="t76Print">📄 Prijímací / odovzdávací protokol · PDF</button><button class="btn t76-sign-green" id="t76SignTablet">✍ Podpis zákazníka</button></div><p id="t76Notice" role="status" class="t76-status"></p>`;
 const el=overlay('Prijímací / odovzdávací protokol',html);
 async function update(){await openProtocol(jobId)}
 for(const stage of ['intake','handover']){
  const form=el.querySelector(stage==='intake'?'#t76Intake':'#t76Handover');
  form.onsubmit=async e=>{e.preventDefault();await saveStage(stage,form,jobId);};
 }
 el.querySelector('#t76ReasonForm').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;const btn=f.querySelector('button');btn.disabled=true;try{await api()('protocol76&job_id='+jobId,'POST',{operation:'reason_add',reason:f.elements.reason.value,visible_in_protocol:f.elements.visible.checked});await update()}catch(ex){alert(ex.message);btn.disabled=false}};
 el.querySelectorAll('[data-reason-edit]').forEach(btn=>btn.onclick=async()=>{const r=reasons.find(x=>String(x.id)===btn.dataset.reasonEdit);if(!r)return;const next=prompt('Upraviť dôvod prijatia:',r.reason);if(next===null)return;try{await api()('protocol76&job_id='+jobId,'POST',{operation:'reason_edit',id:Number(r.id),reason:next});await update()}catch(e){alert(e.message)}});
 el.querySelectorAll('[data-reason-toggle]').forEach(btn=>btn.onclick=async()=>{const r=reasons.find(x=>String(x.id)===btn.dataset.reasonToggle);try{await api()('protocol76&job_id='+jobId,'POST',{operation:'reason_visible',id:Number(r.id),visible_in_protocol:!Number(r.visible_in_protocol)});await update()}catch(e){alert(e.message)}});
 el.querySelectorAll('[data-reason-remove]').forEach(btn=>btn.onclick=async()=>{if(!confirm('Naozaj odstrániť dôvod prijatia?'))return;try{await api()('protocol76&job_id='+jobId,'POST',{operation:'reason_remove',id:Number(btn.dataset.reasonRemove)});await update()}catch(e){alert(e.message)}});
 el.querySelectorAll('[data-staff-sign]').forEach(btn=>btn.onclick=async()=>{const stage=btn.dataset.staffSign,form=el.querySelector(stage==='intake'?'#t76Intake':'#t76Handover');if(!confirm('Podpísať '+(stage==='intake'?'príjem':'odovzdanie')+' za prihláseného pracovníka? Zaznamená sa vaše meno a čas.'))return;
 try{await saveStage(stage,form,jobId,false);await api()('protocol76&job_id='+jobId,'POST',{operation:'staff_sign',document_type:stage});await update()}catch(e){alert('Podpis sa nepodaril: '+e.message)}});
 el.querySelector('#t76SignTablet').onclick=()=>openSign(jobId,'intake');
 el.querySelectorAll('[data-signed-pdf]').forEach(btn=>btn.onclick=()=>{const signature=(d.signatures||[]).find(x=>String(x.id)===btn.dataset.signedPdf);if(signature)window.TomiPDF?.printSigned(signature)});
 el.querySelector('#t76Print').onclick=async()=>{try{const data=await get(jobId);let items=[];try{const r=await api()('job_items&job_id='+jobId);items=r.items||[]}catch{}const j={id:jobId,job_number:data.job.job_number,received_at:data.job.received_at,intake_mileage_km:data.job.mileage},c={name:data.job.customer},v={make:data.job.vehicle,plate:data.job.plate};window.TomiPDF?.printJob(j,items,'intake',c,v,{protocol:data.protocol,reasons:data.reasons,signatures:data.signatures});}catch(e){alert('PDF: '+e.message)}};
}
async function saveStage(stage,form,jobId,refresh=true){const d={operation:'save',stage};for(const k of stageKeys[stage]){const e=form.elements[k];d[k]=e.type==='checkbox'?e.checked:e.value;}
 const btn=form.querySelector('button[type=submit]');if(btn)btn.disabled=true;
 try{await api()('protocol76&job_id='+jobId,'POST',d);if(refresh)await openProtocol(jobId);else {const x=document.querySelector('#t76Notice');if(x)x.textContent='Údaje uložené.'}}finally{if(btn&&btn.isConnected)btn.disabled=false;}
}
async function openSign(jobId,initial='work_order'){let tabs;try{tabs=await api()('tablet_admin76')}catch(e){alert('Tablet: '+e.message);return}
 const tablets=(tabs.items||[]).filter(t=>+t.is_active);
 const content=`<div class="t76-intro">Vyber dokument a tablet. Až po potvrdení sa dokument zobrazí zákazníkovi. Tablet zobrazuje iba poslednú aktívnu požiadavku.</div><form id="t76SendForm"><label>Čo má zákazník podpísať<select name="document_type">${Object.entries(types).map(([v,n])=>`<option value="${v}" ${v===initial?'selected':''}>${n}</option>`).join('')}</select></label><label>Podpisový tablet<select name="tablet_id" required>${tablets.length?tablets.map(t=>`<option value="${t.id}">${esc(t.name)} #${t.id}${t.last_seen_at?' · naposledy '+esc(t.last_seen_at)+' UTC':''}</option>`).join(''):'<option value="">Zatiaľ žiadny tablet</option>'}</select></label><div class="t76-footer-actions"><button class="btn t76-sign-green" type="submit" ${tablets.length?'':'disabled'}>Pokračovať na potvrdenie</button><button class="btn outline" type="button" id="t76Pair">+ Spárovať nový tablet</button></div></form><div id="t76Confirm"></div>`;
 const el=overlay('Podpis zákazníka · tablet',content);const form=el.querySelector('#t76SendForm');
 form.onsubmit=e=>{e.preventDefault();const type=form.elements.document_type.value,tablet=Number(form.elements.tablet_id.value);
  const box=el.querySelector('#t76Confirm');box.innerHTML=`<div class="t76-confirm"><strong>Odoslať na tablet?</strong><p>${esc(types[type])} · zariadenie #${tablet}</p><p>Po potvrdení sa zruší prípadný predchádzajúci nepodpísaný dokument na tomto tablete.</p><button class="btn t76-sign-green" id="t76ConfirmSend" type="button">✓ Potvrdiť a odoslať</button> <button class="btn outline" id="t76CancelSend" type="button">Späť</button></div>`;
  box.querySelector('#t76CancelSend').onclick=()=>box.innerHTML='';box.querySelector('#t76ConfirmSend').onclick=async()=>{const btn=box.querySelector('#t76ConfirmSend');btn.disabled=true;try{const r=await api()('protocol76&job_id='+jobId,'POST',{operation:'send_to_tablet',document_type:type,tablet_id:tablet});box.innerHTML=`<div class="t76-success">✓ Odoslané. Tablet zobrazí dokument po kliknutí zákazníka na Podpísať.<p>Platnosť: ${r.expires_minutes} minút · požiadavka #${r.request_id}</p><button class="btn outline" id="t76Revoke">Zrušiť podpis</button></div>`;
   box.querySelector('#t76Revoke').onclick=async()=>{await api()('protocol76&job_id='+jobId,'POST',{operation:'cancel_sign',request_id:r.request_id});box.innerHTML='<p>Podpisová požiadavka zrušená.</p>'};
   let tries=0;const tracker=setInterval(async()=>{if(!el.isConnected||tries++>150){clearInterval(tracker);return}try{const data=await get(jobId);const signed=(data.signatures||[]).find(s=>s.document_type===type&&s.signer_type==='customer'&&s.signed_at&&s.snapshot);const pending=(data.pending||[]).some(x=>Number(x.id)===r.request_id);if(!pending){clearInterval(tracker);if(signed){box.innerHTML='<div class="t76-success">✓ Zákazník podpísal dokument. Podpis je uložený v zákazke. <button class="btn outline" id="t76ViewSigned">Podpísaná verzia · PDF</button></div>';box.querySelector('#t76ViewSigned').onclick=()=>window.TomiPDF?.printSigned(signed);}else box.innerHTML='<div class="t76-confirm">Podpisová požiadavka bola ukončená alebo zrušená.</div>'}}catch{}},4000);
   }
   catch(err){alert('Odoslanie zlyhalo: '+err.message);btn.disabled=false}};
 };
 el.querySelector('#t76Pair').onclick=async()=>{try{const d=await api()('tablet_admin76','POST',{operation:'pair_code'});el.querySelector('#t76Confirm').innerHTML=`<div class="t76-confirm"><h3>Párovací kód</h3><div class="t76-pair-code">${esc(d.code)}</div><p>Na tablete otvor <b>autoservistomi.sk/zakaznik/</b> a zadaj tento kód. Platí ${d.expires_minutes} minút, iba raz.</p><p>Po spárovaní znova otvor Podpis zákazníka, aby sa tablet zobrazil v zozname.</p></div>`}catch(e){alert(e.message)}};
}
function enhanceStrip(strip){
 if(strip.dataset.t76Ready||!strip.dataset.jobId)return;
 strip.dataset.t76Ready='1';strip.classList.add('t76-enhanced','t77-toolbar');
 const jobId=strip.dataset.jobId;
 strip.insertAdjacentHTML('beforeend',`<div class="t76-new t77-docbar">
 <nav class="t76-doc-nav t77-doc-nav" aria-label="Dokumenty zákazky">
  <button type="button" class="t77-tab" data-open-doc="inspection">Obhliadka</button>
  <button type="button" class="t77-tab" data-open-doc="quote">Cenová ponuka</button>
  <button type="button" class="t77-tab t77-tab-work is-active" data-open-doc="work_order">Zákazkový list</button>
  <button type="button" class="t77-tab t77-tab-protocol" data-open-doc="protocol">Prijímací a odovzdávací protokol</button>
 </nav>
 <details class="t77-pdf-select"><summary title="Vybrať PDF dokument">▤ PDF <span aria-hidden="true">⌄</span></summary>
  <div class="t77-pdf-menu" role="group" aria-label="PDF dokumenty">
   <button type="button" data-pdf="work_order">Zákazkový list</button>
   <button type="button" data-pdf="mechanic">List mechanika</button>
   <button type="button" data-pdf="quote">Cenová ponuka</button>
   <button type="button" data-pdf="inspection">Obhliadka</button>
   <button type="button" data-pdf="protocol">Prijímací a odovzdávací protokol</button>
  </div>
 </details></div>`);
 const markActive=key=>strip.querySelectorAll('[data-open-doc]').forEach(x=>{x.classList.toggle('is-active',x.dataset.openDoc===key);x.setAttribute('aria-current',x.dataset.openDoc===key?'page':'false')});
 strip.querySelectorAll('[data-open-doc]').forEach(btn=>btn.onclick=()=>{
  const what=btn.dataset.openDoc;markActive(what);
  if(what==='inspection')strip.querySelector('#sjInspection')?.click();
  else if(what==='quote')strip.querySelector('#sjOpenCp')?.click();
  else if(what==='protocol')openProtocol(jobId);
  else {const card=document.querySelector('.sj-order-card');if(card){card.scrollIntoView({behavior:'smooth',block:'start'});card.classList.add('t77-focus');setTimeout(()=>card.classList.remove('t77-focus'),1200)}}
 });
 const pdf=strip.querySelector('.t77-pdf-select');
 const outside=e=>{if(!strip.isConnected){document.removeEventListener('pointerdown',outside);return}if(!pdf.contains(e.target))pdf.open=false};
 document.addEventListener('pointerdown',outside);
 pdf.addEventListener('keydown',e=>{if(e.key==='Escape'){pdf.open=false;pdf.querySelector('summary').focus()}});
 strip.querySelectorAll('[data-pdf]').forEach(btn=>btn.onclick=async()=>{
  pdf.open=false;const what=btn.dataset.pdf;
  if(what==='mechanic'){strip.querySelector('#sjMechanicPdf')?.click();return}
  if(what==='quote'||what==='work_order'){
   strip.querySelector(what==='quote'?'#sjQuotePdf':'#sjOrderPdf')?.click();return
  }
  if(what==='protocol'){strip.querySelector('#sjCombinedPdf')?.click();return}
  if(what==='inspection'){
   // Reserve popup synchronously on the actual user's click (browser popup blockers).
   const reserved=window.open('','_blank');if(!reserved){alert('Povoľte vyskakovacie okná pre PDF.');return}
   reserved.document.write('<!doctype html><html lang="sk"><meta charset="utf-8"><title>Načítava sa obhliadka</title><body style="font:16px Arial;padding:30px">Pripravujem PDF obhliadky…</body></html>');reserved.document.close();
   try{const [d,r]=await Promise.all([get(jobId),api()('inspection_findings&job_id='+jobId)]);
    window.TomiPDF?.printInspection({number:d.job.job_number,customer:d.job.customer,vehicle:d.job.vehicle,plate:d.job.plate,vin:d.job.vin,mileage:d.job.mileage,
    findings:(r.items||[]).map(x=>({description:x.description,severity:x.severity,decision:x.review_status,note:x.review_note||''})),dateValue:new Date().toLocaleDateString('sk-SK')},reserved);
   }catch(e){reserved.close();alert('PDF obhliadky: '+e.message)}
  }
 });
 const header=document.querySelector('.sj-order-card > h2');
 if(header&&!header.querySelector('.t76-work-sign')){
  const b=document.createElement('button');b.type='button';b.className='t76-sign-green t76-work-sign';b.textContent='✍ Podpis zákazníka';b.onclick=()=>openSign(jobId,'work_order');header.append(b);
 }
 get(jobId).catch(()=>{});
}
function enhanceDialog(dialog){if(dialog.dataset.t76SignAdded||!dialog.dataset.jobId)return;dialog.dataset.t76SignAdded='1';const head=dialog.querySelector('.sj-inspection-head');if(!head)return;const b=document.createElement('button');b.type='button';b.className='t76-sign-green';b.textContent='✍ Podpis zákazníka';b.onclick=()=>openSign(dialog.dataset.jobId,dialog.classList.contains('sj-quote-dialog')?'quote':'inspection');head.insertBefore(b,head.lastElementChild)}
function scan(){document.querySelectorAll('.sj-document-strip[data-job-id]').forEach(enhanceStrip);document.querySelectorAll('.sj-inspection-dialog[data-job-id]').forEach(enhanceDialog);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{scan();new MutationObserver(scan).observe(document.body,{subtree:true,childList:true})});
else {scan();new MutationObserver(scan).observe(document.body,{subtree:true,childList:true})}
})();
