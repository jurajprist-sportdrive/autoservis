/* AUTOSERVIS TOMI — TEST 75: one document design system for admin PDF/print.
   No API writes; browser "Print / Save as PDF". Do not load in mobile mechanic. */
(()=>{
 'use strict';
 const H='/assets/logo.png';
 const COMPANY=['AC7-SK, s.r.o.','M. R. Štefánika 3560/109, 010 01 Žilina','IČO: 44 221 134  |  DIČ: 2022625979','IČ DPH: SK2022625979'];
 const esc=v=>String(v===null||v===undefined?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const display=v=>v===null||v===undefined||String(v).trim()===''?'—':String(v);
 const money=v=>Number(v||0).toLocaleString('sk-SK',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
 const date=()=>new Date().toLocaleDateString('sk-SK');
 const css=`@page{size:A4;margin:11mm 13mm 11mm}
 *{box-sizing:border-box}html{background:#fff}body{margin:0;color:#182c47;font-family:Arial,'Segoe UI',sans-serif;font-size:10px;line-height:1.47}
 .tomi-page{max-width:210mm;margin:0 auto;padding:15mm 15mm 18mm;background:#fff;box-shadow:0 12px 45px #132f5030}
 .tomi-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;min-height:67px}
 .tomi-logo{width:242px;max-height:60px;object-fit:contain;object-position:left top}
 .tomi-company{text-align:right;font-size:8.2px;line-height:1.54;color:#5d7188;white-space:nowrap}
 .tomi-company b{font-size:10px;color:#182c47}
 .tomi-rule{height:1px;background:#b9c9d9;margin:6px 0 15px}
 .tomi-titleline{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:16px}
 .tomi-title{font-size:19px;line-height:1.2;color:#0d135f;font-weight:700;letter-spacing:-.02em;margin:0 0 4px}
 .tomi-subtitle{color:#5d7188;font-size:9px;line-height:1.5}
 .tomi-number{font-size:10px;color:#24516f;font-weight:700;text-align:right;white-space:nowrap;margin-top:3px}
 .tomi-redline{height:3px;width:62px;background:#d72732;border-radius:4px;margin-top:8px}
 .tomi-section{margin:11px 0 0;break-inside:avoid}
 .tomi-section-title{background:#0d135f;color:#fff;padding:6px 11px;border-radius:4px;font-size:10px;font-weight:700;line-height:1.3;margin:0 0 10px;break-after:avoid}
 .tomi-section-title .num{color:#edf1ff;margin-right:8px}
 .tomi-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 10px}
 .tomi-field{min-height:41px;border:1px solid #b9c9d9;border-radius:4px;background:#fff;padding:5px 8px;break-inside:avoid}
 .tomi-field small{display:block;color:#536a83;font-size:8px;font-weight:600;margin-bottom:4px}
 .tomi-field div{font-size:10px;overflow-wrap:anywhere;white-space:pre-wrap}
 .tomi-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9px}
 .tomi-table thead{display:table-header-group}
 .tomi-table th{background:#eff4fa;color:#193b5a;font-size:8.5px;font-weight:700;text-align:left;border-bottom:1px solid #b9c9d9;padding:7px 6px;overflow-wrap:anywhere}
 .tomi-table td{padding:8px 6px;border-bottom:1px solid #d5e0eb;vertical-align:top;overflow-wrap:anywhere;white-space:pre-wrap}
 .tomi-table tbody tr:nth-child(even){background:#f7f9fc}
 .tomi-table tr{break-inside:avoid}.tomi-right{text-align:right!important}
 .tomi-note{white-space:pre-wrap;background:#f4f7fb;padding:12px 13px;border-left:3px solid #d72732;border-radius:3px;min-height:42px;overflow-wrap:anywhere}
 .tomi-spaces{border:1px solid #b9c9d9;border-radius:4px;min-height:42px;padding:8px;white-space:pre-wrap}
 .tomi-checks{line-height:2;font-size:9px;white-space:pre-wrap}
 .tomi-total{max-width:100%;margin-left:auto;background:#eff4fa;border-radius:4px;padding:10px 13px}
 .tomi-total-line{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid #d5e0eb}
 .tomi-total-line:last-child{border-top:1px solid #b9c9d9;border-bottom:0;font-size:14px;color:#0d135f;font-weight:700;padding-top:10px;margin-top:5px}
 .tomi-sign{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:25px;margin-top:37px}
 .tomi-sign span{display:block;border-top:1px solid #9db1c5;padding-top:8px;font-size:9px;color:#526b85}
 .tomi-foot{border-top:1px solid #b9c9d9;color:#65798f;font-size:8px;margin-top:15px;padding-top:8px;display:flex;justify-content:space-between;gap:12px}
 .tomi-plain{white-space:pre-wrap;overflow-wrap:anywhere;font-size:9.5px;line-height:1.65}
 .tomi-toolbar{display:flex;justify-content:flex-end;align-items:center;gap:9px;padding:12px 0;color:#5d7188}
 .tomi-toolbar button{background:#0d135f;border:0;border-radius:7px;color:white;font:600 13px Arial;padding:11px 17px;cursor:pointer}
 .tomi-print-warning{font-size:11px;color:#5d7188}
 /* Compatibility for earlier local demo documents that use raw HTML */
 .tomi-legacy h2,.tomi-legacy h3{background:#0d135f;color:white;font-size:10px;padding:7px 10px;border-radius:4px;margin:17px 0 9px;break-after:avoid}
 .tomi-legacy table{width:100%;border-collapse:collapse;table-layout:auto;font-size:9px}
 .tomi-legacy th{background:#eff4fa;color:#193b5a;text-align:left}
 .tomi-legacy td,.tomi-legacy th{border-bottom:1px solid #d5e0eb;padding:7px;vertical-align:top}
 .tomi-legacy .cols{display:grid;grid-template-columns:1fr 1fr;gap:15px}
 .tomi-legacy .note{white-space:pre-wrap;background:#f4f7fb;padding:12px}
 .tomi-legacy .writing{min-height:90px;background:repeating-linear-gradient(to bottom,#fff 0,#fff 29px,#d7e0eb 30px)}
 .tomi-protocol .tomi-section{margin-top:7px}.tomi-protocol .tomi-section-title{padding:5px 9px;margin-bottom:6px}.tomi-protocol .tomi-fields{gap:5px 8px}.tomi-protocol .tomi-field{min-height:32px;padding:4px 7px}.tomi-protocol .tomi-field small{margin-bottom:2px}.tomi-protocol .tomi-titleline{margin-bottom:9px}.tomi-protocol .tomi-rule{margin-bottom:10px}.tomi-protocol .tomi-sign{margin-top:24px}.tomi-protocol .tomi-note{min-height:28px;padding:7px 9px}.tomi-protocol .tomi-spaces{min-height:28px;padding:5px 7px}.tomi-protocol .tomi-foot{margin-top:12px}
 @media print{html,body{background:#fff!important}body{font-size:9.7px}.tomi-page{padding:0!important;box-shadow:none!important;max-width:none!important}.tomi-toolbar{display:none!important}.tomi-section-title{background:#0d135f!important;color:#fff!important}.tomi-table th{background:#eff4fa!important;color:#193b5a!important}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
 @media screen and (max-width:680px){.tomi-page{padding:18px}.tomi-head{flex-wrap:wrap}.tomi-company{text-align:left}.tomi-fields{grid-template-columns:1fr}.tomi-titleline{flex-wrap:wrap}}
 `;
 const signCss = `.tomi-sign-block{display:flex;flex-direction:column;justify-content:flex-end;min-height:75px;border-top:0!important;border-bottom:1px solid #cbd6e3;text-align:left!important;padding:8px 12px!important}.tomi-sign-block small{color:#5d718a}.tomi-sign-block strong{font-size:10px;color:#163858}.tomi-sign-block em{font-size:9px;color:#667b90;font-style:normal}.tomi-sign-picture{height:42px;width:auto;max-width:90%;object-fit:contain;object-position:left center;display:block;margin:5px 0}.tomi-sign-block strong{display:block;overflow-wrap:anywhere;word-break:break-word}.tomi-sign-block em{display:block;margin-top:3px}.tomi-sign{gap:15px}`;
 function block(section,index){
  const num=String(index+1).padStart(2,'0');
  let content='';
  if(section.type==='fields'){
   content='<div class="tomi-fields">'+(section.fields||[]).map(([k,v])=>`<div class="tomi-field"><small>${esc(k)}</small><div>${esc(display(v))}</div></div>`).join('')+'</div>';
  }else if(section.type==='table'){
   const headers=section.headers||[];
   const widths=section.widths||[];
   const colgroups=widths.length===headers.length?'<colgroup>'+widths.map(w=>`<col style="width:${Number(w)||10}%">`).join('')+'</colgroup>':'';
   content=`<table class="tomi-table">${colgroups}<thead><tr>${headers.map((h,i)=>`<th class="${section.right?.includes(i)?'tomi-right':''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${(section.rows?.length?section.rows:[headers.map((_,i)=>i?'':'Bez záznamov')]).map(r=>'<tr>'+r.map((v,i)=>`<td class="${section.right?.includes(i)?'tomi-right':''}">${esc(display(v))}</td>`).join('')+'</tr>').join('')}</tbody></table>`;
  }else if(section.type==='total'){
   content='<div class="tomi-total">'+(section.rows||[]).map(([k,v])=>`<div class="tomi-total-line"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')+'</div>';
  }else if(section.type==='sign'){
   const signers=section.signatures||[];
   content='<div class="tomi-sign">'+(section.labels||['Za servis / podpis','Zákazník / podpis']).map((label,i)=>{
    const r=signers[i]||{},valid=typeof r.signature_data==='string'&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(r.signature_data);
    return `<span class="tomi-sign-block"><small>${esc(label)}</small>${valid?`<img alt="Podpis" class="tomi-sign-picture" src="${r.signature_data}">`:''}<strong>${esc(r.signer_name||'')}</strong>${r.signed_at?`<em>${esc(r.signed_at)} UTC</em>`:''}</span>`;
   }).join('')+'</div>';
  }else if(section.type==='checks'){
   content='<div class="tomi-checks">'+(section.lines||[]).map(line=>esc(line)).join('\n')+'</div>';
  }else if(section.type==='raw'){
   content='<div class="tomi-legacy">'+(section.html||'')+'</div>';
  }else{
   const val=section.body||'';
   content=`<div class="${section.type==='space'?'tomi-spaces':section.type==='plain'?'tomi-plain':'tomi-note'}">${esc(val)}</div>`;
  }
  return `<section class="tomi-section"><div class="tomi-section-title"><span class="num">${num}</span>${esc(section.title||'SEKCIA')}</div>${content}</section>`;
 }
 function print({title,subtitle='',number='',sections=[],footer='',autoPrint=true},targetWindow=null){
  const w=targetWindow||window.open('','_blank');
  if(!w){alert('Povoľte otváranie okien na tlač PDF.');return false}
  const src=new URL(H,location.href).href;
  const html=`<!doctype html><html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} ${esc(number)}</title><style>${css}${signCss}</style></head><body><main class="tomi-page ${title.includes('PRIJÍMACÍ')?'tomi-protocol':''}"><header class="tomi-head"><img class="tomi-logo" src="${src}" alt="AUTOSERVIS TOMI"><div class="tomi-company"><b>${COMPANY[0]}</b><br>${COMPANY[1]}<br>${COMPANY[2]}<br>${COMPANY[3]}</div></header><div class="tomi-rule"></div><div class="tomi-titleline"><div><h1 class="tomi-title">${esc(title)}</h1><div class="tomi-subtitle">${esc(subtitle)}</div><div class="tomi-redline"></div></div><div class="tomi-number">${esc(number)}</div></div>${sections.map(block).join('')}<footer class="tomi-foot"><span>AUTOSERVIS TOMI · AC7-SK, s.r.o. · ${esc(footer||'Servisný dokument')}</span><span>Vystavené: ${date()}</span></footer><div class="tomi-toolbar"><span class="tomi-print-warning">V tlači vyberte „Uložiť ako PDF“.</span><button onclick="window.print()">Tlačiť / PDF</button></div></main></body></html>`;
  w.document.open();w.document.write(html);w.document.close();w.focus();
  if(autoPrint){let printed=false;const go=()=>{if(printed||w.closed)return;printed=true;w.focus();w.print()};const logo=w.document.querySelector('.tomi-logo');if(logo&&!logo.complete){logo.addEventListener('load',go,{once:true});logo.addEventListener('error',go,{once:true});setTimeout(go,1700)}else setTimeout(go,300)}
  return true;
 }
 const baseFields=(j,c,v)=>[['Zákazník / spoločnosť',c?.name||c?.company_name],['Kontakt',c?.phone||c?.email],['Vozidlo', [v?.make,v?.model].filter(Boolean).join(' ')],['EČV',v?.plate||v?.license_plate],['VIN',v?.vin],['Stav tachometra',j?.intake_mileage_km??v?.mileage_km]];
 function printJob(j,items,kind,c={},v={},options={}){
  const allNotes=Array.isArray(options.notes)?options.notes:[];
  const visibleNotes=allNotes.filter(n=>Number(n.visible_in_pdf)===1&&!n.deleted_at&&String(n.body||'').trim()).map(n=>String(n.body).trim()).reverse().join("\n\n");
  const internalNotes=allNotes.filter(n=>!n.deleted_at&&String(n.body||'').trim()).map(n=>String(n.body).trim()).reverse().join("\n\n");
  const company=j?.work_order_mode==='company';
  const combined=['intake','handover','combined','protocol'].includes(kind);
  const mechanic=kind==='mechanic';
  const quote=kind==='quote';
  const num=j?.job_number||j?.id||'';
  const sections=[];
  const add=(title,type,data)=>sections.push({title,type,...data});
  add('VOZIDLO A ZÁKAZNÍK','fields',{fields:baseFields(j,c,v)});
  if(combined){
   const memo=window.TomiProtocol76?.cache?.[String(j?.id)]||{};
   const p=options.protocol||memo.protocol||{};
   const rs=options.reasons||memo.reasons||[];
   const sigs=options.signatures||memo.signatures||[];
   const reason=rs.filter(r=>Number(r.visible_in_protocol)===1).map(r=>r.reason).join('\n')||j?.customer_request||'—';
   const latest=(type,who)=>sigs.find(x=>x.document_type===type&&x.signer_type===who)||{};
   const eq=x=>Number(x)===1?'Áno':'Nie';
   const fuelName={unknown:'Nezadané',reserve:'Rezerva',quarter:'1/4',half:'1/2',threequarter:'3/4',full:'Plná'};
   add('DÔVOD PRIJATIA / POŽIADAVKA ZÁKAZNÍKA','note',{body:reason});
   add('PRÍJEM VOZIDLA','fields',{fields:[['Dátum prijatia',j?.received_at],['Stav tachometra',j?.intake_mileage_km],['Palivo',fuelName[p.fuel_in]||'Nezadané']]});
   add('VÝBAVA A STAV PRI PRIJATÍ','fields',{fields:[['Doklady',eq(p.equipment_docs)],['Servisná knižka',eq(p.equipment_book)],['Rezerva / sada',eq(p.equipment_spare)],['Ďalšia výbava',p.equipment_other||'—'],['Vizuálny stav',({ok:'Bez viditeľného poškodenia',damage:'Viditeľné poškodenia'})[p.visual_condition]||'Nezadané'],['Skúšobná jazda',({yes:'POVOĽUJE',no:'NEPOVOĽUJE'})[p.allow_test_drive]||'Nevyplnené']]});
   add('POŠKODENIA A POZNÁMKY','note',{body:p.damage_notes||'—'});
   add('POTVRDENIE PRIJATIA','sign',{labels:['Za servis / podpis pri príjme','Zákazník / podpis pri príjme'],signatures:[latest('intake','staff'),latest('intake','customer')]});
   add('ODOVZDANIE VOZIDLA','fields',{fields:[['Stav kilometrov pri odovzdaní',p.handover_km||'—'],['Stav vozidla',p.handover_condition||'—']]});
   add('VÝHRADY ZÁKAZNÍKA','note',{body:p.handover_objections||'—'});
   add('POTVRDENIE ODOVZDANIA','sign',{labels:['Za servis / podpis pri odovzdaní','Zákazník / podpis pri odovzdaní'],signatures:[latest('handover','staff'),latest('handover','customer')]});
   return print({title:'PRIJÍMACÍ A ODOVZDÁVACÍ PROTOKOL',subtitle:'Jeden dokument pre prevzatie a odovzdanie vozidla',number:num,sections});
  }
  const lines=(items||[]).filter(i=>i.section===(quote?'quote':'work_order'));
  const work=lines.filter(x=>x.item_type==='labor'),parts=lines.filter(x=>x.item_type==='part');
  const val=(it)=>Number(it.quantity||0)*Number(it.sale_unit_net||0);
  const sum=a=>a.reduce((s,i)=>s+val(i),0);
  const tax=a=>a.reduce((s,i)=>s+val(i)*Number(i.vat_rate||0)/100,0);
  const tbl=(a,first)=>{
   if(mechanic)return {headers:[first,'MJ / počet','Kontrola'],widths:[64,20,16],rows:a.map(i=>[i.description,`${i.quantity||''} ${i.unit||''}`,'☐ Vykonané'])};
   return {headers:[first,'MJ / počet',company?'Cena bez DPH':'Cena spolu',...(company?['Cena s DPH']:[])],widths:company?[47,16,19,18]:[58,17,25],right:company?[2,3]:[2],rows:a.map(i=>[i.description,`${i.quantity} ${i.unit||'ks'}`,money(val(i)),...(company?[money(val(i)*(1+Number(i.vat_rate||0)/100))]:[])])};
  };
  const fn=quote?'NAVRHOVANÉ PRÁCE':'VYKONANÉ PRÁCE A SLUŽBY';
  const pn=quote?'NAVRHOVANÉ DIELY A MATERIÁL':'POUŽITÉ DIELY A MATERIÁL';
  add(fn,'table',tbl(work,'Popis práce / služby'));
  add(pn,'table',tbl(parts,'Diel / materiál'));
  if(!mechanic){
   add('REKAPITULÁCIA','total',{rows:[['Práca a služby'+(company?' bez DPH':''),money(sum(work))],['Diely a materiál'+(company?' bez DPH':''),money(sum(parts))],...(company?[['DPH',money(tax(lines))]]:[]),['CELKOM'+(company?' S DPH':''),money(sum(lines)+(company?tax(lines):0))]]});
  }
  if(!mechanic&&!quote){
   add('POZNÁMKY','note',{body:visibleNotes||'Bez poznámok určených zákazníkovi.'});
  }
  if(quote) add('ROZSAH A PODMIENKY PONUKY','note',{body:j?.customer_request||' '});
  if(mechanic) add('POŽIADAVKY / INTERNÉ POZNÁMKY','note',{body:[j?.customer_request||'',internalNotes].filter(Boolean).join('\n\n')||' '});
  if(quote) add('SCHVÁLENIE PONUKY','checks',{lines:['☐ Schvaľujem cenovú ponuku    ☐ Neschvaľujem cenovú ponuku','Dodatočné práce po odsúhlasení zákazníkom.']});
  const signed=options.signatures||window.TomiProtocol76?.cache?.[String(j?.id)]?.signatures||[];
  const customerSignature=signed.find(s=>s.signer_type==='customer'&&s.document_type===(quote?'quote':'work_order')) || (!mechanic&&!quote?signed.find(s=>s.signer_type==='customer'&&s.document_type==='handover'):null);
  const printedItems=lines.map(i=>[i.item_type,i.description,Number(i.quantity),i.unit,Number(i.sale_unit_net),Number(i.vat_rate)]);
  const savedItems=(customerSignature?.snapshot?.items||[]).map(i=>[i.item_type,i.description,Number(i.quantity),i.unit,Number(i.sale_unit_net),Number(i.vat_rate)]);
  const shownNotes=allNotes.filter(n=>Number(n.visible_in_pdf)===1&&!n.deleted_at&&String(n.body||'').trim()).map(n=>String(n.body).trim()).reverse();
  const snap=customerSignature?.snapshot||{};
  const matching=!!customerSignature&&JSON.stringify(printedItems)===JSON.stringify(savedItems)
    &&String(snap.price_mode||'')===String(j?.work_order_mode||'')
    &&String(snap.customer||'')===String(c?.name||'')
    &&String(snap.plate||'')===String(v?.plate||'')
    &&String(snap.vin||'')===String(v?.vin||'')
    &&(quote||JSON.stringify(shownNotes)===JSON.stringify((snap.customer_notes||[]).map(x=>String(x).trim())));
  add(mechanic?'POTVRDENIE PRÁCE':'POTVRDENIE','sign',{labels:mechanic?['Mechanik / podpis','Dátum / podpis vedúceho']:['Za servis / potvrdenie','Zákazník / podpis'],signatures:mechanic?[]:[{},matching?customerSignature:{}]});
  if(customerSignature&&!matching)add('PODPÍSANÁ VERZIA','note',{body:'Zákazník podpísal inú uloženú verziu dokumentu. Jej podpis vytlačte zo sekcie podpísaných dokumentov, nie z aktuálnej rozpracovanej verzie.'});
  return print({title:quote?'CENOVÁ PONUKA':mechanic?'ZÁKAZKOVÝ LIST – TECHNIK':'ZÁKAZKOVÝ LIST',subtitle:mechanic?'Interný pracovný dokument · bez cien':quote?'Rozsah a cena navrhovaných prác':'Dokument pre zákazníka',number:num,sections});
 }
 function printInspection({number,customer,vehicle,plate,vin,mileage,mechanic,findings=[],notes='',dateValue=''},targetWindow=null){
  const sections=[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:[['Zákazník / spoločnosť',customer],['Vozidlo',vehicle],['EČV',plate],['VIN',vin],['Stav tachometra',mileage],['Dátum obhliadky',dateValue||date()]]},
   {title:'ZISTENÝ STAV VOZIDLA',type:'table',headers:['Zistenie / komponent','Závažnosť','Rozhodnutie','Poznámka'],widths:[40,17,19,24],rows:findings.map(f=>[f.description||f.name,f.severity||'—',f.decision||'—',f.note||'—'])},
   {title:'ZÁVER A ODPORÚČANÝ POSTUP',type:'note',body:notes||'Záznam odráža zistený stav pri obhliadke. Cenová ponuka na opravu sa vystavuje samostatne.'},
   {title:'POTVRDENIE OBHLIADKY',type:'sign',labels:[mechanic?`Obhliadku vykonal: ${mechanic}`:'Technik servisu / podpis','Zákazník / prevzal informáciu']}];
  return print({title:'PROTOKOL OBHLIADKY VOZIDLA',subtitle:'Technický záznam z obhliadky',number:number||'',sections},targetWindow);
 }
 function printEditable({type,j,d,v,c}){
  const number=d.jobNo||j.id||'';
  const base={name:d.customerName||c.name,phone:c.phone,email:c.email};
  const veh={make:d.vehicleName||v.make,model:v.model,plate:d.plate||v.plate,vin:d.vin||v.vin,mileage_km:d.km||j.km||v.km};
  if(type==='intake'){
   const sections=[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields({intake_mileage_km:d.km||j.km},base,veh)},
   {title:'PRÍJEM VOZIDLA',type:'fields',fields:[['Dátum a čas príjmu',d.receivedAt],['Prijal',d.receivedBy],['Palivo',d.fuel],['Počet kľúčov',d.keys]]},
   {title:'STAV VOZIDLA PRI PRÍJME',type:'note',body:d.notes||' '},
   {title:'POVOLENIE SKÚŠOBNEJ JAZDY',type:'checks',lines:[`Zákazník: ${d.allowTest==='ano'?'POVOĽUJE':d.allowTest==='nie'?'NEPOVOĽUJE':'NEUVIEDOL'}`]},
   {title:'POTVRDENIE PRÍJMU',type:'sign',labels:['Za servis / podpis pri príjme','Zákazník / podpis pri príjme']},
   {title:'ODOVZDANIE VOZIDLA',type:'fields',fields:[['Dátum a čas odovzdania',d.handedAt],['Odovzdal',d.handedBy],['Stav km',d.kmOut],['Palivo',d.fuelOut]]},
   {title:'STAV VOZIDLA PRI ODOVZDANÍ',type:'note',body:d.handoverNotes||' '},
   {title:'POTVRDENIE ODOVZDANIA',type:'sign',labels:['Za servis / podpis pri odovzdaní','Zákazník / podpis pri odovzdaní']}];
   return print({title:'PRIJÍMACÍ A ODOVZDÁVACÍ PROTOKOL',subtitle:'Jeden dokument pre celý priebeh od prevzatia po odovzdanie',number,sections});
  }
  if(type==='inspection')return printInspection({number,customer:base.name,vehicle:[veh.make,veh.model].filter(Boolean).join(' '),plate:veh.plate,vin:veh.vin,mileage:veh.mileage_km,mechanic:d.mechanic,dateValue:d.completedAt,findings:(d.inspectionRows||[]).map(r=>({name:r.name,severity:r.severity,decision:r.decision,note:r.note||''})),notes:d.recommendations||d.roadTest});
  const quote=type==='quote',mechanic=type==='technician',company=d.customerKind==='firma'||c.type==='Firma';
  const sections=[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields({intake_mileage_km:veh.mileage_km},base,veh)}];
  for(const [key,title] of [['laborRows',quote?'NAVRHOVANÉ PRÁCE':'VYKONANÉ PRÁCE'],['partRows',quote?'NAVRHOVANÉ DIELY A MATERIÁL':'POUŽITÉ DIELY A MATERIÁL']]){
   const rows=d[key]||[];
   sections.push({title,type:'table',headers:mechanic?['Položka','Množstvo','Kontrola']:company?['Položka','MJ / počet','Bez DPH','S DPH']:['Položka','MJ / počet','Cena'],widths:mechanic?[60,20,20]:company?[40,20,20,20]:[55,20,25],rows:rows.map(r=>mechanic?[r.name,`${r.qty||r.minutes||''} ${r.unit||''}`,'☐']:[r.name,`${r.qty||''} ${r.unit||''}`,money(company?r.net:r.gross??r.net),...(company?[money(r.gross)]:[])])});
  }
  sections.push({title:quote?'POZNÁMKA K PONUKE':'POZNÁMKY / ODPORÚČANIA',type:'note',body:d.recommendations||' '});
  if(quote)sections.push({title:'STAV CENOVEJ PONUKY',type:'plain',body:d.approval==='approved'?'SCHVÁLENÁ':'ROZPRACOVANÁ'});
  sections.push({title:'POTVRDENIE',type:'sign',labels:mechanic?['Mechanik / podpis','Vedúci / podpis']:['Za servis / podpis','Zákazník / podpis']});
  return print({title:quote?'CENOVÁ PONUKA':mechanic?'ZÁKAZKOVÝ LIST – TECHNIK':'ZÁKAZKOVÝ LIST',subtitle:mechanic?'Interný dokument · bez cien':quote?'Rozsah navrhovaných prác':'Dokument pre zákazníka',number,sections});
 }
 function printWorkflow({c,kind,customer,vehicle,labels={}}){
  const inspection=kind==='inspection',rows=inspection?(c.findings||[]).map(f=>[f.description,labels[f.severity]||f.severity,f.mechanic_note,labels[f.decision]||f.decision]):(c.items||[]).map(i=>[i.description,i.quantity,money(i.sale_unit_net),money(Number(i.quantity)*Number(i.sale_unit_net))]);
  return print({title:inspection?'PROTOKOL OBHLIADKY VOZIDLA':'CENOVÁ PONUKA',subtitle:inspection?'Technický záznam z obhliadky':'Ponuka navrhovaných prác',number:c.case_number,sections:[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:[['Zákazník',customer],['Vozidlo',vehicle],['Číslo',c.case_number],['Dátum',date()]]},{title:inspection?'ZISTENÝ STAV VOZIDLA':'NAVRHOVANÉ PRÁCE A MATERIÁL',type:'table',headers:inspection?['Zistenie','Závažnosť','Poznámka','Rozhodnutie']:['Položka','Množstvo','Cena / MJ','Spolu'],rows},{title:inspection?'ZÁVER OBHLIADKY':'POTVRDENIE CENOVEJ PONUKY',type:'sign',labels:['Za servis / podpis','Zákazník / podpis']}]});
 }
 function printExtra({j,x,c,v,firm}){
  const sections=[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields(j,c,v)},
   {title:'ZISTENÉ POČAS OPRAVY',type:'note',body:x.description||' '},
   {title:'DÔVOD NAVÝŠENIA',type:'note',body:x.reason||' '}];
  for(const [key,title] of [['labor','PRÁCE NAVIAC'],['parts','DIELY A MATERIÁL NAVIAC']])sections.push({title,type:'table',headers:['Položka','Množstvo',firm?'Cena bez DPH':'Cena'],rows:(x[key]||[]).map(r=>[r.name,r.qty,money(Number(r.qty)*Number(r.price))])});
  const sum=[...(x.labor||[]),...(x.parts||[])].reduce((s,r)=>s+Number(r.qty||0)*Number(r.price||0),0);
  sections.push({title:'REKAPITULÁCIA',type:'total',rows:[[firm?'Spolu bez DPH':'Spolu',money(sum)],...(firm?[['DPH (23 %)',money(sum*.23)]]:[]),[firm?'CELKOM S DPH':'CELKOM',money(sum*(firm?1.23:1))]]});
  sections.push({title:'SCHVÁLENIE PRÁC NAVIAC',type:'sign',labels:['Za servis / podpis','Zákazník / súhlas']});
  return print({title:'PRÁCE NAVIAC',subtitle:'Doplnenie zákazkového listu',number:x.number||j.id,sections});
 }
 function printVersion({j,v,c,vehicle}){
  const lines=(v.document?.laborRows||[]).map(r=>[r.name,`${r.qty} ${r.unit}`,money(Number(r.qty)*(Number(c.type==='Firma'?r.net:r.gross??r.net)||0))]);
  const parts=(v.document?.partRows||[]).map(r=>[r.name,`${r.qty} ${r.unit}`,money(Number(r.qty)*(Number(c.type==='Firma'?r.net:r.gross??r.net)||0))]);
  return print({title:'ZÁKAZKOVÝ LIST – HISTORICKÁ VERZIA',subtitle:v.reason||'Archivovaná verzia dokumentu',number:v.number,sections:[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields(j,c,vehicle)},{title:'PRÁCA A SLUŽBY',type:'table',headers:['Položka','Množstvo','Spolu'],rows:lines},{title:'DIELY A MATERIÁL',type:'table',headers:['Položka','Množstvo','Spolu'],rows:parts},{title:'POZNÁMKY',type:'note',body:v.document?.recommendations||' '}]});
 }
 function printLegacyHtml(title,html,number=''){
  return print({title,subtitle:'Servisná dokumentácia',number,sections:[{title:'PODROBNOSTI DOKUMENTU',type:'raw',html}]});
 }
 function printSigned(signature){
  const snap=signature?.snapshot||{};if(!snap.document_type)return false;
  const type=snap.document_type;
  const j={id:snap.job_id,job_number:snap.job_number,received_at:snap.received_at,intake_mileage_km:snap.mileage_in,work_order_mode:snap.price_mode,customer_request:snap.customer_request,recommendations:snap.recommendations};
  const c={name:snap.customer},v={make:snap.vehicle,model:'',plate:snap.plate,vin:snap.vin};
  const arr=(snap.items||[]).map(i=>({...i,section:type==='quote'?'quote':'work_order'}));
  if(type==='intake'||type==='handover'){
   // Signed snapshots must be rendered using HUMAN labels, not database column names.
   // Read only snapshot fields: never look up or change current job/protocol data.
   const p=snap.protocol||{};
   const select=(value,labels,empty='Nezadané')=>value===null||value===undefined||value===''?empty:(labels[String(value)]||empty);
   const yesNo=value=>value===null||value===undefined||value===''?'Nezadané':(value===true||String(value)==='1'?'Áno':'Nie');
   const named=(value)=>value===null||value===undefined||String(value).trim()===''?'—':String(value);
   const fuelName={unknown:'Nezadané',reserve:'Rezerva',quarter:'1/4',half:'1/2',threequarter:'3/4',full:'Plná'};
   const visualName={unchecked:'Nezadané',ok:'Bez viditeľného poškodenia',damage:'Viditeľné poškodenia'};
   const driveName={unset:'Nevybrané',yes:'Zákazník povoľuje',no:'Zákazník nepovoľuje'};
   const intake=[['Dátum prijatia',snap.received_at],['Tachometer pri príjme',snap.mileage_in==null?'—':String(snap.mileage_in)+' km'],['Palivo pri príjme',select(p.fuel_in,fuelName)],['Odovzdané doklady',yesNo(p.equipment_docs)],['Servisná knižka',yesNo(p.equipment_book)],['Rezerva / opravná sada',yesNo(p.equipment_spare)],['Ďalšia výbava',named(p.equipment_other)],['Vizuálny stav vozidla',select(p.visual_condition,visualName)],['Skúšobná jazda',select(p.allow_test_drive,driveName)]];
   const sections=[
    {title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields(j,c,v)},
    {title:'DÔVOD PRIJATIA / POŽIADAVKA ZÁKAZNÍKA',type:'note',body:snap.intake_reason||snap.customer_request||'—'},
    {title:'PRÍJEM VOZIDLA',type:'fields',fields:intake},
    {title:'POŠKODENIA A POZNÁMKY K STAVU',type:'note',body:named(p.damage_notes)}
   ];
   if(type==='handover'){
    sections.push({title:'ODOVZDANIE VOZIDLA',type:'fields',fields:[
     ['Tachometer pri odovzdaní',p.handover_km===null||p.handover_km===undefined||p.handover_km===''?'—':String(p.handover_km)+' km'],
     ['Stav vozidla pri odovzdaní',named(p.handover_condition)]]});
    sections.push({title:'VÝHRADY ZÁKAZNÍKA',type:'note',body:named(p.handover_objections)});
    if(arr.length)sections.push({title:'POTVRDENÝ ZÁKAZKOVÝ LIST',type:'table',headers:['Typ','Popis','Množstvo','Cena / MJ'],rows:arr.map(i=>[i.item_type==='part'?'Diel':'Práca',i.description,`${i.quantity} ${i.unit||'ks'}`,money(i.sale_unit_net)])});
   }
   const checksum=String(signature.snapshot_sha256||'').match(/.{1,16}/g)?.join(' ')||'';
   sections.push({title:'PODPIS ZÁKAZNÍKA – '+(type==='intake'?'PRIJATIE':'ODOVZDANIE'),type:'sign',
    labels:['Podpísané zákazníkom','Kontrolný odtlačok verzie (SHA-256)'],
    signatures:[signature,{signer_name:checksum}]});
   return print({title:type==='handover'?'ODOVZDÁVACÍ PROTOKOL + ZÁKAZKOVÝ LIST':'PRIJÍMACÍ PROTOKOL',subtitle:'Uložená podpísaná verzia – nemení sa dodatočnými úpravami',number:snap.job_number,sections});
  }
  if(type==='inspection'){
   return print({title:'PODPÍSANÁ OBHLIADKA',subtitle:'Uložená verzia dokumentu',number:snap.job_number,sections:[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields(j,c,v)},
     {title:'ZISTENIA',type:'table',headers:['Popis','Závažnosť'],rows:(snap.findings||[]).map(f=>[f.description,f.severity])},
     {title:'ZÁVER',type:'note',body:snap.recommendations||'—'},
     {title:'PODPIS ZÁKAZNÍKA',type:'sign',labels:['Podpis zákazníka','Kontrolný odtlačok'],signatures:[signature,{signer_name:signature.snapshot_sha256||''}]}]});
  }
  const sections=[{title:'VOZIDLO A ZÁKAZNÍK',type:'fields',fields:baseFields(j,c,v)},
    {title:'ROZSAH PRÁC A MATERIÁLU',type:'table',headers:['Typ','Názov','Množstvo','Cena za jednotku'],rows:arr.map(i=>[i.item_type==='part'?'Diel':'Práca',i.description,`${i.quantity} ${i.unit}`,money(i.sale_unit_net)])},
    {title:'ODPORÚČANIA / POZNÁMKY',type:'note',body:(snap.customer_notes||[]).join('\n')||'—'},
    {title:'PODPIS ZÁKAZNÍKA',type:'sign',labels:['Podpísané zákazníkom','Kontrolný odtlačok'],signatures:[signature,{signer_name:signature.snapshot_sha256||''}]}];
  return print({title:type==='quote'?'PODPÍSANÁ CENOVÁ PONUKA':'PODPÍSANÝ ZÁKAZKOVÝ LIST',subtitle:'Uložená verzia dokumentu',number:snap.job_number,sections});
 }
 window.TomiPDF=Object.freeze({print,printJob,printInspection,printEditable,printWorkflow,printExtra,printVersion,printLegacyHtml,printSigned,money,esc});
})();
