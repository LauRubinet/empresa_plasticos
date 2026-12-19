/* Plastiseal Industrial – lógica de la página */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=id=>PRODUCTS.find(p=>p.id===id);
const PEND='<span class="pend">Por confirmar</span>';
let toastT;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
function go(id){const el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});$('#nav').classList.remove('open');$('#burger').setAttribute('aria-expanded','false')}
window.PS={go,toast,byId};

/* ---- Reveal ---- */
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -30px 0px'}):null;
function reveal(root){$$('.reveal:not(.in)',root||document).forEach(el=>io?io.observe(el):el.classList.add('in'))}

/* ---- Cabecera ---- */
const hdr=$('#hdr');
let tick=false;
addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{hdr.classList.toggle('sc',scrollY>24);spy();tick=false})},{passive:true});
function spy(){let cur='';['inicio','nosotros','productos','servicios','visor3d','fichas','contacto'].forEach(id=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<innerHeight*.4)cur=id});$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.go===cur))}
$('#burger').addEventListener('click',e=>{const n=$('#nav');const o=n.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');
  if(g){e.preventDefault();go(g.dataset.go);return}
});

/* ---- Hero / marquee ---- */
(function(){
  const core=$('#heroCore');
  if(CONFIG.heroImg){core.innerHTML=`<img class="hero-img" src="${esc(CONFIG.heroImg)}" alt="Planta y productos de Plastiseal Industrial">`;$('#heroNote').textContent=''}
  else core.innerHTML=art('gasket','ptfe');
  const words=['PTFE','UHMWPE','Polietileno','Polipropileno','Vitón','Silicón','Neopreno','Nitrilo','Poliuretano','Acrílico','Policarbonato','PVC','O-rings','Retenes','Empaques'];
  const row=words.map(w=>`<span>${w}</span>`).join('');
  $('#marq').innerHTML=row+row;
  $('#yr').textContent=new Date().getFullYear();
})();

