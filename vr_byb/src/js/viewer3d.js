/* Visor 3D demostrativo (Three.js). Se carga bajo demanda cuando la sección está cerca de la pantalla. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const COL={hdpe:0xe9efea,uhmwpe:0xe9dfb8,pp:0xe8cf5f,pvc:0x9fb0bb,ptfe:0xf7f7f3,acr:0xbfeaf5,pc:0xc9dcf5,nbr:0x2c332e,fkm:0x232b26,vmq:0xe08a2e,cr:0x30404e,pu:0xf0b81d};
let T=null,renderer,scene,camera,mesh,grid,canvas,loaded=false,loading=false,visible=false,raf=0;
const S={theta:.8,phi:1.05,r:5.2,spin:true,wire:false,cur:null,tt:.8,tp:1.05,tr:5.2};
const list=$('#mlist'),info=$('#info3');

list.innerHTML=MODELS3D.map(m=>`<button data-m="${m.id}">${m.n}</button>`).join('');
list.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)select(b.dataset.m)});

function matMesh(geo,key,o){
  const c=COL[key]||0xcccccc,glass=key==='acr'||key==='pc',rub=['nbr','fkm','vmq','cr','pu'].includes(key);
  return new T.Mesh(geo,new T.MeshStandardMaterial(Object.assign({color:c,roughness:glass?.15:rub?.85:.5,metalness:glass?0:.05,transparent:glass,opacity:glass?.38:1,side:T.DoubleSide,depthWrite:!glass},o||{})));
}
function edges(m,col){const l=new T.LineSegments(new T.EdgesGeometry(m.geometry,25),new T.LineBasicMaterial({color:col||0x113322,transparent:true,opacity:.55}));m.add(l);return m}
function lathe(pts,seg){return new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||64)}
function shapeExtrude(shape,depth){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);return g}
function poly(pts){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();return s}

const BUILD={
  placa:()=>edges(matMesh(new T.BoxGeometry(2.8,.34,1.8),'hdpe')),
  uhmw:()=>{const s=poly([[-1.4,-.9],[1.4,-.9],[1.4,.9],[-1.4,.9]]);[[-1,-.55],[1,-.55],[-1,.55],[1,.55],[0,0]].forEach(p=>{const h=new T.Path();h.absarc(p[0],p[1],.14,0,Math.PI*2,true);s.holes.push(h)});const g=shapeExtrude(s,.3);g.rotateX(-Math.PI/2);return edges(matMesh(g,'uhmwpe'))},
  barra:()=>{const m=matMesh(new T.CylinderGeometry(.55,.55,3,48),'ptfe');m.rotation.z=Math.PI/2;return m},
  perfilu:()=>{const g=shapeExtrude(poly([[-.8,-.6],[-.5,-.6],[-.5,.3],[.5,.3],[.5,-.6],[.8,-.6],[.8,.6],[-.8,.6]]),2.8);g.rotateY(Math.PI/2);return edges(matMesh(g,'pp'))},
  perfilt:()=>{const g=shapeExtrude(poly([[-1,-.35],[1,-.35],[1,-.05],[.35,-.05],[.35,.6],[-.35,.6],[-.35,-.05],[-1,-.05]]),2.8);g.rotateY(Math.PI/2);return edges(matMesh(g,'uhmwpe'))},
  empaque:()=>{const s=new T.Shape();s.absarc(0,0,1.4,0,Math.PI*2,false);const h=new T.Path();h.absarc(0,0,.75,0,Math.PI*2,true);s.holes.push(h);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=new T.Path();b.absarc(Math.cos(a)*1.08,Math.sin(a)*1.08,.09,0,Math.PI*2,true);s.holes.push(b)}const g=new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:48});g.translate(0,0,-.04);g.rotateX(-Math.PI/2);return matMesh(g,'ptfe')},
  oring:()=>{const m=matMesh(new T.TorusGeometry(1.1,.22,32,96),'fkm');m.rotation.x=Math.PI/2;return m},
  vring:()=>{const g=lathe([[.7,0],[1.2,0],[1.2,.2],[.95,.2],[1.5,.85],[1.4,.92],[.85,.3],[.7,.3],[.7,0]]);const m=matMesh(g,'nbr');m.position.y=-.4;return m},
  copa:()=>{const g=lathe([[.45,0],[1.15,0],[1.15,1.1],[1.02,1.1],[1.02,.2],[.7,.2],[.7,1.1],[.57,1.1],[.57,.2],[.45,.2],[.45,0]]);const m=matMesh(g,'pu');m.position.y=-.55;return m},
  fuelle:()=>{const o=[],i=[];for(let k=0;k<=8;k++){const r=k%2?.62:1.05,y=k*.3;o.push([r,y]);i.push([r-.07,y])}const g=lathe(o.concat(i.reverse()).concat([o[0]]));const m=matMesh(g,'cr');m.position.y=-1.2;return m},
  rodillo:()=>{const grp=new T.Group();const r=matMesh(new T.CylinderGeometry(.9,.9,2,64),'pu');r.rotation.z=Math.PI/2;const sh=new T.Mesh(new T.CylinderGeometry(.28,.28,3.2,32),new T.MeshStandardMaterial({color:0xb8c2c8,metalness:.85,roughness:.3}));sh.rotation.z=Math.PI/2;grp.add(r,sh);return grp},
  caja:()=>edges(matMesh(new T.BoxGeometry(1.8,1.3,1.4),'acr'),0xffffff),
  guarda:()=>{const s=poly([[-1.5,-.9],[1.5,-.9],[1.5,.9],[-1.5,.9]]);[[-1.2,-.65],[1.2,-.65],[-1.2,.65],[1.2,.65]].forEach(p=>{const h=new T.Path();h.absarc(p[0],p[1],.1,0,Math.PI*2,true);s.holes.push(h)});const g=shapeExtrude(s,.12);return edges(matMesh(g,'pc'),0xffffff)}
};

function load(){
  if(loaded||loading)return;loading=true;
  const sc=document.createElement('script');
  sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  sc.onload=()=>{T=window.THREE;try{init();loaded=true;select(window.__pending||'oring')}catch(e){fail()}};
  sc.onerror=fail;
  document.head.appendChild(sc);
}
function fail(){$('#fb3').style.display='grid';$('#sbar').style.display='none';info.innerHTML='<h3>Visor no disponible</h3><p>No se pudo cargar la librería 3D. Revisa tu conexión y recarga la página.</p>'}
function init(){
  canvas=$('#cv3');
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  scene=new T.Scene();
  camera=new T.PerspectiveCamera(40,1,.1,100);
  scene.add(new T.HemisphereLight(0xffffff,0x1d4a30,.9));
  const d=new T.DirectionalLight(0xffffff,1.1);d.position.set(4,6,5);scene.add(d);
  const d2=new T.DirectionalLight(0xffd36a,.5);d2.position.set(-5,2,-4);scene.add(d2);
  grid=new T.GridHelper(8,16,0x2fae5d,0x1d5a3a);grid.position.y=-1.5;grid.visible=false;scene.add(grid);
  resize();new ResizeObserver(resize).observe($('#stage'));
  bindControls();
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!raf)loop()},{threshold:0}).observe($('#stage'));
  visible=true;loop();
}
function resize(){const r=$('#stage').getBoundingClientRect();if(!renderer||!r.width)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}
function select(id){
  const m=MODELS3D.find(x=>x.id===id);if(!m)return;
  S.cur=m;
  if(!loaded){load();window.__pending=id;return}
  if(mesh){scene.remove(mesh);mesh.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  mesh=BUILD[id]();
  const box=new T.Box3().setFromObject(mesh),size=new T.Vector3();box.getSize(size);const c=new T.Vector3();box.getCenter(c);
  const k=2.8/Math.max(size.x,size.y,size.z);mesh.scale.setScalar(k);
  mesh.position.sub(c.multiplyScalar(k));
  grid.position.y=-size.y*k/2-.05;
  applyWire();scene.add(mesh);view('iso');
  document.querySelectorAll('#mlist button').forEach(b=>b.classList.toggle('on',b.dataset.m===id));
  const mt=MAT[m.mat];
  info.innerHTML=`<h3>${m.n}</h3><p>${m.d}</p><div class="warn">Modelo demostrativo. No representa las dimensiones exactas de un producto comercial.</div>
  <b style="font-family:var(--hd);letter-spacing:.1em;text-transform:uppercase;font-size:15px;color:#fff">Material representado: ${mt.s}</b>
  <ul style="margin-top:6px">${mt.car.slice(0,3).map(x=>`<li>${x}</li>`).join('')}</ul>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-y btn-s" data-quote="${m.prod}">Cotizar</button><button class="btn btn-o btn-s" data-mat="${m.mat}">Ficha técnica</button><button class="btn btn-o btn-s" data-more="${m.prod}">Ver producto</button></div>`;
}
function applyWire(){if(!mesh)return;mesh.traverse(o=>{if(o.material&&!o.isLineSegments)o.material.wireframe=S.wire})}
function view(v){
  const P={iso:[.8,1.05],front:[0,Math.PI/2],top:[0,.08],side:[Math.PI/2,Math.PI/2]}[v];
  S.tt=P[0];S.tp=P[1];S.tr=5.2;if(v!=='iso')S.spin=false;syncBtn();
}
function syncBtn(){document.querySelectorAll('#sbar [data-a]').forEach(b=>{if(b.dataset.a==='spin')b.classList.toggle('on',S.spin);if(b.dataset.a==='wire')b.classList.toggle('on',S.wire);if(b.dataset.a==='grid')b.classList.toggle('on',grid&&grid.visible)})}
function bindControls(){
  const ptr=new Map();let pd=0;
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});S.spin=false;syncBtn();if(ptr.size===2){const a=[...ptr.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}});
  canvas.addEventListener('pointermove',e=>{
    const p=ptr.get(e.pointerId);if(!p)return;
    if(ptr.size===1){S.tt-=(e.clientX-p.x)*.008;S.tp=Math.min(Math.PI-.05,Math.max(.05,S.tp-(e.clientY-p.y)*.008));S.theta=S.tt;S.phi=S.tp}
    p.x=e.clientX;p.y=e.clientY;
    if(ptr.size===2){const a=[...ptr.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);S.tr=Math.min(11,Math.max(2.6,S.tr*(pd/d)));S.r=S.tr;pd=d}
  });
  const up=e=>{ptr.delete(e.pointerId)};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('wheel',e=>{e.preventDefault();S.tr=Math.min(11,Math.max(2.6,S.tr*(1+e.deltaY*.0012)))},{passive:false});
  $('#sbar').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.v)view(b.dataset.v);
    const a=b.dataset.a;
    if(a==='zin')S.tr=Math.max(2.6,S.tr*.8);
    if(a==='zout')S.tr=Math.min(11,S.tr*1.25);
    if(a==='spin')S.spin=!S.spin;
    if(a==='wire'){S.wire=!S.wire;applyWire()}
    if(a==='grid')grid.visible=!grid.visible;
    syncBtn();
  });
}
function loop(){
  raf=0;if(!visible||!renderer)return;
  if(S.spin)S.tt+=.006;
  S.theta+=(S.tt-S.theta)*.12;S.phi+=(S.tp-S.phi)*.12;S.r+=(S.tr-S.r)*.12;
  const sp=Math.sin(S.phi);
  camera.position.set(S.r*sp*Math.sin(S.theta),S.r*Math.cos(S.phi),S.r*sp*Math.cos(S.theta));
  camera.lookAt(0,0,0);
  renderer.render(scene,camera);
  raf=requestAnimationFrame(loop);
}
// Carga diferida
const stage=$('#stage');
if('IntersectionObserver' in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();load()}},{rootMargin:'600px'});o.observe(stage)}else load();
list.firstElementChild.classList.add('on');
info.innerHTML='<h3>Cargando visor…</h3><p>Preparando el modelo 3D.</p>';
window.Viewer3D={select:id=>{select(id)}};
// aplicar selección pendiente tras cargar
})();
