/* Ilustraciones técnicas demostrativas (SVG). Reemplazar por fotografías reales de producto cuando estén disponibles. */
const PAL = {
  hdpe:['#f4f7f4','#cdd8d0','#a3b2a8'], uhmwpe:['#f6efd6','#d9cc9a','#b3a574'], pp:['#f3e08a','#d9bd45','#a98f23'],
  pvc:['#c9d5dd','#8fa0ac','#677985'], ptfe:['#ffffff','#e4eae6','#bcc8c0'],
  acr:['rgba(205,246,255,.62)','rgba(160,226,246,.36)','rgba(110,196,226,.5)'], pc:['rgba(225,238,255,.62)','rgba(180,206,242,.36)','rgba(140,170,222,.5)'],
  nbr:['#6a756e','#38413b','#1d241f'], fkm:['#5b6a60','#2e3a32','#18201b'], vmq:['#f4b15a','#dd8a2e','#a95f15'],
  cr:['#5c6e80','#334250','#1c2732'], pu:['#ffd24d','#e6ab00','#a87b00']
};
const METAL = ['#dfe6ea','#a8b4bb','#6e7b83'];
function _box(x,y,w,h,d,c,st){
  const dx=d*.8,dy=d*.5,s=`stroke="${st||'rgba(0,0,0,.18)'}" stroke-width=".8"`;
  return `<polygon points="${x},${y-h} ${x+w},${y-h} ${x+w+dx},${y-h-dy} ${x+dx},${y-h-dy}" fill="${c[0]}" ${s}/>`+
   `<rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${c[1]}" ${s}/>`+
   `<polygon points="${x+w},${y-h} ${x+w+dx},${y-h-dy} ${x+w+dx},${y-dy} ${x+w},${y}" fill="${c[2]}" ${s}/>`;
}
function _cyl(cx,cy,rx,ry,h,c){
  return `<path d="M${cx-rx},${cy} v${h} a${rx},${ry} 0 0 0 ${2*rx},0 v${-h}" fill="${c[1]}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c[0]}"/>`;
}
function _hcyl(x,cy,w,r,c){
  return `<rect x="${x}" y="${cy-r}" width="${w}" height="${2*r}" fill="${c[1]}"/><ellipse cx="${x}" cy="${cy}" rx="${r*.45}" ry="${r}" fill="${c[2]}"/><ellipse cx="${x+w}" cy="${cy}" rx="${r*.45}" ry="${r}" fill="${c[0]}"/><rect x="${x}" y="${cy-r}" width="${w}" height="${r*.5}" fill="rgba(255,255,255,.14)"/>`;
}
function _ring(cx,cy,rx,ry,hrx,hry,th,c){
  return `<ellipse cx="${cx}" cy="${cy+th}" rx="${rx}" ry="${ry}" fill="${c[2]}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c[0]}"/><ellipse cx="${cx}" cy="${cy}" rx="${hrx}" ry="${hry}" fill="#0a1a12" opacity=".9"/><ellipse cx="${cx}" cy="${cy+1.5}" rx="${hrx}" ry="${hry}" fill="none" stroke="${c[1]}" stroke-width="2"/>`;
}
function _ext(d,c,n){ // extrusión simulada de un perfil: capas desplazadas
  let o='';for(let i=n;i>=0;i--){const k=i/n;o+=`<path d="${d}" transform="translate(${k*46},${-k*26})" fill="${i==0?c[0]:i==n?c[2]:c[1]}" stroke="rgba(0,0,0,.2)" stroke-width=".7"/>`}return o;
}
function art(t,m){
  const c=PAL[m]||PAL.hdpe; let g='';
  switch(t){
  case 'plate': g=_box(34,112,100,14,58,c)+_box(34,96,100,14,58,c)+_box(34,80,100,14,58,c);break;
  case 'rod': g=_hcyl(24,58,128,13,c)+_hcyl(34,96,128,19,c);break;
  case 'profile': g='<g transform="translate(18,34)">'+_ext('M20,70 h14 v-34 h40 v34 h14 v-52 h-68z',c,7)+'</g>';break;
  case 'conv': g='<g transform="translate(10,38)">'+_ext('M10,78 h104 v-12 h-38 v-26 h-28 v26 h-38z',c,7)+'</g>';break;
  case 'wear': g=_box(16,108,150,8,34,c)+_box(16,92,150,8,34,c)+`<circle cx="60" cy="97" r="2.4" fill="#0a1a12"/><circle cx="110" cy="97" r="2.4" fill="#0a1a12"/>`;break;
  case 'gasket': g=_ring(100,72,66,32,34,16,9,c)+[[-.8,-.5],[.8,-.5],[-.8,.5],[.8,.5]].map(p=>`<ellipse cx="${100+p[0]*50}" cy="${72+p[1]*24}" rx="5" ry="2.6" fill="#0a1a12"/>`).join('');break;
  case 'resin': g=[[60,92],[84,100],[110,94],[136,98],[72,76],[98,80],[124,76],[148,82],[86,60],[112,58],[134,62],[100,42],[120,44]].map((p,i)=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="12" ry="8" fill="${c[i%2?0:1]}" stroke="rgba(0,0,0,.2)"/>`).join('');break;
  case 'oring': g=`<ellipse cx="100" cy="80" rx="58" ry="32" fill="none" stroke="${c[2]}" stroke-width="22"/><ellipse cx="100" cy="76" rx="58" ry="32" fill="none" stroke="${c[1]}" stroke-width="20"/><ellipse cx="100" cy="72" rx="58" ry="32" fill="none" stroke="${c[0]}" stroke-width="5" opacity=".55"/>`;break;
  case 'quad': g=_ring(100,72,60,32,38,19,12,c)+`<ellipse cx="100" cy="72" rx="49" ry="25.5" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"/>`;break;
  case 'backup': g=_ring(100,72,62,34,50,26,4,c);break;
  case 'vring': g=_ring(100,80,58,28,38,16,8,c)+`<path d="M42,80 Q64,34 100,34 Q136,34 158,80 L146,80 Q126,48 100,48 Q74,48 54,80Z" fill="${c[0]}" stroke="rgba(0,0,0,.2)"/>`;break;
  case 'chevron': g=[2,1,0].map(i=>`<path d="M26,${40+i*22} L63,${70+i*22} L100,${40+i*22} L137,${70+i*22} L174,${40+i*22} L174,${54+i*22} L137,${84+i*22} L100,${54+i*22} L63,${84+i*22} L26,${54+i*22}Z" fill="${c[i%2?1:0]}" stroke="rgba(0,0,0,.25)"/>`).join('');break;
  case 'cup': g=_cyl(100,44,50,17,58,c)+`<ellipse cx="100" cy="44" rx="34" ry="11" fill="#0a1a12" opacity=".9"/><ellipse cx="100" cy="46" rx="34" ry="11" fill="none" stroke="${c[0]}" stroke-width="3"/>`;break;
  case 'polipack': g=[0,1,2].map(i=>_cyl(100,34+i*26,50,16,16,c)+`<ellipse cx="100" cy="${34+i*26}" rx="30" ry="9" fill="#0a1a12" opacity=".85"/>`).join('');break;
  case 'lip': g=_cyl(100,46,52,18,40,c)+`<ellipse cx="100" cy="46" rx="36" ry="12" fill="#0a1a12" opacity=".9"/><ellipse cx="100" cy="46" rx="42" ry="14" fill="none" stroke="${METAL[0]}" stroke-width="3"/>`;break;
  case 'wiper': g=_ring(100,72,64,32,40,18,7,c)+`<ellipse cx="100" cy="72" rx="46" ry="21" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2"/>`;break;
  case 'piston': g=_cyl(100,30,32,11,84,METAL)+[44,70].map(y=>`<ellipse cx="100" cy="${y+10}" rx="38" ry="13" fill="none" stroke="${c[1]}" stroke-width="9"/><ellipse cx="100" cy="${y+8}" rx="38" ry="13" fill="none" stroke="${c[0]}" stroke-width="2.5" opacity=".6"/>`).join('');break;
  case 'bellow': g=[0,1,2,3,4,5].reverse().map(i=>`<ellipse cx="100" cy="${28+i*18}" rx="${i%2?36:52}" ry="${i%2?10:15}" fill="${c[i%2?2:1]}" stroke="rgba(0,0,0,.25)"/>`).join('')+`<ellipse cx="100" cy="28" rx="30" ry="8" fill="#0a1a12" opacity=".85"/>`;break;
  case 'grommet': g=_ring(100,86,56,20,24,8,6,c)+_cyl(100,52,34,12,30,c)+`<ellipse cx="100" cy="52" rx="20" ry="7" fill="#0a1a12" opacity=".9"/>`;break;
  case 'coupling': g=_hcyl(30,70,130,30,c)+`<rect x="82" y="40" width="10" height="60" fill="rgba(0,0,0,.25)"/><rect x="118" y="40" width="10" height="60" fill="rgba(0,0,0,.25)"/>`+_hcyl(14,70,22,11,METAL)+_hcyl(164,70,22,11,METAL);break;
  case 'mount': g=_box(56,114,88,6,44,METAL)+_cyl(100,80,32,11,26,c)+_box(56,62,88,6,44,METAL);break;
  case 'joint': g=_box(30,108,110,7,66,c)+`<polygon points="62,98 112,98 136,80 86,80" fill="#0a1a12" opacity=".9"/>`+[[44,100],[128,100],[78,72],[162,72]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="4" ry="2" fill="#0a1a12"/>`).join('');break;
  case 'support': g='<g transform="translate(14,30)">'+_ext('M30,82 v-64 h24 v40 h60 v24z',c,6)+'</g>';break;
  case 'extruded': g='<g transform="translate(16,34)">'+_ext('M26,70 v-30 q0,-20 24,-20 h26 q24,0 24,20 v30z M42,66 v-22 q0,-8 12,-8 h18 q12,0 12,8 v22z',c,7).replace(/<path /g,'<path fill-rule="evenodd" ')+'</g>';break;
  case 'sheet': g=_box(26,108,112,4,70,c)+_box(26,100,112,4,70,[c[1],c[2],c[2]])+`<path d="M138,96 q22,-12 30,-40 q6,-18 -10,-18" fill="none" stroke="${c[1]}" stroke-width="6" stroke-linecap="round"/>`;break;
  case 'autoclave': g=_ring(100,72,66,32,44,21,8,c)+`<rect x="150" y="56" width="26" height="12" rx="3" fill="${c[1]}"/>`;break;
  case 'suction': g=`<ellipse cx="100" cy="102" rx="58" ry="16" fill="${c[2]}"/><path d="M42,100 Q56,38 100,36 Q144,38 158,100Z" fill="${c[1]}" stroke="rgba(0,0,0,.2)"/><ellipse cx="100" cy="100" rx="58" ry="16" fill="${c[0]}" opacity=".9"/><ellipse cx="100" cy="100" rx="44" ry="11" fill="#0a1a12" opacity=".4"/>`+_cyl(100,24,10,4,16,METAL);break;
  case 'roller': g=_hcyl(20,70,34,10,METAL)+_hcyl(30,70,112,36,c)+_hcyl(142,70,40,10,METAL);break;
  case 'kit': g=[[60,60,.7],[140,60,.7],[100,100,.85]].map(p=>`<g transform="translate(${p[0]-100*p[2]},${p[1]-76*p[2]}) scale(${p[2]})">`+art('oring',m).replace(/<\/?svg[^>]*>/g,'')+'</g>').join('')+_cyl(100,34,26,8,20,PAL.pu);break;
  // acrílico
  case 'abox': g=_box(46,112,84,62,46,c,'rgba(255,255,255,.85)');break;
  case 'adisplay': g=_box(30,116,120,10,44,c,'rgba(255,255,255,.85)')+_box(44,100,94,10,34,c,'rgba(255,255,255,.85)')+_box(58,84,68,10,24,c,'rgba(255,255,255,.85)');break;
  case 'aguard': g=_box(30,112,6,70,6,[ '#ffc928','#e5a900','#a87d00'])+_box(150,112,6,70,6,['#ffc928','#e5a900','#a87d00'])+`<polygon points="38,106 148,106 174,88 64,88" fill="${c[1]}" stroke="rgba(255,255,255,.8)"/><polygon points="38,106 148,106 148,40 38,40" fill="${c[0]}" stroke="rgba(255,255,255,.85)"/><polygon points="148,106 174,88 174,22 148,40" fill="${c[2]}" stroke="rgba(255,255,255,.85)"/>`;break;
  case 'adome': g=_cyl(100,96,60,16,8,[ '#e9e1cf','#bfb59b','#8f866f'])+`<path d="M44,96 A56,62 0 0 1 156,96 Z" fill="${c[1]}" stroke="rgba(255,255,255,.85)" stroke-width="1.4"/><path d="M62,86 A40,46 0 0 1 100,48" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="3" stroke-linecap="round"/>`+`<circle cx="100" cy="86" r="13" fill="${METAL[1]}" opacity=".9"/>`;break;
  case 'acut': g=`<polygon points="26,104 138,104 170,80 58,80" fill="${c[1]}" stroke="rgba(255,255,255,.85)"/><polygon points="26,104 138,104 138,36 26,36" fill="${c[0]}" stroke="rgba(255,255,255,.85)"/><polygon points="138,104 170,80 170,12 138,36" fill="${c[2]}" stroke="rgba(255,255,255,.85)"/><path d="M42,52 h40 a10,10 0 0 1 10,10 v22 h-50z M104,52 h18" fill="none" stroke="#ffc928" stroke-width="2" stroke-dasharray="5 4"/><circle cx="118" cy="82" r="9" fill="none" stroke="#ffc928" stroke-width="2" stroke-dasharray="4 3"/>`;break;
  case 'ascreen': g=_box(40,118,10,12,28,METAL)+_box(122,118,10,12,28,METAL)+`<polygon points="34,106 136,106 136,16 34,16" fill="${c[0]}" stroke="rgba(255,255,255,.9)"/><polygon points="136,106 164,88 164,0 136,16" fill="${c[2]}" stroke="rgba(255,255,255,.9)"/><rect x="62" y="74" width="48" height="20" rx="3" fill="rgba(0,0,0,.35)"/>`;break;
  case 'adisp': g=_box(52,100,78,60,44,c,'rgba(255,255,255,.85)')+_box(78,118,28,18,16,[ '#ffc928','#e5a900','#a87d00'])+`<circle cx="76" cy="62" r="5" fill="#ffc928"/><circle cx="98" cy="56" r="5" fill="#22b24f"/><circle cx="90" cy="74" r="5" fill="#ff7a5a"/>`;break;
  case 'amenu': g=`<polygon points="52,116 150,116 168,98 70,98" fill="${c[1]}" stroke="rgba(255,255,255,.85)"/><polygon points="64,108 138,108 130,22 72,22" fill="${c[0]}" stroke="rgba(255,255,255,.9)"/><polygon points="64,108 138,108 138,100 64,100" fill="${c[2]}" stroke="rgba(255,255,255,.9)"/><path d="M82,40h36M82,54h36M82,68h26" stroke="rgba(255,255,255,.6)" stroke-width="3"/>`;break;
  case 'atomb': g=_cyl(100,112,40,10,8,METAL)+`<circle cx="100" cy="64" r="48" fill="${c[1]}" stroke="rgba(255,255,255,.9)" stroke-width="1.5"/><path d="M68,44 A40,40 0 0 1 100,26" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="4" stroke-linecap="round"/><circle cx="86" cy="70" r="6" fill="#ffc928"/><circle cx="108" cy="78" r="6" fill="#22b24f"/><circle cx="102" cy="58" r="6" fill="#ff7a5a"/>`;break;
  case 'abro': g=[2,1,0].map(i=>`<polygon points="${40+i*12},${112-i*26} ${150+i*12},${112-i*26} ${150+i*12},${80-i*26} ${40+i*12},${80-i*26}" fill="${c[i%2?1:0]}" stroke="rgba(255,255,255,.9)"/>`).join('');break;
  case 'amail': g=_box(50,118,80,78,46,c,'rgba(255,255,255,.85)')+`<polygon points="62,58 112,58 128,48 78,48" fill="rgba(0,0,0,.55)"/><path d="M70,90h30M70,100h22" stroke="rgba(255,255,255,.7)" stroke-width="3"/>`;break;
  case 'aframe': g=`<polygon points="34,110 140,110 140,22 34,22" fill="${c[0]}" stroke="rgba(255,255,255,.9)"/><polygon points="140,110 166,94 166,6 140,22" fill="${c[2]}" stroke="rgba(255,255,255,.9)"/><rect x="48" y="36" width="78" height="60" fill="#1d6b40"/><circle cx="72" cy="56" r="9" fill="#ffc928"/><path d="M48,96 l24,-26 18,16 14,-12 22,22z" fill="#0f4a2a"/>`;break;
  case 'aaward': g=_box(66,120,68,10,24,METAL)+`<polygon points="82,110 118,110 126,26 74,26" fill="${c[1]}" stroke="rgba(255,255,255,.9)"/><polygon points="92,110 118,110 126,26 100,26" fill="${c[0]}" stroke="rgba(255,255,255,.9)"/><path d="M100,44 l5,11 12,1 -9,8 3,12 -11,-6 -11,6 3,-12 -9,-8 12,-1z" fill="#ffc928"/>`;break;
  case 'acandy': g=_cyl(100,86,48,15,32,c)+`<ellipse cx="100" cy="86" rx="48" ry="15" fill="${c[1]}" stroke="rgba(255,255,255,.9)"/><circle cx="82" cy="96" r="6" fill="#ff7a5a"/><circle cx="104" cy="102" r="6" fill="#ffc928"/><circle cx="118" cy="92" r="6" fill="#22b24f"/><path d="M52,86 A48,44 0 0 1 148,86Z" fill="${c[1]}" stroke="rgba(255,255,255,.9)"/><circle cx="100" cy="36" r="7" fill="#fff" opacity=".85"/>`;break;
  case 'asign': g=_box(94,122,12,84,6,METAL)+`<polygon points="38,80 164,80 164,22 38,22" fill="${c[0]}" stroke="rgba(255,255,255,.9)"/><text x="101" y="62" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="30" fill="#fff" letter-spacing="3">ÁREA</text>`;break;
  case 'aboard': g=`<polygon points="26,112 160,112 160,20 26,20" fill="${c[0]}" stroke="rgba(255,255,255,.9)"/><polygon points="160,112 176,100 176,8 160,20" fill="${c[2]}" stroke="rgba(255,255,255,.9)"/><path d="M42,40h60M42,58h84M42,76h48M42,94h70" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-linecap="round"/><circle cx="140" cy="40" r="6" fill="#ffc928"/>`;break;
  case 'aletters': g=`<text x="100" y="98" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="92" fill="${c[2]}" transform="translate(5,5)">PS</text><text x="100" y="98" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="92" fill="${c[0]}" stroke="rgba(255,255,255,.9)" stroke-width="1.5">PS</text>`;break;
  default: g=_box(40,108,100,40,56,c);
  }
  return `<svg viewBox="0 0 200 140" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}