/* ---- Ventajas, servicios ---- */
const icon=d=>`<div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></div>`;
$('#adv').innerHTML=ADV.map((a,i)=>`<div class="c reveal" style="--i:${i}">${icon(a[2])}<h3>${a[0]}</h3><p>${a[1]}</p></div>`).join('');
$('#srv').innerHTML=SERV.map((s,i)=>`<div class="s reveal" style="--i:${i}">${icon(s[2])}<h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('');
$('#smat').innerHTML=SERV_MATS.map(m=>`<button data-mat="${m[1]}">${m[0]}</button>`).join('');

/* ---- Tarjetas ---- */
function card(p,i){
  return `<article class="card reveal" style="--i:${i%6}">
  <div class="art"><span class="tag">${esc(CATS[p.cat].n)}</span>${p.photo?`<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">`:art(p.art,p.mats[0])}
   <div class="ov"><b>Aplicaciones</b>${esc(p.apps)}</div></div>
  <div class="bd"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="mats">${p.mats.map(k=>`<span>${esc(MAT[k].s)}</span>`).join('')}</div></div>
  <div class="ft"><button class="btn btn-o btn-s" data-more="${p.id}">Conocer más</button><button class="btn btn-y btn-s" data-quote="${p.id}">Cotizar</button></div></article>`;
}
$('#feat').innerHTML=FEATURED.map(id=>byId(id)).filter(Boolean).map(card).join('');

/* ---- Catálogo ---- */
const CAT={tab:'todos',q:'',mat:'',limit:12};
function renderTabs(){
  const tabs=[['todos','Todos',PRODUCTS.length]].concat(Object.keys(CATS).map(k=>[k,CATS[k].n,PRODUCTS.filter(p=>p.cat===k).length]));
  $('#tabs').innerHTML=tabs.map(t=>`<button class="tab${CAT.tab===t[0]?' on':''}" role="tab" aria-selected="${CAT.tab===t[0]}" data-tab="${t[0]}">${t[1]}<small>${t[2]}</small></button>`).join('');
  const inTab=PRODUCTS.filter(p=>CAT.tab==='todos'||p.cat===CAT.tab);
  const ks=MAT_KEYS.filter(k=>inTab.some(p=>p.mats.includes(k)));
  $('#fchips').innerHTML=ks.map(k=>`<button class="fchip${CAT.mat===k?' on':''}" data-fm="${k}" aria-pressed="${CAT.mat===k}">${esc(MAT[k].s)}</button>`).join('');
}
function listCat(){
  const toks=norm(CAT.q).split(/\s+/).filter(Boolean);
  return PRODUCTS.filter(p=>(CAT.tab==='todos'||p.cat===CAT.tab)&&(!CAT.mat||p.mats.includes(CAT.mat))&&toks.every(t=>p.blob.includes(t)));
}
function renderCat(){
  renderTabs();
  const l=listCat(),shown=l.slice(0,CAT.limit);
  $('#grid').innerHTML=shown.length?shown.map(card).join(''):'<div class="empty">No encontramos productos con ese filtro. Prueba otro término o <a href="#cotizador" data-go="cotizador">solicita una cotización</a> de lo que necesitas.</div>';
  const m=$('#more');m.hidden=l.length<=CAT.limit;m.textContent=`Mostrar más productos (${l.length-shown.length})`;
  reveal($('#grid'));
}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;CAT.tab=b.dataset.tab;CAT.mat='';CAT.limit=12;renderCat()});
$('#fchips').addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(!b)return;CAT.mat=CAT.mat===b.dataset.fm?'':b.dataset.fm;CAT.limit=12;renderCat()});
$('#cq').addEventListener('input',e=>{CAT.q=e.target.value;CAT.limit=12;renderCat()});
$('#more').addEventListener('click',()=>{CAT.limit+=12;renderCat()});
function showCatalog(o){Object.assign(CAT,{tab:'todos',q:'',mat:'',limit:12},o||{});$('#cq').value=CAT.q;renderCat();go('productos')}

/* ---- Modal producto ---- */
const mod=$('#mod'),mbox=$('#mbox');let lastFocus=null;
function openProduct(id){
  const p=byId(id);if(!p)return;
  lastFocus=document.activeElement;
  const m3=(typeof MODELS3D!=='undefined')&&MODELS3D.find(m=>m.prod===id);
  mbox.innerHTML=`<button class="mx" data-close aria-label="Cerrar">✕</button>
  <div class="art">${p.photo?`<img src="${esc(p.photo)}" alt="${esc(p.name)}">`:art(p.art,p.mats[0])}</div>
  <div class="bd"><span class="eyebrow">${esc(CATS[p.cat].n)}</span><h3 id="mt">${esc(p.name)}</h3><p>${esc(p.desc)}</p>
  <h5>Aplicaciones industriales</h5><p>${esc(p.apps)}</p>
  <h5>Materiales</h5><div class="fchips">${p.mats.map(k=>`<button class="fchip" data-mat="${k}">${esc(MAT[k].n)}</button>`).join('')}</div>
  <h5>Datos técnicos</h5><p>Medidas, durezas, tolerancias y presentaciones: consultar con Plastiseal.</p>
  <div class="act"><button class="btn btn-y" data-quote="${p.id}">Solicitar cotización</button><button class="btn btn-o" data-mat="${p.mats[0]}">Ficha técnica</button>${m3?`<button class="btn btn-o" data-3d="${m3.id}">Ver en 3D</button>`:''}</div></div>`;
  mod.classList.add('on');document.body.style.overflow='hidden';
  $('.mx',mbox).focus();
}
function closeModal(){mod.classList.remove('on');document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
mod.addEventListener('click',e=>{if(e.target===mod||e.target.closest('[data-close]'))closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mod.classList.contains('on'))closeModal();closeRes();$('#cb').classList.remove('on')}});

/* ---- Delegación global ---- */
document.addEventListener('click',e=>{
  const mo=e.target.closest('[data-more]');if(mo){openProduct(mo.dataset.more);return}
  const q=e.target.closest('[data-quote]');if(q){if(mod.classList.contains('on')){mod.classList.remove('on');document.body.style.overflow=''}fillQuote({prod:q.dataset.quote});go('cotizador');return}
  const mt=e.target.closest('[data-mat]');if(mt){if(mod.classList.contains('on')){mod.classList.remove('on');document.body.style.overflow=''}renderFicha(mt.dataset.mat);go('fichas');return}
  const d3=e.target.closest('[data-3d]');if(d3){if(mod.classList.contains('on')){mod.classList.remove('on');document.body.style.overflow=''}go('visor3d');if(window.Viewer3D)window.Viewer3D.select(d3.dataset['3d']);return}
});

/* ---- Buscador ---- */
const qi=$('#q'),res=$('#res');
function search(q){
  const toks=norm(q).split(/\s+/).filter(Boolean);if(!toks.length)return[];
  return PRODUCTS.map(p=>{if(!toks.every(t=>p.blob.includes(t)))return null;const n=norm(p.name);let s=0;toks.forEach(t=>{if(n.includes(t))s+=3;else if(p.mats.some(k=>norm(MAT[k].n+MAT[k].al).includes(t)))s+=2;else s+=1});return{p,s}}).filter(Boolean).sort((a,b)=>b.s-a.s||a.p.i-b.p.i).map(x=>x.p);
}
const STOP=new Set(['necesito','quiero','busco','tienen','tiene','para','como','favor','hola','sobre','algo','unos','unas','estoy','buscando','requiero','ocupo','manejan','venden','informacion','cotizar','piezas','pieza']);
function searchLoose(q){
  const toks=norm(q).split(/[\s,.;:?!¿¡]+/).filter(t=>t.length>=3&&!STOP.has(t));if(!toks.length)return[];
  return PRODUCTS.map(p=>({p,s:toks.reduce((a,t)=>a+(p.blob.includes(t)?(norm(p.name).includes(t)?3:1):0),0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.p.i-b.p.i).map(x=>x.p);
}
window.PS.search=search;
function closeRes(){res.classList.remove('open')}
function renderRes(){
  const v=qi.value.trim();if(!v){closeRes();return}
  const l=search(v);
  res.innerHTML=l.length?l.slice(0,7).map(p=>`<button role="option" data-open="${p.id}"><span class="th">${art(p.art,p.mats[0])}</span><span><b>${esc(p.name)}</b><small>${esc(CATS[p.cat].n)} · ${p.mats.map(k=>MAT[k].s).join(', ')}</small></span></button>`).join('')+(l.length>7?`<button data-all="${esc(v)}"><b>Ver los ${l.length} resultados en el catálogo →</b></button>`:''):`<div class="none">Sin resultados para «${esc(v)}». <a href="#cotizador" data-go="cotizador" style="color:var(--y)">Solicita lo que necesitas</a>.</div>`;
  res.classList.add('open');
}
qi.addEventListener('input',renderRes);
qi.addEventListener('focus',renderRes);
qi.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const f=$('[data-open]',res);if(f)f.click();}if(e.key==='ArrowDown'){const f=$('button',res);if(f){e.preventDefault();f.focus()}}});
res.addEventListener('keydown',e=>{const bs=$$('button',res),i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'&&bs[i+1]){e.preventDefault();bs[i+1].focus()}if(e.key==='ArrowUp'){e.preventDefault();(bs[i-1]||qi).focus()}});
res.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){closeRes();openProduct(o.dataset.open);return}const a=e.target.closest('[data-all]');if(a){closeRes();showCatalog({q:a.dataset.all})}});
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))closeRes()});

/* ---- Nosotros, galería ---- */
(function(){
  const ph=[['plate','hdpe','Materiales y placas'],['cup','pu','Piezas terminadas'],['oring','fkm','Procesos de fabricación']];
  $('#mosaic').innerHTML=ph.map(x=>`<div class="ph">${art(x[0],x[1])}<span>Espacio para fotografía real · ${x[2]}</span></div>`).join('');
  const N=CONFIG.nosotros||{};
  $('#facts').innerHTML=[['Fundación',N.fundacion],['Certificaciones',N.certificaciones],['Instalaciones',N.instalaciones],['Clientes',N.clientes]].map(f=>`<div class="fact"><small>${f[0]}</small><b>${f[1]?esc(f[1]):'Por confirmar'}</b></div>`).join('');
  $('#car').innerHTML=CONFIG.galeria.map(g=>{
    let m;
    if(g.src&&g.tipo==='video')m=`<video src="${esc(g.src)}" controls muted playsinline preload="none"></video>`;
    else if(g.src)m=`<img src="${esc(g.src)}" alt="${esc(g.titulo)}" loading="lazy">`;
    else m=art(g.art||'plate',g.mat)+`<span class="cap2">Espacio para ${g.titulo.toLowerCase().includes('video')?'video':'fotografía'} real</span>`;
    return `<figure class="slide">${m}<h4>${esc(g.titulo)}</h4></figure>`;
  }).join('');
  const car=$('#car'),step=()=>(car.firstElementChild?car.firstElementChild.getBoundingClientRect().width+18:300);
  $('#cprev').onclick=()=>car.scrollBy({left:-step(),behavior:'smooth'});
  $('#cnext').onclick=()=>car.scrollBy({left:step(),behavior:'smooth'});
  car.addEventListener('keydown',e=>{if(e.key==='ArrowRight')car.scrollBy({left:step(),behavior:'smooth'});if(e.key==='ArrowLeft')car.scrollBy({left:-step(),behavior:'smooth'})});
})();

/* ---- Fichas técnicas ---- */
function renderFicha(k){
  if(!MAT[k])k='hdpe';
  const m=MAT[k];
  $('#flist').innerHTML=MAT_KEYS.map(x=>`<button class="${x===k?'on':''}" data-fk="${x}">${esc(MAT[x].s)}<small>${esc(MAT[x].n)}</small></button>`).join('');
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  const rel=PRODUCTS.filter(p=>p.mats.includes(k)).slice(0,8);
  const rows=[['Densidad'],['Dureza'],['Resistencia a la tracción'],['Resistencia al impacto / desgaste'],['Temperatura de trabajo'],['Tolerancias de fabricación']].map(r=>`<tr><td>${r[0]}</td><td>Consultar con Plastiseal</td></tr>`).join('')+`<tr><td>Color</td><td>${esc(m.col)}</td></tr>`;
  $('#fp').innerHTML=`<h3>${esc(m.s)}</h3><p class="sub">${esc(m.n)}</p>
  <div class="fg"><div class="fb"><h4>¿Qué es?</h4><p>${esc(m.que)}</p></div><div class="fb"><h4>¿Para qué sirve?</h4><p>${esc(m.sirve)}</p></div>
  <div class="fb"><h4>Características principales</h4><ul>${li(m.car)}</ul></div><div class="fb"><h4>Aplicaciones industriales</h4><ul>${li(m.apps)}</ul></div>
  <div class="fb w"><h4>Resistencia química y térmica</h4><p>${esc(m.res)}</p></div>
  <div class="fb w"><h4>Propiedades físicas, mecánicas y datos técnicos</h4><p style="margin-bottom:10px">Los valores dependen del grado y del proveedor. Para evitar datos incorrectos, no se publican cifras sin confirmación: solicita la ficha técnica oficial.</p><table><tbody>${rows}</tbody></table></div>
  <div class="fb w"><h4>Presentaciones disponibles</h4><p>${esc(m.pres)}</p></div></div>
  <div class="act"><button class="btn btn-y" data-fq="${k}">Solicitar ficha técnica</button><button class="btn btn-o" data-fp="${k}">Ver productos con ${esc(m.s)}</button></div>
  <div class="rel"><small style="color:#5b7566;font-weight:600">Productos relacionados:</small><br>${rel.map(p=>`<button class="fchip" data-more="${p.id}">${esc(p.name)}</button>`).join('')}</div>`;
}
$('#flist').addEventListener('click',e=>{const b=e.target.closest('[data-fk]');if(b)renderFicha(b.dataset.fk)});
$('#fp').addEventListener('click',e=>{
  const q=e.target.closest('[data-fq]');if(q){fillQuote({desc:'Solicito la ficha técnica oficial de: '+MAT[q.dataset.fq].n+'.'});go('cotizador');return}
  const p=e.target.closest('[data-fp]');if(p)showCatalog({mat:p.dataset.fp});
});

/* ---- Cotizador ---- */
const Q={items:[],files:[]};
const qcat=$('#q-cat'),qprod=$('#q-prod'),qmat=$('#q-mat');
Object.keys(CATS).forEach(k=>qcat.insertAdjacentHTML('beforeend',`<option value="${k}">${CATS[k].n}</option>`));
function fillProd(){const c=qcat.value;qprod.innerHTML='<option value="">'+(c?'Selecciona producto':'Selecciona categoría')+'</option>'+PRODUCTS.filter(p=>p.cat===c).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');fillMat()}
function fillMat(){
  const p=byId(qprod.value);
  const keys=p?p.mats:qcat.value==='acrilico'?['acr','pc']:qcat.value==='hules'?['nbr','fkm','vmq','cr','pu']:qcat.value==='plasticos'?['hdpe','uhmwpe','pp','pvc','ptfe']:MAT_KEYS;
  qmat.innerHTML='<option value="">Por definir / recomiéndenme</option>'+keys.map(k=>`<option value="${k}">${esc(MAT[k].n)}</option>`).join('');
}
qcat.addEventListener('change',fillProd);
qprod.addEventListener('change',fillMat);
function fillQuote(o){
  if(o.prod){const p=byId(o.prod);if(p){qcat.value=p.cat;fillProd();qprod.value=p.id;fillMat();if(p.mats.length===1)qmat.value=p.mats[0];toast('Producto agregado al cotizador: '+p.name)}}
  if(o.desc){const d=$('#q-d');d.value=(d.value?d.value+'\n':'')+o.desc}
}
window.PS.fillQuote=fillQuote;
function readItem(){
  const p=byId(qprod.value),desc=$('#q-d').value.trim();
  if(!p&&!desc&&!qcat.value)return null;
  if(!p&&!desc)return null;
  const u=$('#q-u').value,dims=[$('#q-l').value,$('#q-a').value,$('#q-e').value].map(s=>s.trim()).filter(Boolean);
  return{name:p?p.name:'(Producto por definir)',cat:qcat.value?CATS[qcat.value].n:'',mat:qmat.value?MAT[qmat.value].n:'Por definir',tipo:$('#q-tipo').value,
    med:dims.length?dims.join(' × ')+' '+u:'',cant:$('#q-c').value.trim()?$('#q-c').value.trim()+' '+$('#q-cu').value:'',desc};
}
function clearItem(){['q-l','q-a','q-e','q-c','q-d'].forEach(i=>$('#'+i).value='');qprod.value='';fillMat()}
function renderItems(){
  $('#qitems').innerHTML=Q.items.map((it,i)=>`<li><span><b>${esc(it.name)}</b><br><small class="em">${esc(it.mat)}${it.cant?' · '+esc(it.cant):''}</small></span><button data-rm="${i}" aria-label="Quitar">✕</button></li>`).join('');
  $('#qempty').style.display=Q.items.length?'none':'block';
}
$('#qitems').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){Q.items.splice(+b.dataset.rm,1);renderItems()}});
$('#q-add').addEventListener('click',()=>{const it=readItem();if(!it){$('#qerr').textContent='Selecciona un producto o describe lo que necesitas antes de agregarlo.';return}$('#qerr').textContent='';Q.items.push(it);clearItem();renderItems();toast('Producto agregado a la solicitud')});
renderItems();
function renderFiles(){
  $('#files').innerHTML=Q.files.map((f,i)=>`<li><span>📎 ${esc(f.name)} <small>(${(f.size/1024).toFixed(0)} KB)</small></span><button type="button" data-rf="${i}" aria-label="Quitar archivo">✕</button></li>`).join('');
}
function addFiles(list){
  Array.from(list).forEach(f=>{if(Q.files.length>=8){toast('Máximo 8 archivos');return}if(f.size>10*1024*1024){toast(f.name+' supera 10 MB');return}Q.files.push(f)});renderFiles();
}
$('#q-f').addEventListener('change',e=>{addFiles(e.target.files);e.target.value=''});
$('#files').addEventListener('click',e=>{const b=e.target.closest('[data-rf]');if(b){Q.files.splice(+b.dataset.rf,1);renderFiles()}});
const drop=$('#drop');
['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('ov')}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('ov')}));
drop.addEventListener('drop',e=>addFiles(e.dataTransfer.files));

function ref(){const d=new Date(),p=n=>String(n).padStart(2,'0');return 'SOL-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase()}
function buildText(items,c,files,refc){
  let t=`SOLICITUD DE COTIZACIÓN – ${CONFIG.empresa}\nReferencia: ${refc}\nFecha: ${new Date().toLocaleString('es-MX')}\n\nCONTACTO\nNombre: ${c.n}\n`+(c.emp?`Empresa: ${c.emp}\n`:'')+(c.m?`Correo: ${c.m}\n`:'')+(c.t?`Teléfono: ${c.t}\n`:'')+'\nPRODUCTOS\n';
  items.forEach((it,i)=>{t+=`${i+1}) ${it.name}${it.cat?' ('+it.cat+')':''}\n   Material: ${it.mat}\n   Tipo de fabricación: ${it.tipo}\n`+(it.med?`   Medidas: ${it.med}\n`:'')+(it.cant?`   Cantidad: ${it.cant}\n`:'')+(it.desc?`   Descripción: ${it.desc.replace(/\n/g,' ')}\n`:'')});
  if(files.length)t+='\nARCHIVOS (adjuntar al enviar):\n'+files.map(f=>'- '+f.name).join('\n')+'\n';
  return t;
}
function delivery(text,subject,outEl,files,meta){
  const wa=(CONFIG.whatsapp||'').replace(/\D/g,''),mail=CONFIG.correo;
  let h=`<div class="act"><button class="btn btn-g" data-copy>Copiar solicitud</button>`;
  if(wa)h+=`<a class="btn btn-y" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(text)}">Enviar por WhatsApp</a>`;
  if(mail)h+=`<a class="btn btn-o" href="mailto:${esc(mail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}">Enviar por correo</a>`;
  if(CONFIG.endpoint)h+=`<button class="btn btn-y" data-send>Enviar a Plastiseal</button>`;
  h+=`</div><p class="msg" data-msg>`+((wa||mail||CONFIG.endpoint)?'La solicitud aún no se ha enviado. Elige cómo enviarla.':'Aún no hay un destino de envío configurado (WhatsApp, correo o servidor). Copia la solicitud y envíala a Plastiseal por el medio que prefieras.')+(files&&files.length?' Los archivos adjuntos deben enviarse manualmente por WhatsApp o correo.':'')+'</p>';
  outEl.insertAdjacentHTML('beforeend',h);
  const msg=$('[data-msg]',outEl);
  $('[data-copy]',outEl).onclick=async()=>{try{await navigator.clipboard.writeText(text);msg.textContent='Solicitud copiada. Pégala en tu mensaje a Plastiseal.'}catch(e){const pre=$('pre',outEl);const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);msg.textContent='Texto seleccionado: cópialo manualmente (Ctrl/⌘+C).'}};
  const sb=$('[data-send]',outEl);
  if(sb)sb.onclick=async()=>{sb.disabled=true;msg.textContent='Enviando…';try{const fd=new FormData();fd.append('asunto',subject);fd.append('solicitud',text);Object.keys(meta||{}).forEach(k=>fd.append(k,meta[k]||''));(files||[]).forEach(f=>fd.append('archivos',f,f.name));const r=await fetch(CONFIG.endpoint,{method:'POST',body:fd});if(!r.ok)throw new Error(r.status);msg.textContent='✔ Solicitud enviada correctamente a Plastiseal.'}catch(e){sb.disabled=false;msg.textContent='No se pudo enviar al servidor. Copia la solicitud y envíala por otro medio.'}};
}
$('#qf').addEventListener('submit',e=>{
  e.preventDefault();
  const items=Q.items.slice(),cur=readItem();if(cur)items.push(cur);
  const c={n:$('#q-n').value.trim(),emp:$('#q-emp').value.trim(),m:$('#q-m').value.trim(),t:$('#q-t').value.trim()},er=$('#qerr');
  if(!items.length){er.textContent='Selecciona un producto o describe tu proyecto.';return}
  if(!c.n){er.textContent='Escribe tu nombre.';$('#q-n').focus();return}
  if(!c.m&&!c.t){er.textContent='Indica un correo o teléfono de contacto.';$('#q-m').focus();return}
  if(c.m&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.m)){er.textContent='El correo no parece válido.';$('#q-m').focus();return}
  er.textContent='';
  const rf=ref(),text=buildText(items,c,Q.files,rf),out=$('#out');
  out.innerHTML=`<h3>Solicitud lista · ${rf}</h3><p>Revisa el resumen. Esta es una solicitud de cotización: no incluye precios.</p><pre>${esc(text)}</pre>`;
  out.classList.add('on');
  delivery(text,'Solicitud de cotización '+rf,out,Q.files,{nombre:c.n,empresa:c.emp,correo:c.m,telefono:c.t,referencia:rf});
  out.scrollIntoView({behavior:'smooth',block:'center'});
});

/* ---- Contacto ---- */
(function(){
  const C=CONFIG,v=(x,l)=>x?esc(x):PEND;
  $('#cinfo').innerHTML=`<div><small>Ubicación</small><span>${v(C.direccion)}</span></div><div><small>Teléfono</small><span>${v(C.telefono)}</span></div><div><small>Correo</small><span>${v(C.correo)}</span></div><div><small>Horarios</small><span>${v(C.horario)}</span></div><div style="grid-column:1/-1"><small>WhatsApp</small><span>${C.whatsapp?esc(C.whatsapp)+' · <a href="https://wa.me/'+C.whatsapp.replace(/\D/g,'')+'" target="_blank" rel="noopener" style="color:var(--y)">Abrir chat</a>':PEND}</span></div>`;
  const pin='<svg class="pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>';
  if(C.direccion){const q=encodeURIComponent(C.direccion);$('#map').style.padding='0';$('#map').innerHTML=`<iframe title="Mapa de ubicación" src="https://maps.google.com/maps?q=${q}&output=embed" style="position:relative;border:0;width:100%;height:100%;min-height:300px" loading="lazy"></iframe>`;
    $('#cinfo').insertAdjacentHTML('afterend',`<p style="margin-bottom:14px"><a class="btn btn-o btn-s" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Abrir en Google Maps</a></p>`)}
  else $('#map').innerHTML=`<div>${pin}<h3 style="font-size:24px;text-transform:uppercase;margin-top:6px">Mapa interactivo</h3><p>Se activará al registrar la dirección oficial de Plastiseal en <code>CONFIG.direccion</code>.</p></div>`;
})();
$('#cf').addEventListener('submit',e=>{
  e.preventDefault();
  const n=$('#c-n').value.trim(),m=$('#c-m').value.trim(),d=$('#c-d').value.trim(),er=$('#cerr'),out=$('#cout');
  if(!n||!m||!d){er.textContent='Completa nombre, medio de contacto y mensaje.';return}
  er.textContent='';
  const text=`MENSAJE DE CONTACTO – ${CONFIG.empresa}\nNombre: ${n}\nContacto: ${m}\n\n${d}\n`;
  out.innerHTML=`<pre>${esc(text)}</pre>`;out.classList.add('on');
  delivery(text,'Mensaje de contacto – '+n,out,[],{nombre:n,contacto:m});
});

/* ---- Bienvenida ---- */
(function(){
  const wl=$('#wl');let seen=false;
  try{seen=sessionStorage.getItem('ps_welcome')==='1'}catch(e){}
  const hide=()=>wl.classList.remove('on');
  $('#wlx').onclick=hide;
  if(seen)return;
  setTimeout(()=>{wl.classList.add('on');try{sessionStorage.setItem('ps_welcome','1')}catch(e){};setTimeout(hide,3000)},900);
})();

/* ---- Chatbot (respuestas predefinidas) ---- */
(function(){
  const box=$('#cb'),msgs=$('#msgs'),inp=$('#cbi');let awaiting=false,started=false;
  const add=(h,cls)=>{const d=document.createElement('div');d.className='m '+cls;d.innerHTML=h;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d};
  const chips=a=>'<div class="qr">'+a.map(c=>`<button data-act="${esc(c[1])}">${esc(c[0])}</button>`).join('')+'</div>';
  const MAIN=[['Ver categorías','cats'],['Iniciar cotización','quote'],['Identificar material','mats'],['Vista 3D','3d'],['Contacto','contact']];
  const AL={uhmwpe:['uhmw','ultra alto','sufridera'],hdpe:['hdpe','alta densidad','polietileno'],pp:['polipropileno'],pvc:['pvc'],ptfe:['ptfe','teflon'],acr:['acrilico'],pc:['policarbonato'],nbr:['nitrilo','nbr','buna'],fkm:['viton','fkm'],vmq:['silicon','vmq'],cr:['neopreno'],pu:['poliuretano','uretano']};
  function matIn(t){for(const k of Object.keys(AL))if(AL[k].some(a=>t.includes(a)))return k;return null}
  function open(){box.classList.add('on');if(!started){started=true;add('¡Hola! Soy el asistente de Plastiseal. Respondo con información predefinida (no soy inteligencia artificial). Puedo ayudarte a encontrar productos, conocer categorías, identificar materiales o iniciar una cotización.'+chips(MAIN),'b')}setTimeout(()=>inp.focus(),50)}
  $('#cbf').onclick=()=>box.classList.contains('on')?box.classList.remove('on'):open();
  $('#cbx').onclick=()=>box.classList.remove('on');
  window.PS.openChat=open;
  function act(a){
    const [k,v]=a.split(':');
    if(k==='cats'){bot('Manejamos tres categorías:<br>• <b>Plásticos</b>: placas, perfiles, PTFE y plásticos de ingeniería.<br>• <b>Acrílico y policarbonato</b>: exhibidores, guardas, mamparas y más.<br>• <b>Hules y empaques</b>: o-rings, retenes, sellos hidráulicos y neumáticos, etc.',[['Plásticos','tab:plasticos'],['Acrílico y policarbonato','tab:acrilico'],['Hules y empaques','tab:hules']])}
    else if(k==='tab'){showCatalog({tab:v});bot('Te llevé al catálogo de <b>'+CATS[v].n+'</b>. ¿Buscas algo en particular? Escríbeme el nombre o la aplicación.',[['Cotizar','quote'],['Otra categoría','cats']])}
    else if(k==='quote'){awaiting=true;bot('Con gusto. ¿Qué producto o pieza necesitas? Escríbelo (ej. «o-ring», «placa UHMWPE», «mampara») o cuéntame tu proyecto.')}
    else if(k==='mats'){bot('Elige un material para ver para qué sirve:',['PTFE','UHMWPE','Vitón','Nitrilo','Silicón','Poliuretano','Acrílico','Policarbonato'].map(x=>[x,'mat:'+matIn(norm(x))]))}
    else if(k==='mat'){const m=MAT[v];bot(`<b>${esc(m.n)}</b><br>${esc(m.que)} ${esc(m.sirve)}`,[['Ver ficha técnica','ficha:'+v],['Ver productos','prods:'+v],['Cotizar','quote']])}
    else if(k==='ficha'){renderFicha(v);go('fichas');bot('Abrí la ficha de <b>'+MAT[v].s+'</b>. Los valores numéricos se confirman con Plastiseal.')}
    else if(k==='prods'){showCatalog({mat:v});bot('Filtré el catálogo por <b>'+MAT[v].s+'</b>.')}
    else if(k==='prod'){openProduct(v);bot('Te muestro el detalle. ¿Quieres cotizarlo?',[['Cotizar','cq:'+v]])}
    else if(k==='cq'){fillQuote({prod:v});go('cotizador');bot('Listo, llené el cotizador con ese producto. Agrega medidas, cantidad y tus datos.')}
    else if(k==='3d'){go('visor3d');bot('Aquí puedes girar y acercar modelos 3D demostrativos de placas, perfiles, o-rings, sellos y más.')}
    else if(k==='contact'){const C=CONFIG,l=x=>x||'por confirmar';bot(`Datos de contacto:<br>• Teléfono: ${esc(l(C.telefono))}<br>• Correo: ${esc(l(C.correo))}<br>• Dirección: ${esc(l(C.direccion))}<br>• Horario: ${esc(l(C.horario))}`+(C.telefono||C.correo?'':'<br><small>La empresa aún no ha capturado sus datos oficiales.</small>'),[['Ir a contacto','gocontact'],['Cotizar','quote']])}
    else if(k==='gocontact'){go('contacto')}
  }
  function bot(h,c){setTimeout(()=>add(h+(c?chips(c):''),'b'),250)}
  msgs.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;add(esc(b.textContent),'u');act(b.dataset.act)});
  $('#cbform').addEventListener('submit',e=>{
    e.preventDefault();const raw=inp.value.trim();if(!raw)return;inp.value='';add(esc(raw),'u');
    const t=norm(raw);let found=search(raw);if(!found.length)found=searchLoose(raw);
    if(awaiting){awaiting=false;if(found.length){fillQuote({prod:found[0].id});bot('Preparé el cotizador con <b>'+esc(found[0].name)+'</b>. Completa medidas, cantidad y tus datos.');}else{fillQuote({desc:raw});bot('Anoté tu descripción en el cotizador. Completa los demás datos y genera la solicitud.')}go('cotizador');return}
    if(/^(hola|buenas|buen dia|buenos|hey|que tal)/.test(t))return bot('¡Hola! ¿En qué te ayudo?',MAIN);
    if(/gracias|adios|hasta luego/.test(t))return bot('¡A tus órdenes! Si necesitas algo más, aquí estoy.');
    if(/cotiz|presupuesto/.test(t))return act('quote');
    if(/precio|costo|cuanto cuesta|cuanto vale/.test(t))return bot('No manejo precios en línea: cada pieza depende de material, medidas y cantidad. Genera una solicitud y el equipo de Plastiseal te hará una cotización sin compromiso.',[['Iniciar cotización','quote']]);
    if(/contacto|telefono|correo|whatsapp|ubicacion|direccion|donde estan|horario/.test(t))return act('contact');
    if(/3d|tridimension/.test(t))return act('3d');
    if(/ficha|tecnic/.test(t)){const k=matIn(t);if(k)return act('ficha:'+k);return act('mats')}
    if(/categoria|catalogo|que (venden|manejan|ofrecen|productos)/.test(t))return act('cats');
    if(/medida|dibujo|muestra|plano|sobre diseno|fabric/.test(t)&&!found.length)return bot('Fabricamos según muestra o dibujo. En el cotizador puedes adjuntar fotografías, croquis o planos y describir tu proyecto.',[['Iniciar cotización','quote']]);
    const k=matIn(t);
    if(k&&(/que es|para que|sirve|aplicacion|material|resiste/.test(t)||!found.length))return act('mat:'+k);
    if(/material|identificar/.test(t))return act('mats');
    if(/aplicacion/.test(t)&&found.length===0)return bot('Cuéntame la aplicación (ej. «sello para cilindro hidráulico», «guarda para transportador») y te sugiero productos.');
    if(found.length)return bot('Encontré estos productos:',found.slice(0,5).map(p=>[p.name,'prod:'+p.id]).concat([['Cotizar','quote']]));
    bot('No encontré una coincidencia exacta. Prueba con el nombre del material (PTFE, vitón…) o del producto (o-ring, mampara…). También puedes enviarnos tu proyecto en una cotización.',MAIN);
  });
})();

/* ---- Inicio ---- */
renderCat();renderFicha('ptfe');reveal();spy();
})();
