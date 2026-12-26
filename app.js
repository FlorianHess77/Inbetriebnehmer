const $=i=>document.getElementById(i),de=(v,d)=>(d==null?String(+(+v).toPrecision(6)):v.toFixed(d)).replace('.',',');
const nf=v=>{const a=Math.abs(v);return de(v,a>=1000?0:a>=100?1:a>=10?2:3)};
const store={get(){try{return JSON.parse(localStorage.getItem('stoerdienst'))||{}}catch{return{}}},set(v){try{localStorage.setItem('stoerdienst',JSON.stringify(v))}catch{}}};
let sv={jobs:{},laws:{},prog:{},pdone:{},...store.get()},area='jobs',jobS=null,notes=[],told=0;
let job=JOBS[0],tab='cab',mode='dc',lead=0,sel=null,clamp=null,loto=0,score=100,used=0,meas=new Set,repaired=0,closed=0,flow=0,logPen=[],liveWarn=0;
let ac;const snd=(f,d)=>{if(sv.mute)return;try{ac=ac||new AudioContext;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};

// ---------- Schaltschrank ----------
let RY,DUCT,CP={},LANE={};
const ty=k=>DEV[k].ty||k;
function layout(){({RY,DUCT}=PL.cab);CP={};for(const k in DEV){const d=DEV[k],[y,h]=RY[d.r];d.y=y;d.h=h;
 for(const [s,yy] of [['t',y+13],['b',y+h-13]])(d[s]||[]).forEach((t,i,a)=>CP[k+':'+t]=[d.x+d.w*(i+.5)/a.length,yy,s])}
 LANE={};const USE={};{const add=(k,i)=>(USE[k]=USE[k]||[]).push(i);for(const w of WIRES){const p=ductOf(w.a),q=ductOf(w.b);add(p,w.i);if(p!==q){add(q,w.i);add((CP[w.a][0]+CP[w.b][0])/2<500?'L':'R',w.i)}}
 for(const k in USE)USE[k].forEach((i,n)=>LANE[k+'/'+i]=USE[k].length>1?n/(USE[k].length-1):.5)}}
const COL={p:'#15181b',e:'#2f9e44',n:'#5cb8e6',d:'#173f9c',m:'#6f86c9'};
const ductOf=n=>{const r=DEV[n.split(':')[0]].r;return CP[n][2]==='t'?r-1:r};
function route(w){const [x,y]=CP[w.a],[u,v]=CP[w.b],p=ductOf(w.a),q=ductOf(w.b),ly=d=>DUCT[d][0]+6+(DUCT[d][1]-12)*LANE[d+'/'+w.i],jx=((w.i*7)%9-4)*1.3;
 const a=x+jx,b=u-jx;
 if(p===q)return`M${x} ${y}L${a} ${y}V${ly(p)}H${b}V${v}H${u}`;
 const L=(x+u)/2<500,sx=(L?12:952)+36*LANE[(L?'L':'R')+'/'+w.i];return`M${x} ${y}L${a} ${y}V${ly(p)}H${sx}V${ly(q)}H${b}V${v}H${u}`}
const wg=(w,d)=>`<g class="wg" data-w="${w.i}"><path class="w" d="${d}" fill="none" stroke="${COL[w.c]}" stroke-width="2.2" stroke-linejoin="round"/>${w.c==='e'?`<path d="${d}" fill="none" stroke="#ffe14a" stroke-width="1" stroke-dasharray="6 6"/>`:''}<path class="wh" d="${d}"/></g>`;
const term=(n,x,y,l,r=8)=>`<g class="t" data-t="${n}" tabindex="0" role="button" aria-label="Klemme ${n}"><circle class="ring" cx="${x}" cy="${y}" r="15" fill="transparent" stroke="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="#dfe3e4" stroke="#3c4650" stroke-width="1.5"/><path d="M${x-4} ${y-4}L${x+4} ${y+4}" stroke="#3c4650" stroke-width="2"/>${l||''}</g>`;
function face(k){const d=DEV[k],q=ty(k),cx=d.x+d.w/2,cy=d.y+d.h/2,T=(x,y,s,z=13,c='#141a20')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="${c}">${s}</text>`;
 const box=(f,s='#59636b')=>`<rect class="bd" x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="4" fill="${f}" stroke="${s}" stroke-width="1.4"/><rect x="${d.x+2}" y="${d.y+d.h-7}" width="${d.w-4}" height="5" fill="#0002"/>`;
 const lbl=k==='T1'?T(cx,cy-13,'-T1',15):k==='Q1'?T(d.x+24,cy+5,'-Q1',14):`<text transform="rotate(-90 ${d.x+13} ${cy+8})" x="${d.x+13}" y="${cy+8}" text-anchor="middle" font-size="14" fill="#141a20">-${k}</text>`;
 if(k==='X0'||k==='X1')return box('#d8c9a0')+T(cx,cy-6,'-'+k,15);
 if(k==='Q0')return box('#ffd21f')+`<g id="d-Q0"></g>`+T(d.x+18,cy+5,'-Q0',14);
 if(k==='Q1'||k==='F1')return box('#f4f5f4')+lbl+`<g id="d-${k}"></g>`;
 if(q==='K1')return box('#3a444c')+T(d.x+26,cy+8,'-'+k,15,'#fff')+`<g id="d-${k}"></g>`;
 if(q==='ES')return box('#e6e9e8')+`<rect x="${cx-15}" y="${cy-10}" width="30" height="44" rx="4" fill="#ffd21f" stroke="#8a6d00"/><path id="d-${k}" d="M${cx} ${cy-10}l16 -16" stroke="#23303b" stroke-width="5" stroke-linecap="round"/>`+T(cx,cy+56,'-'+k,14)+T(cx,cy+72,d.s,13);
 if(q==='Y')return box('#e6e9e8')+`<circle cx="${cx}" cy="${cy+8}" r="26" fill="#5d6a73"/><circle cx="${cx}" cy="${cy+8}" r="9" fill="#cfd6d8"/><g id="d-${k}"></g>`+T(cx,cy+56,'-'+k,14)+T(cx,cy+72,'Bremse',13);
 if(k==='T1')return box('#c3cbce')+lbl+T(cx,cy+6,'230 V~ / 24 V⎓',13)+`<circle id="d-T1" cx="${cx}" cy="${cy+20}" r="5"/>`;
 if(k==='F2')return box('#f4f5f4')+lbl+`<rect x="${cx-6}" y="${cy-6}" width="12" height="28" rx="3" fill="#cfe4ec" stroke="#59636b"/><path id="d-F2" d="M${cx} ${cy-4}v24" stroke="#444" stroke-width="2"/>`;
 if(k==='A1')return box('#2d3b45')+T(d.x+94,cy+6,'-A1 SPS',16,'#fff')+`<g id="d-A1"></g>`;
 if(q==='LT')return box('#e6e9e8')+`<rect x="${cx-19}" y="${cy-20}" width="38" height="30" rx="4" fill="#f26a1b" stroke="#8a3707"/><path d="M${cx} ${cy+10}v28" stroke="#5d6a73" stroke-width="7"/><circle id="d-${k}" cx="${cx+10}" cy="${cy-12}" r="4"/>`+T(cx,cy+58,'-'+k,14)+T(cx,cy+74,'Füllstand',13);
 if(q==='FL')return box('#e6e9e8')+`<path d="M${cx} ${cy-24}q-14 18 0 30" fill="none" stroke="#23303b" stroke-width="3"/><ellipse cx="${cx}" cy="${cy+18}" rx="20" ry="14" fill="#ffd21f" stroke="#8a6d00"/>`+T(cx,cy+58,'-'+k,14)+T(cx,cy+74,'Trockenlauf',13);
 if(k==='M1')return box('#e6e9e8')+`<rect x="${cx-62}" y="${cy-22}" width="100" height="72" rx="10" fill="#0e4c8a"/>`+[0,1,2,3,4].map(i=>`<path d="M${cx-54+i*18} ${cy-22}v72" stroke="#0a3560" stroke-width="4"/>`).join('')+`<rect x="${cx+38}" y="${cy+6}" width="34" height="14" fill="#9aa4aa"/>`+T(cx,cy+72,'-M1 '+(d.s||'Bandmotor'),14);
 if(q==='B1')return box('#e6e9e8')+`<rect x="${cx-22}" y="${cy-20}" width="44" height="52" rx="5" fill="#f26a1b" stroke="#8a3707"/><circle cx="${cx}" cy="${cy+8}" r="11" fill="#3b0d0d"/><circle id="d-${k}" cx="${cx+14}" cy="${cy-12}" r="4"/>`+T(cx,cy+58,'-'+k,14)+T(cx,cy+74,'Lichtschranke',13);
 const c={S2:'#c81414',S0:'#7a1717',S1:'#12703a',P1:'#bfe8cd',P2:'#f2c4c4'}[q];
 return box('#e6e9e8')+`<circle cx="${cx}" cy="${cy+4}" r="${k==='S2'?30:24}" fill="${k==='S2'?'#ffd21f':'#8b969d'}"/><circle id="d-${k}" cx="${cx}" cy="${cy+4}" r="${k==='S2'?23:19}" fill="${c}"/>`+T(cx,cy+56,'-'+k,14)+T(cx,cy+72,d.s||{S2:'Not-Halt',S0:'Stopp',S1:'Start',P1:'Betrieb',P2:'Störung'}[k],13)}
function cab(){const {H,n}=PL.cab,fy=RY[n][0]-8,sh=DUCT[n-1][0]+DUCT[n-1][1]-10;let s=`<svg viewBox="0 0 1000 ${H}" id="svg"><rect width="1000" height="${H}" rx="8" fill="#eceeec"/><rect y="${fy}" width="1000" height="${H-fy}" fill="#cfd6d8"/>`;
 for(const [y,h] of DUCT)s+=`<rect x="8" y="${y}" width="984" height="${h}" fill="#c2c8ca"/>`;s+=`<path d="M8 10h44v${sh}H8zM948 10h44v${sh}h-44z" fill="#c2c8ca"/>`;
 for(let r=1;r<n;r++)s+=`<rect x="56" y="${RY[r][0]+RY[r][1]/2-9}" width="888" height="18" fill="#a9b2b6"/>`;
 for(const k in DEV)s+=`<g class="dev" data-d="${k}">${face(k)}</g>`;
 for(const w of WIRES)s+=wg(w,route(w));
 for(const n in CP){const [x,y,t]=CP[n],l=n.split(':')[1],k=n.split(':')[0];s+=term(n,x,y,`<text x="${x}" y="${t==='t'?y+21:y-12}" text-anchor="middle" font-size="12" fill="${['K1','K2','K3','A1'].includes(k)?'#fff':'#141a20'}">${l}</text>`)}
 return s+'<g id="leads"></g></svg>'}

// ---------- Schaltpläne ----------
const no=(x,y,z)=>`<path d="M${x} ${z}L${x-14} ${y+8}"/>`,nc=(x,y,z)=>`<path d="M${x} ${z}L${x+12} ${y+4}M${x} ${y}H${x+14}"/>`;
const PW={'X0:L1':[90,40],'X0:L2':[140,40],'X0:L3':[190,40],'X0:N':[430,40],'X0:PE':[490,40],'Q0:1':[90,85],'Q0:3':[140,85],'Q0:5':[190,85],'Q0:2':[90,135],'Q0:4':[140,135],'Q0:6':[190,135],'Q1:1':[90,205],'Q1:3':[140,205],'Q1:5':[190,205],'Q1:2':[90,255],'Q1:4':[140,255],'Q1:6':[190,255],'K1:1':[90,325],'K1:3':[140,325],'K1:5':[190,325],'K1:2':[90,375],'K1:4':[140,375],'K1:6':[190,375],'M1:U':[90,455],'M1:V':[140,455],'M1:W':[190,455],'M1:PE':[250,490],'F1:1':[370,205],'F1:2':[370,255],'T1:L':[370,320],'T1:N':[430,320],'T1:+':[370,390],'T1:-':[430,390],'F2:1':[370,440],'F2:2':[370,490],'X1:24V':[370,550],'X1:0V':[430,550]};
const PP={13:'M90 135V170H370V205',16:'M430 390V410H490V40',12:'M490 40V62H250V490'};
const CT={'X1:24V':[40,40],'X1:0V':[40,600],'S0:11':[100,110],'S0:12':[100,165],'S1:13':[190,110],'S1:14':[190,165],'B1:+':[290,110],'B1:Q':[290,175],'B1:-':[340,142],'K1:13':[430,110],'K1:14':[430,165],'Q1:13':[520,110],'Q1:14':[520,165],'S2:11':[620,110],'S2:12':[620,165],'A1:I0.0':[100,275],'A1:I0.1':[190,275],'A1:I0.2':[290,275],'A1:I0.3':[430,275],'A1:I0.4':[520,275],'A1:2L+':[620,275],'A1:L+':[720,275],'A1:M':[800,345],'A1:Q0.0':[190,345],'A1:Q0.1':[350,345],'A1:Q0.2':[510,345],'K1:A1':[190,430],'K1:A2':[190,490],'P1:1':[350,430],'P1:2':[350,490],'P2:1':[510,430],'P2:2':[510,490]};
function plan(P,c){const [vw,vh]=PL.size?PL.size(c):c?[880,640]:[560,590];let s=`<svg viewBox="0 0 ${vw} ${vh}" id="svg"><rect width="${vw}" height="${vh}" rx="8" fill="#fff"/>`;
 const T=(x,y,t,z=14)=>`<text x="${x}" y="${y}" font-size="${z}" fill="#141a20" stroke="none">${t}</text>`,D=(k,b,x,y,l,dy=0)=>`<g class="dev" data-d="${k}" fill="none" stroke="#141a20" stroke-width="2"><rect class="bd" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="#fff" stroke="none"/>${x}${T(b[0]+(y??0),b[1]+b[3]/2+5+dy,l||'-'+k)}</g>`;
 const three=(k,y,x='')=>D(k,[20,y,185,50],[90,140,190].map(a=>no(a,y,y+50)+x.replaceAll('X',a)).join('')+`<path d="M76 ${y+25}H176" stroke-dasharray="4 4"/>`,4);
 if(PL.sheet)s+=PL.sheet(c,T,D,three);
 else if(!c){s+=three('Q0',85)+three('Q1',205)+three('K1',325)+D('F1',[325,205,60,50],no(370,205,255),2)+D('T1',[350,320,105,70],'<rect x="350" y="320" width="105" height="70"/><path d="M350 390L455 320"/>',112)+D('F2',[325,440,60,50],'<rect x="363" y="448" width="14" height="34"/><path d="M370 440v50"/>',2)+D('M1',[80,455,185,95],'<circle cx="140" cy="503" r="38"/><path d="M90 455L112 477M140 455v10M190 455L168 477M178 503H250V490"/><text x="128" y="501" font-size="20" fill="#141a20" stroke="none">M</text><text x="126" y="522" font-size="15" fill="#141a20" stroke="none">3 ~</text>',-50)+T(20,30,'-X0')+T(305,555,'-X1')+T(90,575,'1,5 kW  400 V  3,4 A',13)}
 else{s+=`<path d="M40 40H840" stroke="${COL.d}" stroke-width="3"/><path d="M40 600H840" stroke="${COL.m}" stroke-width="3"/>`+T(770,30,'24 V (-X1)')+T(770,625,'0 V (-X1)')
  +D('A1',[60,275,790,70],'<rect x="60" y="275" width="790" height="70" fill="#e3e9ed"/>',10,'-A1 SPS',0)
  +D('S0',[52,110,64,55],nc(100,110,165),0)+D('S1',[142,110,64,55],no(190,110,165),0)+D('B1',[262,110,78,65],'<rect x="262" y="110" width="78" height="65"/>',6)+D('K1',[382,110,64,55],no(430,110,165),0)+D('Q1',[472,110,64,55],no(520,110,165),0)+D('S2',[572,110,64,55],nc(620,110,165),0)
  +D('K1',[130,430,90,60],'<rect x="165" y="442" width="50" height="36"/><path d="M190 430v12M190 478v12"/>',0)+[['P1',350],['P2',510]].map(([k,x])=>D(k,[x-60,430,90,60],`<circle cx="${x}" cy="460" r="17"/><path d="M${x} 430v13M${x} 477v13M${x-12} 448l24 24M${x+12} 448l-24 24"/>`,0)).join('')}
 for(const w of WIRES){let a=P[w.a],b=P[w.b];if(!a||!b||!c&&/^X1/.test(w.a))continue;let d=PL.sheet?(c?PL.cpath:PL.path)[w.a+'|'+w.b]:!c&&PP[w.i];
  if(!d){if(c&&/^X1/.test(w.a))a=[b[0],a[1]];if(c&&/^X1/.test(w.b))b=[a[0],b[1]];d=w.b==='B1:-'&&!PL.sheet?'M368 200V142H340':`M${a}L${b}`}
  s+=wg(w,d);if(w.b==='B1:-')s+=T(358,218,'0 V',13)}
 for(const n in P){const [x,y]=P[n],l=n.split(':')[1],up=/^A1/.test(n)?(y<300?18:-10):null;s+=term(n,x,y,up?`<text x="${x}" y="${y+up}" text-anchor="middle" font-size="13" fill="#141a20">${l}</text>`:`<text x="${x+(/^(S[02]|B[12]):11$|^K\d:21$/.test(n)?-20:9)}" y="${y+(/^T1:[LN]|^B[13]:[+-]|^X1/.test(n)?-7:/^T1|B[13]:Q/.test(n)?16:4)}" font-size="12" fill="#4c5863">${l}</text>`,5)}
 return s+'<g id="leads"></g></svg>'}
const RUNGS=[['Betrieb merken (Selbsthaltung)',['( I0.1 Start','oder M0.0 )','I0.0 Stopp nicht gedrückt','I0.4 Motorschutz ein'],'M0.0',P=>[P.I[1],P.M,P.I[0],P.I[4],P.M]],['Bandmotor',['M0.0 Betrieb','I0.2 Lichtstrahl frei'],'Q0.0',P=>[P.M,P.I[2],P.Q[0]]],['Grüne Lampe',['M0.0 Betrieb'],'Q0.1',P=>[P.M,P.Q[1]]],['Rote Lampe',['I0.4 Motorschutz aus','oder: Q0.0 an, aber I0.3 (Rückmeldung) fehlt länger als 1 s'],'Q0.2',P=>[P.on&&!P.I[4],P.tf>1,P.Q[2]]]];
function plcView(){const P=S.plc;if(!P.on)return'<div class="plc"><h2>Keine Verbindung zur SPS</h2><p>Die SPS hat keine Versorgung an L+ und M.</p></div>';
 const c=(v,t,e='span')=>`<${e} class="${v?'h':''}">${t}${e==='span'?' = '+(v?1:0):''}</${e}>`;
 return`<div class="plc"><h2>Eingänge</h2><div class="io">${(PL.io||['Stopp','Start','Lichtstrahl frei','Rückmeldung Schütz','Motorschutz']).map((n,i)=>c(P.I[i],'I0.'+i+' '+n)).join('')}${PL.ai?(([w,t])=>`<span class="${w?'':'h'}">${t}</span>`)(PL.ai(P)):''}</div><h2>Ausgänge (vom Programm gefordert)</h2><div class="io">${(PL.qo||['Schütz','Grün','Rot']).map((n,i)=>c(P.Q[i],'Q0.'+i+' '+n)).join('')}</div><h2>Programm</h2>${(PL.rungs||RUNGS).map(([n,cs,q,f])=>{const v=f(P);return`<div class="rung"><b>${n}</b>${cs.map((t,i)=>c(v[i],t,'i')).join('')} → ${c(v.at(-1),q,'i')}</div>`}).join('')}</div>`}

// ---------- Maschine ----------
PLANTS.band.scene=`<path d="M-900 -40H1800V70H-900z" fill="#b4cad8"/>${[-800,-590,-380,-170,40,250,460,670,880,1090,1300,1510].map(x=>`<rect x="${x}" y="14" width="170" height="66" fill="#e9f4fa"/><path d="M${x+85} 14v66M${x} 47h170" stroke="#8ba5b5" stroke-width="4"/>`).join('')}<rect x="-900" y="186" width="2700" height="90" fill="#8d9aa3"/><path d="M-900 192H1800" stroke="#ffd21f" stroke-width="5"/>
<g fill="#5d6a73">${[170,400,640].map(x=>`<path d="M${x} 140h16v62h-16zM${x-8} 200h32v6h-32z"/>`).join('')}</g><rect x="120" y="118" width="600" height="30" rx="15" fill="#23303b"/><path id="belt" d="M135 119H705" stroke="#7f8d97" stroke-width="4" stroke-dasharray="18 12"/><rect x="140" y="126" width="560" height="14" fill="#0e4c8a"/>
<g><rect x="70" y="112" width="58" height="42" rx="7" fill="#0e4c8a"/>${[80,92,104].map(x=>`<path d="M${x} 112v42" stroke="#0a3560" stroke-width="4"/>`).join('')}<circle cx="135" cy="133" r="12" fill="#dfe5e8"/><path id="fan" d="M135 123v20M125 133h20" stroke="#23303b" stroke-width="3"/><text x="62" y="172" font-size="14" fill="#141a20">-M1</text></g>
<g id="box"><rect x="140" y="66" width="62" height="52" fill="#c98d4e"/><path d="M190 66h12v52h-12z" fill="#a86f35"/><path d="M162 66h14v52h-14z" fill="#e6c08c"/></g>
<g id="sens"><path d="M690 176V72" stroke="#5d6a73" stroke-width="6"/><rect x="674" y="70" width="30" height="24" rx="4" fill="#f26a1b"/><path id="beam" d="M674 90L640 112" stroke="#e01b1b" stroke-width="3"/><text x="710" y="84" font-size="14" fill="#141a20">-B1</text></g>
<g><rect x="790" y="44" width="84" height="142" rx="4" fill="#e3e6e4" stroke="#8b969d" stroke-width="2"/><circle id="l1" cx="813" cy="70" r="11"/><circle id="l2" cx="851" cy="70" r="11"/><circle cx="813" cy="104" r="9" fill="#12703a"/><circle cx="851" cy="104" r="9" fill="#7a1717"/><rect x="812" y="126" width="40" height="40" fill="#ffd21f"/><circle cx="832" cy="146" r="14" fill="#c81414"/></g><text x="200" y="220" font-size="16" fill="#141a20" id="cnt"></text>`;
function setPlant(id){usePlant(id);layout();if($('scene')._p===id)return;$('scene')._p=id;$('scene').innerHTML=PL.scene;
 for(const k of ['s1','s3']){$('b-'+k).hidden=!PL.ops[k];$('b-'+k).textContent=PL.ops[k]||''}
 $('jump').innerHTML='<option value="">Gehe zu …</option>'+Object.keys(DEV).map(k=>`<option value="${k}">-${k} ${DEV[k].n}</option>`).join('')}
let last=0,acc=0,bx=0;
function frame(ts){const dt=Math.min(.2,(ts-last)/1e3||0);last=ts;acc+=dt;if(area!=='lab'&&acc>=.1){step(acc);acc=0}
 if(S.run&&area!=='lab'&&!PL.paint){bx+=dt*92;$('belt').setAttribute('stroke-dashoffset',-bx);$('fan').setAttribute('transform',`rotate(${bx*3} 135 133)`)}
 requestAnimationFrame(frame)}
const lamp=(e,v,on,off)=>{const p=Math.min(1,v/24);e.setAttribute('fill',p>.05?on:off);e.setAttribute('opacity',p>.05?.35+.65*p*p:1)};
function step(dt){for(const e of tick(dt))snd({clack:140,fuse:900,trip:70}[e],.09);paint();if(area==='prog'){progLive();return}readMeter();renderHot();coach();
 if(repaired&&!closed&&!told&&S.okRun>=3){told=1;$('msg').textContent='Probelauf sauber. Du kannst den Auftrag abschließen.';panel('order')}}
function paint(){
 if(PL.paint)PL.paint();else{$('box').setAttribute('transform',`translate(${S.box*4.78} ${S.lift?-S.lift*90:0})`);$('box').setAttribute('opacity',S.lift?Math.max(0,1-S.lift):1);
 $('sens').setAttribute('transform',F('B1','align')?'rotate(16 690 176)':'');$('beam').setAttribute('opacity',S.b1on||S.beam||F('B1','align')?1:.15);$('cnt').textContent='Kisten gefördert: '+S.count}
 lamp($('l1'),S.p1,'#19d46a','#5f7a69');lamp($('l2'),S.p2,'#ff2a2a','#7d5c5c');
 $('b-s2').classList.toggle('on',!!S.s2);$('b-s2').textContent=S.s2?'Not-Halt entriegeln':'Not-Halt';
 $('stat').textContent=!S.q0?(loto>1?'Hauptschalter aus und gesichert':'Hauptschalter aus'):S.run&&!PL.stat?'Band läuft':S.hum?'Motor brummt und dreht nicht':!S.q1?'Motorschutz Q1 hat ausgelöst ('+(S.trip||'')+')':S.s2?'Not-Halt gedrückt':S.fest?.s0?'Stopp wird festgehalten':PL.stat?PL.stat():S.beam||S.lift?'Kiste am Bandende, Band wartet':'Band steht';
 if(area!=='jobs')return;
 if(tab==='cab'){const g=(i,h)=>{const e=$('d-'+i);if(e&&e._h!==h){e._h=h;e.innerHTML=h}},c=k=>[DEV[k].x+DEV[k].w/2,DEV[k].y+DEV[k].h/2];let [x,y]=c('Q0');
  g('Q0',`<g transform="rotate(${S.q0?0:90} ${x+14} ${y})"><circle cx="${x+14}" cy="${y}" r="20" fill="#c81414"/><rect x="${x+9}" y="${y-24}" width="10" height="48" rx="3" fill="#7a0c0c"/></g>${loto>1?`<path d="M${x+32} ${y+2}v-8a8 8 0 0 1 16 0v8" fill="none" stroke="#59636b" stroke-width="4"/><rect x="${x+28}" y="${y+2}" width="24" height="18" rx="3" fill="#0e4c8a"/>`:''}`);
  for(const k of ['Q1','F1']){[x,y]=c(k);const on=k==='Q1'?S.q1:S.f1;g(k,`<rect x="${x-9}" y="${y-6}" width="18" height="28" rx="3" fill="#59636b"/><rect x="${x-7}" y="${on?y-4:y+8}" width="14" height="12" rx="2" fill="${on?'#c81414':'#12703a'}"/><text x="${x+15}" y="${y+14}" font-size="13" fill="#141a20">${on?'1':'0'}</text>`)}
  for(const K of PL.K){[x,y]=c(K);g(K,`<rect x="${x-24}" y="${y-5}" width="48" height="24" rx="3" fill="#15181b"/><rect x="${x-18}" y="${S[K.toLowerCase()]?y+6:y-2}" width="36" height="9" fill="#f26a1b"/>`)}
  $('d-T1').setAttribute('fill',S.psu?'#19d46a':'#5f6b72');$('d-F2').setAttribute('d',`M${c('F2')[0]} ${c('F2')[1]-4}v${S.f2?24:7}`);$('d-'+(DEV.B3?'B3':'B1')).setAttribute('fill',S.b1on?'#ffd21f':'#5a2a0a');
  if(DEV.Y1){[x,y]=c('Y1');const r=S.br?31:27;g('Y1',`<path d="M${x-r} ${y-8}v32M${x+r} ${y-8}v32" stroke="${S.br?'#18a558':'#c81414'}" stroke-width="6" stroke-linecap="round"/>`);
   for(const [k,v] of [['B1',S.pos>=100],['B2',S.pos<=0]]){[x,y]=c(k);$('d-'+k).setAttribute('d',`M${x} ${y-10}l${v?20:14} ${v?-4:-18}`)}}
  const P=S.plc,a=(n,v,dy)=>`<circle cx="${CP['A1:'+n][0]}" cy="${CP['A1:'+n][1]+dy}" r="5" fill="${v?'#19d46a':'#55646f'}"/>`;
  g('A1',P.I.map((v,i)=>a('I0.'+i,v,34)).join('')+P.Q.map((v,i)=>a('Q0.'+i,v,-34)).join('')+a('L+',P.on,34));
  for(const [k,v,a] of [['S0',S.s0,19],['S1',S.s1,19],['S3',S.s3,19],['S2',S.s2,23]]){if(!DEV[k])continue;$('d-'+k).setAttribute('r',v?a-5:a);$('d-'+k).setAttribute('stroke',v?'#ffd21f':'none');$('d-'+k).setAttribute('stroke-width',4)}
  lamp($('d-P1'),S.p1,'#19d46a','#9fc7ad');lamp($('d-P2'),S.p2,'#ff2a2a','#cf9a9a')}
 if(tab==='plc'){const h=plcView();if($('view')._h!==h)$('view').innerHTML=$('view')._h=h}
 else document.querySelectorAll('.wg').forEach(e=>e.classList.toggle('flow',!!flow&&iW(WIRES[e.dataset.w])>2e-3))}

// ---------- Messgerät ----------
const MODES=[['dc','V⎓'],['ac','V~'],['ohm','Ω'],['amp','A']];
function readMeter(){let v='- - -',u=MODES.find(m=>m[0]===mode)[1];const [a,b]=probes;
 if(mode==='amp'){u='A';if(clamp!=null){const i=iW(WIRES[clamp]);v=i>5e-5&&i<.1?(u='mA',de(i*1e3,1)):de(i,2)}}
 else if(a&&b){if(mode==='ohm'){const r=ohm(a,b);if(r==='live'){v='Spannung!';if(!liveWarn&&!closed){liveWarn=1;pen(10,'Ω an Spannung gemessen');$('msg').textContent='Ω misst man nur spannungsfrei. Schalte vorher frei'+(!job.f?'.':' (−10).')}}else{liveWarn=0;v=r>2e7?'OL':r>=1e6?(u='MΩ',de(r/1e6,2)):r>=1e3?(u='kΩ',de(r/1e3,2)):de(r,r<100?1:0)}}
  else{const x=mode==='dc'?uDC(a,b):uAC(a,b);v=de(Math.abs(x)<.005?0:x,Math.abs(x)<100?2:1)}}
 if(v!=='- - -')meas.add(mode+(mode==='amp'?clamp:probes.join()));
 $('lcd').textContent=v;$('lcd').classList.toggle('long',v.length>7);$('unit').textContent=u}
function meterUI(){$('modes').innerHTML=MODES.map(m=>`<button data-m="${m[0]}" class="${m[0]===mode?'on':''}">${m[1]}</button>`).join('')+`<button id="note">Merken</button><button id="off" aria-label="${mode==='amp'?'Stromzange':'Messspitzen'} abnehmen" title="Abnehmen" ${(mode==='amp'?clamp==null:!probes[0]&&!probes[1])?'disabled':''}>×</button>`;
 $('pr').innerHTML='Rot<br>'+(probes[0]||'–');$('pb').innerHTML='Schwarz<br>'+(probes[1]||'–');$('pr').classList.toggle('act',!lead);$('pb').classList.toggle('act',!!lead);
 if(mode==='amp'){$('pr').innerHTML='Zange<br>'+(clamp!=null?WIRES[clamp].id:'–');$('pb').innerHTML='Ader<br>antippen'}
 if(job.id!=='tour'||cs<0)$('tip').textContent=tab==='plc'?'Grün heißt: Signal 1.':mode==='amp'?'Tippe eine Ader oder ihre Klemme an, um die Stromzange anzulegen, noch einmal, um sie abzunehmen.':'Tippe eine Klemme an, um die '+(lead?'schwarze':'rote')+' Messspitze zu setzen, noch einmal, um sie abzunehmen. Tippe Geräte oder Adern an, um sie zu bedienen oder zu reparieren.';
 const P=tab==='cab'?CP:tab==='pow'?PL.PW||PW:PL.CT||CT,e=$('leads');if(e)e.innerHTML=mode==='amp'?'':probes.map((n,i)=>n&&P[n]?`<g pointer-events="none"><path d="M${P[n][0]} ${P[n][1]}l${i?20:-20} -34" stroke="${i?'#111':'#d01616'}" stroke-width="7" stroke-linecap="round"/><circle cx="${P[n][0]}" cy="${P[n][1]}" r="5" fill="#ffd21f" stroke="#111"/></g>`:'').join('');
 document.querySelectorAll('.wg').forEach(e=>e.classList.toggle('sel',mode==='amp'?+e.dataset.w===clamp:sel===+e.dataset.w));
 document.querySelectorAll('.dev').forEach(e=>e.classList.toggle('sel',sel===e.dataset.d));if(cShown>=0)marks()}
const setLead=n=>{const i=probes.indexOf(n);if(i>=0){probes[i]=null;lead=i}else{probes[lead]=n;lead^=1;}sel=n;solveAll();meterUI();readMeter();info()};

// ---------- Geführter Rundgang ----------
const has=(a,b)=>probes.includes(a)&&probes.includes(b);
const COACH=[
 ['Drück Start. Das Band soll loslaufen.',()=>S.run,{b:'b-s1'}],
 ['Miss die Steuerspannung: Tippe die Klemme 24V an -X1 an.',()=>probes.includes('X1:24V'),{t:['X1:24V']}],
 ['Und jetzt die Klemme 0V an -X1.',()=>has('X1:24V','X1:0V')&&mode==='dc',{t:['X1:24V','X1:0V'],m:'dc'}],
 ['Das Messgerät zeigt 24 V Gleichspannung. Stell es auf V~.',()=>mode==='ac',{m:'ac'}],
 ['Miss L1 gegen L2 an der Einspeisung -X0. Das sind rund 400 V.',()=>has('X0:L1','X0:L2')&&mode==='ac',{t:['X0:L1','X0:L2'],m:'ac'}],
 ['Stell auf A und tippe am Motor -M1 auf U, V oder W. Das Band muss laufen.',()=>mode==='amp'&&clamp!=null&&WIRES[clamp].c==='p'&&iW(WIRES[clamp])>1,{w:[9,10,11],m:'amp'}],
 ['Der Motor zieht rund 3,4 A. Schalte jetzt frei: alle fünf Sicherheitsregeln der Reihe nach.',()=>loto===5,{p:'loto'}],
 ['Stell auf Ω und miss die Schützspule: K1:A1 gegen K1:A2. Soll: 96 Ω.',()=>mode==='ohm'&&has('K1:A1','K1:A2'),{t:['K1:A1','K1:A2'],m:'ohm'}],
 ['Gut. Heb die Sicherung unter „Sicherheit“ wieder auf.',()=>loto===0,{p:'loto'}],
 ['Du kannst jetzt alles, was du für die Fehlersuche brauchst.',()=>0,{end:1}]];
let cs=0,cShown=-1,cTab='';
function coach(){if(job.id!=='tour'||cs<0){if(cShown!==-1){cShown=-1;marks()}return}
 while(cs<COACH.length-1&&COACH[cs][1]())cs++;
 if(cShown!==cs||cTab!==tab+mode+probes){const moved=cShown!==cs;cShown=cs;cTab=tab+mode+probes;const [t,,o]=COACH[cs];
  $('tip').innerHTML=`<div class="coach"><span>${t}</span>${o.end?'<button id="cgo">Erster Auftrag</button>':'<button id="cskip">Überspringen</button>'}</div>`;
  if(moved&&(o.t||o.w)&&tab!=='cab'){tab='cab';view()}
  if(moved&&o.p)panel(o.p);if(moved&&(o.t||o.w||o.m))panel('meter');marks();
  if(phone.matches){const n=o.t?.find(n=>!probes.includes(n));const e=n?document.querySelector(`[data-t="${n}"]`):moved&&o.w?document.querySelector('[data-t="M1:W"]'):null;if(e)center(e)}}}
function marks(){document.querySelectorAll('.tgt').forEach(e=>e.classList.remove('tgt'));if(cShown<0||cs<0)return;const o=COACH[cs][2],on=e=>e&&e.classList.add('tgt');
 if(o.b)on($(o.b));o.t?.forEach(n=>probes.includes(n)||on(document.querySelector(`[data-t="${n}"]`)));o.w?.forEach(i=>on(document.querySelector(`[data-w="${i}"]`)));if(o.m&&o.m!==mode)on(document.querySelector(`[data-m="${o.m}"]`));if(o.p)on(document.querySelector(`#dock [data-p="${o.p}"]`))}
// ---------- Zoom, Springen, Bereiche ----------
const phone=matchMedia('(max-width:900px),(max-height:520px)'),Z={},SC={};
const zdef=()=>phone.matches&&$('view').clientWidth<640?{cab:2.1,pow:1.15,ctl:1.7}[tab]:1;
function size(z,fx,fy){const v=$('view'),s=$('svg');if(!s)return;const base=Math.min(v.clientWidth,tab==='pow'?640:1e4),old=s.getBoundingClientRect(),r=v.getBoundingClientRect();
 fx=fx??r.left+r.width/2;fy=fy??r.top+r.height/2;const px=(fx-old.left)/old.width,py=(fy-old.top)/old.height;
 if(z)Z[tab]=Math.max(phone.matches?.8:1,Math.min(5,z));s.style.width=base*(Z[tab]||zdef())+'px';
 if(z&&old.width){const n=s.getBoundingClientRect();v.scrollLeft+=n.left+px*n.width-fx;v.scrollTop+=n.top+py*n.height-fy}}
function center(e){const v=$('view').getBoundingClientRect(),r=e.getBoundingClientRect();$('view').scrollBy({left:r.left+r.width/2-v.left-v.width/2,top:r.top+r.height/2-v.top-v.height/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
$('tabsel').onchange=e=>{tab=e.target.value;view()};
function panel(p){document.querySelector('aside').classList.remove('min');document.querySelectorAll('[data-s]').forEach(e=>e.classList.toggle('cur',e.dataset.s===p));document.querySelectorAll('#dock button').forEach(e=>{e.classList.toggle('on',e.dataset.p===p);e.setAttribute('aria-pressed',e.dataset.p===p)})}
const near=(x,y,r)=>{let b=null,m=r;document.querySelectorAll('#svg .t').forEach(e=>{const q=e.querySelector('circle').getBoundingClientRect(),d=Math.hypot(q.left+q.width/2-x,q.top+q.height/2-y);if(d<m){m=d;b=e}});return b};
const nearWire=(x,y)=>{for(const r of [0,4,8,12,16])for(let a=0;a<(r?12:1);a++){const h=document.elementsFromPoint(x+r*Math.cos(a*Math.PI/6),y+r*Math.sin(a*Math.PI/6)).find(e=>e.closest?.('[data-w]'));if(h)return h.closest('[data-w]')}return null};
{const v=$('view');let d0=0,z0=1;const D=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 v.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=D(e.touches);z0=Z[tab]||zdef()}},{passive:true});
 v.addEventListener('touchmove',e=>{if(e.touches.length===2&&d0){e.preventDefault();const t=e.touches;size(z0*D(t)/d0,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)}},{passive:false});
 v.addEventListener('scroll',()=>{SC[tab]=[v.scrollLeft,v.scrollTop]},{passive:true});new ResizeObserver(()=>size()).observe(v)}
$('zi').onclick=()=>size((Z[tab]||zdef())*1.35);$('zo').onclick=()=>size((Z[tab]||zdef())/1.35);
$('jump').onchange=e=>{const k=e.target.value;e.target.value='';if(!k)return;let x=tab!=='plc'&&document.querySelector(`#svg [data-d="${k}"]`);if(!x){tab='cab';view();x=document.querySelector(`#svg [data-d="${k}"]`)}sel=k;info();meterUI();center(x)};

// ---------- Ansicht & Auswahl ----------
function view(){$('tabs').innerHTML=[['cab','Schrank'],['ctl','Plan Steuerung'],['pow','Plan Leistung'],['plc','SPS online']].map(t=>`<button data-tab="${t[0]}" class="${t[0]===tab?'on':''}">${t[1]}</button>`).join('');$('tabsel').innerHTML=[...$('tabs').children].map(b=>`<option value="${b.dataset.tab}">${b.textContent}</option>`).join('');$('tabsel').value=tab;
 $('view')._h=null;if(tab!=='plc')$('view').innerHTML=tab==='cab'?cab():tab==='pow'?plan(PL.PW||PW):plan(PL.CT||CT,1);for(const i of ['jump','zi','zo'])$(i).disabled=tab==='plc';size();const c=SC[tab];$('view').scrollTo(...(tab!=='plc'&&c||[0,0]));paint();meterUI()}
const wName=w=>`${w.id}: ${w.a} – ${w.b}`,wbtn=w=>`<button data-sw="${w.i}">${wName(w)}</button>`;
function info(){const e=$('info');if(sel==null){e.innerHTML='<h2>Nichts ausgewählt</h2><p>Tippe ein Gerät, eine Klemme oder eine Ader an.</p>';return}
 if(typeof sel==='number'){const w=WIRES[sel];e.innerHTML=`<h2>Ader ${wName(w)}</h2><p>${{p:'Leistungsteil, schwarz',e:'Schutzleiter, grün-gelb',n:'Neutralleiter, blau',d:'24 V DC, dunkelblau',m:'0 V DC, blau'}[w.c]}</p><button data-fix="${w.a}|${w.b}">Nach Plan anschließen, erneuern und festziehen</button>`;return}
 const k=sel.split(':')[0],d=DEV[k];let h=`<h2>-${k} ${d.n}</h2><p>${d.d}</p>`;
 const st={Q0:['q0','Ausschalten','Einschalten'],Q1:['q1','Ausschalten','Wieder einschalten'],F1:['f1','Ausschalten','Einschalten']}[k];
 if(st)h+=`<button data-op="${st[0]}">${S[st[0]]?st[1]:st[2]}</button>`;
 const tk={S0:'s0',S1:'s1',S3:'s3'}[k];
 if(tk)h+=`<button class="pri press" id="press">Betätigen</button><button data-fest="${tk}" class="${S.fest?.[tk]?'on':''}">${S.fest?.[tk]?'Loslassen':'Gedrückt halten'}</button>`;
 if(k==='S2')h+=`<button class="pri" data-op="s2">${S.s2?'Entriegeln':'Betätigen'}</button>`;
 if(ty(k)==='B1')h+=`<button data-fix="${k}#align">Halterung ausrichten</button>`;
 if(d.fix)h+=`<button data-fix="${k}">${k==='F2'?'Sicherung wechseln':'Ersetzen'}</button>`;
 if(sel.includes(':'))h+=`<p style="margin:8px 0 0">Adern an Klemme ${sel}:</p>`+WIRES.filter(w=>w.a===sel||w.b===sel).map(wbtn).join('');
 e.innerHTML=h;if(tk)taster($('press'),tk)}
let hotKey='';const renderHot=()=>{const k=[S.q0,S.q1,S.f1,S.s2,S.fest?.s0,S.fest?.s1,S.fest?.s3].join();if(k!==hotKey){hotKey=k;info();lotoUI()}};

// ---------- Freischalten ----------
const RULES=['Freischalten','Gegen Wiedereinschalten sichern','Spannungsfreiheit feststellen','Erden und kurzschließen','Benachbarte Teile abdecken'];
function lotoUI(){$('loto').innerHTML=(phone.matches&&loto===5?[]:RULES).map((r,i)=>`<button data-l="${i}" class="${i<loto?'ok':''}" ${i===loto?'':'disabled'}>${i+1}. ${r}${i<loto?' ✓':''}</button>`).join('')+(loto?'<button data-l="x">Alles aufheben und einschalten</button>':'')}
function doLoto(i){const m=$('lotomsg');
 if(i==='x'){loto=0;S.q0=1;m.textContent='Schloss entfernt, Hauptschalter ein.';if(repaired&&!closed)$('msg').textContent=`Mach jetzt einen Probelauf, um ${PL.retry}.`}
 else if(+i===loto){loto++;
  if(loto===1){S.q0=0;m.textContent='Hauptschalter Q0 ist aus.'}
  if(loto===2)m.textContent='Q0 ist mit deinem Schloss gesichert.';
  if(loto===3){solveAll();const p=['Q0:2','Q0:4','Q0:6','X0:PE'],r=[];for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)r.push(uAC(p[a],p[b]));m.textContent=`Prüfer zuerst an der Einspeisung getestet: ${de(uAC('X0:L1','X0:PE'),0)} V, er funktioniert. Dann hinter Q0 alle Leiter gegeneinander und gegen PE: höchstens ${de(Math.max(...r),0)} V.`}
  if(loto===4)m.textContent='Bei Anlagen bis 1000 V darf dieser Schritt oft entfallen, solange die ersten drei sicher erfüllt sind. Du hast es geprüft.';
  if(loto===5)m.textContent='Einspeiseklemmen abgedeckt, sie stehen weiter unter Spannung. Jetzt darfst du reparieren.'}
 step(.05);lotoUI();info()}

// ---------- Auftrag ----------
const pen=(n,t)=>{if(job.f&&!closed){score=Math.max(0,score-n);logPen.push(`${t}: −${n}`)}};
function fix(t){const m=$('msg');if(closed)return;
 if(loto<5){pen(30,'Arbeiten unter Spannung');m.textContent='Halt! Erst alle fünf Sicherheitsregeln, dann anfassen (−30).';panel('loto');snd(60,.4);return}
 if(!job.f){m.textContent='Hier ist nichts kaputt.';return}
 if(t==='F2'&&!S.f2){S.f2=1;m.textContent='Neue Sicherung eingesetzt. War das auch die Ursache?';S.okRun=0;return}
 const f=S.fault,al=f&&f.k==='align';
 if(f&&(al?t===f.t+'#align':t===f.t||t===f.alt)){if(!repaired&&meas.size<2)pen(15,'Ohne Messung repariert');S.fault=null;repaired=1;S.okRun=S.up=S.dn=0;m.textContent='Erledigt. Heb die Sicherung auf und mach einen Probelauf.';panel('loto')}
 else{pen(15,'Unnötiger Tausch');m.textContent='Das Teil war in Ordnung (−15). Miss noch einmal nach.'}}
function finish(){const m=$('msg');if(!job.f){m.textContent='Der Rundgang hat kein Ende. Wähl oben einen Auftrag, wenn du bereit bist.';return}
 if(closed){if(job.id==='rnd'){load('rnd');return}const i=JOBS.indexOf(job);load(JOBS[(i+1)%JOBS.length].id);return}
 if(S.fault||S.okRun<3){m.textContent=repaired?`Noch kein sauberer Probelauf. Du musst ${PL.retry.replace(' zu fahren',' fahren').replace(' zu lassen',' lassen')}, ohne dass Rot leuchtet.`:'Die Anlage läuft noch nicht fehlerfrei.';return}
 closed=1;const st=score>=90?3:score>=60?2:1;panel('order');sv.jobs[job.id]=Math.max(sv.jobs[job.id]||0,score);save();
 m.textContent='';$('hints').innerHTML=`<p><b>${score} von 100 Punkten ${'★'.repeat(st)}${'☆'.repeat(3-st)}</b></p><p>${job.ex}</p>${logPen.length?`<p>${logPen.join('<br>')}</p>`:''}<button data-law="${job.law}">Das Gesetz dahinter</button>`;
 $('done').textContent='Nächster Auftrag';$('hint').disabled=true;jobList();snd(660,.25)}
function save(){store.set({...store.get(),...sv});const p=Object.values(sv.jobs).reduce((a,b)=>a+b,0)+Object.keys(sv.laws).length*20+Object.keys(sv.pdone).length*50;$('rank').textContent=`${p>=3000?'Inbetriebnehmer':p>=1900?'Meister':p>=900?'Geselle':'Azubi'}, ${p} Punkte`}
const noteUI=()=>{$('notes').innerHTML=notes.length?'<h3>Gemerkte Messwerte</h3>'+notes.map(n=>`<p><span>${n[0]}</span><b>${n[1]}</b></p>`).join(''):''};
function jobList(){const o=j=>`<option value="${j.id}">${j.t}${sv.jobs[j.id]!=null?' ✓ '+sv.jobs[j.id]:''}</option>`;
 $('job').innerHTML=['Kennenlernen','Leicht','Mittel','Schwer'].map((n,l)=>`<optgroup label="${n}">${JOBS.filter(j=>j.lv===l&&j.pl===job.pl).map(o).join('')}</optgroup>`).join('')+'<optgroup label="Ohne Vorwarnung"><option value="rnd">Zufällige Störung</option></optgroup>';$('job').value=job.id;$('plants').innerHTML=Object.keys(PLANTS).map(k=>`<button data-plant="${k}" class="${k===job.pl?'on':''}" aria-pressed="${k===job.pl}">${PLANTS[k].name}</button>`).join('')}
function load(id){let j=JOBS.find(x=>x.id===id);if(!j){const r=JOBS.filter(x=>x.f&&x.pl===job.pl);j={...r[Math.floor(Math.random()*r.length)],id:'rnd',t:'Zufällige Störung',say:'„Die Anlage macht Ärger. Mehr weiß ich auch nicht.“'}}
 const c=j.pl===job.pl?S.count:0;job=j;probes=[null,null];setPlant(j.pl);S=fresh();S.count=c;S.fault=j.f?{...j.f}:null;clamp=null;sel=null;loto=0;score=100;used=0;meas=new Set;repaired=closed=liveWarn=0;logPen=[];lead=0;notes=[];told=0;noteUI();cs=j.id==='tour'?(cs<0?-1:0):cs;for(const k in SC)delete SC[k];if(j.f)flow=0;
 for(let i=0;i<12;i++)tick(.05);S.okRun=0;
 $('say').textContent=j.say;$('hints').innerHTML=!j.f?`<button id="flow" class="${flow?'on':''}">Strom zeigen</button>`:'';$('msg').textContent='';$('lotomsg').textContent='';$('done').textContent='Auftrag abschließen';$('hint').disabled=!j.h.length;jobList();view();info();lotoUI();readMeter();panel(job.id==='tour'&&cs>=0?'meter':'order');coach()}
document.addEventListener('keydown',e=>{const t=e.target.closest?.('.t');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pickT(t.dataset.t)}});
const only=n=>{const w=WIRES.filter(w=>w.a===n||w.b===n);return w.length===1?w[0].i:null};
const pickT=n=>{if(mode==='amp'){sel=n;if(only(n)!=null){clamp=clamp===only(n)?null:only(n);panel('meter')}else panel('info');info();meterUI();readMeter()}else{setLead(n);panel('meter')}};
document.addEventListener('click',e=>{let hit=e.target;if(hit.closest('#svg')&&e.detail){const nt=mode==='amp'&&near(e.clientX,e.clientY,14),w=mode==='amp'?nt||nearWire(e.clientX,e.clientY):null;hit=w||(hit.closest('.t')||mode==='amp'?hit:near(e.clientX,e.clientY,phone.matches?18:9)||(hit.closest('[data-w]')?hit:phone.matches&&tab!=='cab'?nearWire(e.clientX,e.clientY)||hit:hit))}
 const q=s=>hit.closest(s);let x;
 if(x=q('[data-tab]')){tab=x.dataset.tab;view()}
 else if(q('#flow')){flow^=1;q('#flow').classList.toggle('on',!!flow);paint()}
 else if(x=q('#dock [data-p]')){const o=x.classList.contains('on')&&!document.querySelector('aside.min');panel(x.dataset.p);if(o)document.querySelector('aside').classList.add('min');x.setAttribute('aria-expanded',!o);if(cShown>=0)marks()}
 else if(q('#note')){const v=$('lcd').textContent;if(/\d|OL/.test(v)){notes=[[mode==='amp'?wName(WIRES[clamp]):probes.join(' – '),v+(v==='OL'?'':' '+$('unit').textContent)],...notes].slice(0,8);noteUI();q('#note').textContent='Gemerkt'}}
 else if(q('#off')){if(mode==='amp')clamp=null;else{probes=[null,null];lead=0}solveAll();meterUI();readMeter()}
 else if(x=q('[data-plant]')){if(x.dataset.plant!==job.pl)load(JOBS.find(j=>j.pl===x.dataset.plant).id)}
 else if(q('#cskip')){cs=-1;coach();meterUI();panel('order')}
 else if(q('#cgo')){cs=-1;load('j1')}
 else if(x=q('[data-t]'))pickT(x.dataset.t)
 else if(x=q('[data-w]')||q('[data-sw]')){const i=+(x.dataset.w??x.dataset.sw);sel=i;if(mode==='amp'){clamp=clamp===i?null:i;panel('meter')}else panel('info');meterUI();readMeter();info()}
 else if(x=q('[data-d]')){sel=x.dataset.d;meterUI();info();panel('info')}
 else if(x=q('[data-m]')){mode=x.dataset.m;liveWarn=0;meterUI();readMeter()}
 else if(x=q('[data-l]'))doLoto(x.dataset.l)
 else if(x=q('[data-op]')){const k=x.dataset.op;if(k==='q0'&&loto){$('msg').textContent=loto>1?'Q0 ist mit deinem Schloss gesichert. Hebe zuerst die Sicherung auf.':'';if(loto===1)doLoto('x');return}S[k]^=1;S.heat=0;step(.05)}
 else if(x=q('[data-fest]')){const k=x.dataset.fest;S.fest={...S.fest,[k]:S.fest?.[k]?0:1};S[k]=S.fest[k];step(.05)}
 else if(x=q('[data-fix]')){fix(x.dataset.fix);step(.05)}
 else if(x=q('[data-law]')){law(x.dataset.law);go('lab')}
 else if(x=q('[data-lab]'))law(x.dataset.lab)});
$('mute').onclick=()=>{sv.mute=sv.mute?0:1;save();muteUI()};const muteUI=()=>{$('mute').textContent=sv.mute?'Ton aus':'Ton an';$('mute').setAttribute('aria-pressed',!!sv.mute)};
$('msg').onclick=()=>{$('msg').textContent=''};let mt;new MutationObserver(()=>{clearTimeout(mt);if($('msg').textContent)mt=setTimeout(()=>$('msg').textContent='',9000)}).observe($('msg'),{childList:true});
$('pr').onclick=()=>{lead=0;meterUI()};$('pb').onclick=()=>{lead=1;meterUI()};
$('job').onchange=e=>{if(e.target.value==='tour')cs=0;load(e.target.value)};$('done').onclick=finish;
$('hint').onclick=()=>{if(used<job.h.length){const p=document.createElement('p');p.textContent=job.h[used++];$('hints').append(p);pen(10,'Tipp');if(used>=job.h.length)$('hint').disabled=true}};
$('b-s2').onclick=()=>{S.s2^=1};
// Taster: drückt, solange der Finger drauf ist (mindestens 0,5 s). S.fest hält ihn fest, damit beide Hände zum Messen frei sind.
function taster(b,k){let t=0,id=null;const dn=()=>{S[k]=1;t=performance.now()},up=()=>{const o=S;setTimeout(()=>o[k]=o.fest?.[k]?1:0,Math.max(0,500-(performance.now()-t)))};
 const end=e=>{if(e.pointerId!==id)return;id=null;for(const n of ['pointerup','pointercancel'])document.removeEventListener(n,end,true);up()};
 b.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;for(const n of ['pointerup','pointercancel'])document.addEventListener(n,end,true);dn()};
 b.oncontextmenu=e=>e.preventDefault();b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)dn()};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')up()};b.onblur=()=>{if(id===null&&S[k])up()}}
taster($('b-s0'),'s0');taster($('b-s1'),'s1');taster($('b-s3'),'s3');

// ---------- Labor ----------
const ART='<svg viewBox="0 0 420 220" fill="none" stroke="currentColor" stroke-width="2.5" role="img">',tx=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="16" fill="currentColor" stroke="none">${ns(String(t))}</text>`,dots=(d,i)=>`<path d="${d}" stroke="var(--or)" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 14" style="animation:f ${Math.max(.15,Math.min(4,.25/Math.max(i,.001)))}s linear infinite"/>`;
const src=l=>`<circle cx="50" cy="110" r="24" fill="var(--pan)"/>`+(l==='~'?tx(50,117,'~'):tx(50,115,l.replace(' ','\u202f')));
function ser([l],els,i){const n=els.length;return ART+`<path d="M50 40H380V190H50Z"/>`+dots('M50 40H380V190H50Z',i)+src(l)+els.map((t,k)=>{const x=50+330*(k+.5)/n;return`<rect x="${x-32}" y="28" width="64" height="24" fill="var(--bg)"/>`+tx(x,76,t)}).join('')+'</svg>'}
function par(l,els,is){return ART+`<path d="M50 40H350V190H50ZM200 40V190"/>`+dots('M50 190V40H200V190H50',is[0])+dots('M200 40H350V190H200',is[1])+src(l)+els.map((t,k)=>`<rect x="${188+150*k}" y="85" width="24" height="60" fill="var(--bg)"/>`+tx(180+150*k,120,t,'end')).join('')+'</svg>'}
function charges(a,b,r){const d=40+r*65,f=Math.min(70,14+a*b/(r*r)/12);return ART+[[210-d,a,-1],[210+d,b,1]].map(([x,q,s])=>`<circle cx="${x}" cy="110" r="${12+q*.6}" fill="var(--or)" stroke="none"/>`+`<path d="M${x} 110h0"/><path stroke-width="5" d="M${x+s*26} 110h${s*Math.min(f,(s<0?x-34:386-x))}"/>`+tx(x,160,q+' µC')).join('')+tx(210,40,'r = '+de(r)+' m')+'</svg>'}
function coil(N,I){const n=Math.min(14,4+Math.round(N/200));let s=ART+`<path d="M60 110H20M360 110H400" /><rect x="60" y="80" width="300" height="60" fill="var(--bg)"/>`;for(let i=0;i<n;i++)s+=`<path stroke="var(--or)" stroke-width="5" d="M${72+i*276/n} 146L${84+i*276/n} 74"/>`;for(const k of [1,2,3])s+=`<path opacity="${Math.min(1,.25+I/8)}" d="M60 ${80-k*8}C20 ${70-k*22} 400 ${70-k*22} 360 ${80-k*8}M60 ${140+k*8}C20 ${150+k*22} 400 ${150+k*22} 360 ${140+k*8}"/>`;return s+'</svg>'}
function wave(ph,a,f){const c=['var(--or)','var(--link)','currentColor'];return ART+'<path d="M20 110H400" stroke-width="1"/>'+ph.map((p,k)=>{let d='';for(let x=0;x<=380;x+=4)d+=(d?'L':'M')+(20+x)+' '+(110-85*a*(ph.length===2&&k?.6:1)*Math.sin(x/380*4*Math.PI*f/50-p*Math.PI/180)).toFixed(1);return`<path d="${d}" stroke="${c[k]}" stroke-width="3.5"/>`}).join('')+'</svg>'}
let L=LAWS[0],vals=[],quiz=0;
const show=(o)=>nf(o[3](...vals))+' '+o[2];
const sb=t=>t.replace(/_([^\s=·,)|+/]+)/g,'<sub>$1</sub>'),ns=t=>t.replace(/_/g,'');
function law(id){L=LAWS.find(l=>l.id===id)||LAWS[0];vals=L.v.map(v=>v[4]);quiz=0;
 let g='';$('lawlist').innerHTML=LAWS.map(l=>(l.g!==g?`<h2>${g=l.g}</h2>`:'')+`<button data-lab="${l.id}" class="${l===L?'on ':''}${sv.laws[l.id]?'ok':''}">${l.n}</button>`).join('');
 {let g='',h='';for(const l of LAWS){if(l.g!==g)h+=(g?'</optgroup>':'')+`<optgroup label="${g=l.g}">`;h+=`<option value="${l.id}">${l.n}${sv.laws[l.id]?' ✓':''}</option>`}$('lawsel').innerHTML=h+'</optgroup>';$('lawsel').value=L.id}
 $('law').innerHTML=`<h2>${L.n}</h2><p class="fm">${sb(L.f)}</p><p>${sb(L.x)}</p><div class="duo"><div id="sl">${L.v.map((v,i)=>`<div class="sl"><p><label for="v${i}">${sb(v[0])} ${v[1]}</label><b id="b${i}"></b></p><button data-st="${i}|-1" aria-label="${v[1]} kleiner">−</button><input id="v${i}" type="range" min="${v[2]}" max="${v[3]}" step="${v[5]}" value="${v[4]}"><button data-st="${i}|1" aria-label="${v[1]} größer">+</button></div>`).join('')}<div id="outs"></div></div><div>${L.a?'<div id="art"></div>':''}<svg id="plot" viewBox="0 0 420 240" ${L.a?'style="margin-top:12px"':''}></svg></div></div>
 <section class="task"><h2>Erst rechnen, dann messen</h2><p id="qt">Du bekommst neue Werte, rechnest das Ergebnis aus und lässt dann nachmessen.</p><form id="qf" hidden><label for="ans" id="ql"></label><input id="ans" inputmode="decimal" autocomplete="off"><span>${L.o[0][2]}</span><button class="pri">Messen</button></form><div class="row"><button id="qn">Neue Aufgabe</button><button id="qr">Aufgabe aus zufälligem Gesetz</button></div></section>`;
 $('sl').oninput=e=>{vals[+e.target.id.slice(1)]=+e.target.value;draw()};
 $('sl').onclick=e=>{const b=e.target.closest('[data-st]');if(!b||quiz)return;const [i,s]=b.dataset.st.split('|'),v=L.v[i];vals[i]=+Math.min(v[3],Math.max(v[2],vals[i]+s*v[5])).toFixed(4);draw()};
 $('qr').onclick=()=>{let n;do n=LAWS[Math.floor(Math.random()*LAWS.length)];while(n===L);law(n.id);$('qn').click();$('qt').scrollIntoView({block:'center'})};
 $('qn').onclick=()=>{quiz=2;vals=L.v.map(v=>{const n=Math.round((v[3]-v[2])/v[5]);return+(v[2]+v[5]*Math.round(n*(.1+.8*Math.random()))).toFixed(4)});$('qf').hidden=false;$('ans').value='';$('ql').innerHTML=sb(L.o[0][0])+' = ';$('qt').innerHTML=`Gegeben: ${L.v.map((v,i)=>sb(v[0])+' = '+de(vals[i])+' '+v[6]).join(', ')}. Wie groß ist ${sb(L.o[0][0])} (${L.o[0][1]})?`;draw();$('ans').focus({preventScroll:true})};
 $('qf').onsubmit=e=>{e.preventDefault();const a=parseFloat($('ans').value.replace(/\s/g,'').replace(',','.')),r=L.o[0][3](...vals);if(isNaN(a)){$('ans').focus();return}
  const ok=Math.abs(a-r)<=Math.max(Math.abs(r)*.02,.006);if(!ok&&quiz===2){quiz=1;$('qt').innerHTML=$('qt').innerHTML.split(' Noch nicht.')[0]+' Noch nicht. Prüf Formel und Einheiten, du hast einen zweiten Versuch.';$('ans').select();return}quiz=0;$('qf').hidden=true;$('qt').innerHTML=(ok?'Richtig. ':'Nicht ganz. ')+`Gemessen: ${sb(L.o[0][0])} = ${nf(r)} ${L.o[0][2]}, deine Rechnung: ${de(a)} ${L.o[0][2]}.`+(ok?'':' Setz die Werte noch einmal in die Formel oben ein und achte auf die Einheiten.');
  if(ok){sv.laws[L.id]=1;save();document.querySelector('#lawlist .on').classList.add('ok')}draw()};
 draw()}
function draw(){L.v.forEach((v,i)=>{$('b'+i).textContent=de(vals[i])+' '+v[6];$('v'+i).value=vals[i];$('v'+i).disabled=!!quiz});document.querySelectorAll('[data-st]').forEach(b=>b.disabled=!!quiz);
 $('outs').innerHTML=L.o.map((o,i)=>`<p class="out"><span>${sb(o[0])} ${o[1]}</span><span>${quiz?'?':show(o)}</span></p>`).join('');
 if(L.a)$('art').innerHTML=L.a(...vals);
 const k=L.k||0,v=L.v[k],f=x=>L.o[0][3](...vals.map((y,i)=>i===k?x:y)),pt=[];for(let i=0;i<=80;i++){const x=v[2]+(v[3]-v[2])*i/80;pt.push([x,f(x)])}
 const cur=f(vals[k]),mx=Math.min(Math.max(...pt.map(p=>p[1])),Math.max(Math.abs(cur)*4,1e-12)),X=x=>50+350*(x-v[2])/(v[3]-v[2]),Y=y=>200-165*Math.min(1.1,Math.max(0,y/mx));
 $('plot').innerHTML=`<path d="M50 24V200H404" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="56" y="20" font-size="15" fill="currentColor">${ns(L.o[0][0])} in ${L.o[0][2]}</text><text x="404" y="226" text-anchor="end" font-size="15" fill="currentColor">${ns(v[0])}${v[6]?' in '+v[6]:''}</text><text x="50" y="226" font-size="14" fill="currentColor">${de(v[2])} bis ${de(v[3])}</text>`+(quiz?'<text x="225" y="115" text-anchor="middle" font-size="17" fill="currentColor">Kurve erscheint nach der Messung</text>':`<path d="M${pt.map(p=>X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--link)" stroke-width="4"/><circle cx="${X(vals[k])}" cy="${Y(cur)}" r="8" fill="var(--or)"/>`)}
function go(m){if(area==='jobs')jobS=S;area=m;setPlant(m==='prog'?'band':job.pl);S=m==='prog'?progS||S:jobS;for(const k of ['jobs','prog','lab']){$(k).hidden=m!==k;$('nav-'+k).classList.toggle('on',m===k)}$('sceneBox').hidden=m==='lab';document.body.className='m-'+m;if(m==='prog'){loadProg(PT.id);$('pq1').textContent='Motorschutz auslösen'}if(m==='jobs')view();scrollTo(0,0)}
$('nav-prog').onclick=()=>go('prog');$('lawsel').onchange=e=>law(e.target.value);for(const [i,s] of [['lp',-1],['ln',1]])$(i).onclick=()=>law(LAWS[(LAWS.indexOf(L)+s+LAWS.length)%LAWS.length].id);
$('nav-jobs').onclick=()=>go('jobs');$('nav-lab').onclick=()=>go('lab');
// ---------- SPS programmieren: Netzwerke aus ODER-Zweigen mit UND-Kontakten ----------
const VARS=[['I0.0','Stopp nicht gedrückt'],['I0.1','Start gedrückt'],['I0.2','Lichtstrahl frei'],['I0.3','Schütz angezogen'],['I0.4','Motorschutz ein'],['M0.0','Merker Betrieb'],['T1','Zeit 1 s abgelaufen'],['Q0.0','Bandmotor'],['Q0.1','Grüne Lampe'],['Q0.2','Rote Lampe']];
const VN=Object.fromEntries(VARS);
const pressS=(t=.4)=>{S.s1=1;sim(t);S.s1=0;sim(.3)},sim=t=>{for(let i=0;i<Math.round(t*10);i++)tick(.1)};
const c=(v,n=0)=>({v,n});
const PROGS=[
 {id:'p1',t:'Tippbetrieb',q:['Q0.0'],d:'Das Band soll laufen, solange Start gedrückt ist. Loslassen heißt anhalten.',h:'Ein einziger Kontakt reicht: Der Ausgang folgt direkt dem Taster Start.',s:{'Q0.0':[[c('I0.1')]]},
  test:ok=>{sim(1);ok('Ohne Taste steht das Band',!S.run);S.s1=1;sim(1);ok('Start gedrückt: Band läuft',S.run);S.s1=0;sim(.5);ok('Start losgelassen: Band steht',!S.run)}},
 {id:'p2',t:'Selbsthaltung mit Stopp',q:['M0.0','Q0.0'],d:'Einmal Start drücken und das Band läuft weiter. Stopp hält es an. Drückt jemand beide Taster, gewinnt Stopp.',h:'M0.0 hält sich selbst: ein Zweig mit Start, ein zweiter mit M0.0. In beiden Zweigen muss auch „Stopp nicht gedrückt“ stehen.',s:{'M0.0':[[c('I0.1'),c('I0.0')],[c('M0.0'),c('I0.0')]],'Q0.0':[[c('M0.0')]]},
  test:ok=>{sim(1);ok('Nach dem Einschalten steht das Band',!S.run);pressS();ok('Nach kurzem Start läuft es weiter',S.run);S.s0=1;sim(.5);ok('Stopp hält das Band an',!S.run);S.s1=1;sim(.5);ok('Stopp und Start zusammen: Band steht',!S.run);S.s1=0;S.s0=0;sim(.5);ok('Nach Loslassen von Stopp bleibt es aus',!S.run)}},
 {id:'p3',t:'Kiste am Bandende',q:['M0.0','Q0.0'],d:'Liegt eine Kiste in der Lichtschranke, wartet das Band. Ist sie weg, läuft es von selbst weiter.',h:'Die Lichtschranke meldet 1, wenn der Strahl frei ist. Dieser Kontakt gehört zum Bandmotor, nicht zum Merker, sonst vergisst die Anlage den Start.',s:{'M0.0':[[c('I0.1'),c('I0.0')],[c('M0.0'),c('I0.0')]],'Q0.0':[[c('M0.0'),c('I0.2')]]},
  test:ok=>{sim(.5);pressS();ok('Start: Band läuft',S.run);S.box=94;sim(.8);ok('Kiste im Strahl: Band wartet',S.beam&&!S.run);sim(3);ok('Kiste weg: Band läuft von selbst weiter',S.run&&S.count>0);S.s0=1;sim(.4);S.s0=0;sim(.4);ok('Stopp wirkt weiterhin',!S.run)}},
 {id:'p4',t:'Lampen und Motorschutz',q:['M0.0','Q0.0','Q0.1','Q0.2'],d:'Grün leuchtet im Betrieb. Löst der Motorschutz aus, geht der Betrieb aus und Rot leuchtet. Nach dem Wiedereinschalten darf das Band nicht von selbst anlaufen.',h:'„Motorschutz ein“ kommt in beide Zweige von M0.0. Rot leuchtet, wenn dieses Signal fehlt: Kontakt mit NICHT.',s:{'M0.0':[[c('I0.1'),c('I0.0'),c('I0.4')],[c('M0.0'),c('I0.0'),c('I0.4')]],'Q0.0':[[c('M0.0'),c('I0.2')]],'Q0.1':[[c('M0.0')]],'Q0.2':[[c('I0.4',1)]]},
  test:ok=>{sim(1);ok('Ruhe: beide Lampen aus',S.p1<5&&S.p2<5);pressS();ok('Betrieb: Band läuft, Grün an, Rot aus',S.run&&S.p1>20&&S.p2<5);S.q1=0;sim(.6);ok('Motorschutz aus: Grün aus, Rot an',S.p1<5&&S.p2>20);S.q1=1;sim(.6);ok('Wieder eingeschaltet: Rot aus, Band steht',S.p2<5&&!S.run)}},
 {id:'p5',t:'Schütz überwachen',q:['M0.0','Q0.0','Q0.1','T1','Q0.2'],d:'Zusätzlich soll Rot leuchten, wenn die SPS das Schütz einschaltet, aber nach 1 Sekunde noch keine Rückmeldung kommt. Beim normalen Start darf Rot nicht aufblitzen.',h:'T1 läuft, solange Q0.0 an ist und die Rückmeldung I0.3 fehlt. Rot bekommt einen zweiten Zweig mit T1.',s:{'M0.0':[[c('I0.1'),c('I0.0'),c('I0.4')],[c('M0.0'),c('I0.0'),c('I0.4')]],'Q0.0':[[c('M0.0'),c('I0.2')]],'Q0.1':[[c('M0.0')]],'T1':[[c('Q0.0'),c('I0.3',1)]],'Q0.2':[[c('I0.4',1)],[c('T1')]]},
  test:ok=>{sim(1);let r=0;S.s1=1;for(let i=0;i<20;i++){tick(.1);if(i>5)S.s1=0;if(S.p2>5)r=1}ok('Normaler Start: Rot bleibt aus',S.run&&!r);S.q1=0;sim(.5);ok('Motorschutz aus: Rot an',S.p2>20);S=Object.assign(fresh(),{prog:S.prog,fault:{t:'K1',k:'coil'}});sim(1);S.s1=1;sim(.6);S.s1=0;ok('Schütz defekt: Rot kommt nicht sofort',S.p2<5&&S.plc.Q[0]);sim(1.5);ok('Schütz defekt: Rot nach 1 Sekunde',S.p2>20)}}
];
let PT=PROGS[0],prog={},progS=null,results=null;
const clone=o=>JSON.parse(JSON.stringify(o));
const esc=t=>String(t).replace(/[&<>"]/g,m=>'&#'+m.charCodeAt(0)+';');
function getProg(i){const s=sv.prog?.[PROGS[i].id];if(s)return clone(s);const p=i?getProg(i-1):{};return Object.fromEntries(PROGS[i].q.map(q=>[q,p[q]||[[]]]))}
function loadProg(id){PT=PROGS.find(p=>p.id===id)||PROGS[0];prog=getProg(PROGS.indexOf(PT));results=null;$('ph').textContent='';restartProg();progUI()}
function restartProg(){S=progS=Object.assign(fresh(),{prog});for(let i=0;i<8;i++)tick(.05)}
const pval=v=>{const P=S.plc;return v==='M0.0'?P.M:v==='T1'?P.T>=1:v[0]==='I'?P.I[+v[3]]:P.Q[+v[3]]};
function runProg(P,p,dt){for(const q of ['M0.0','T1','Q0.0','Q0.1','Q0.2']){
  const r=(p[q]||[]).some(b=>b.length&&b.every(k=>!!pval(k.v)!==!!k.n));
  if(q==='M0.0')P.M=+r;else if(q==='T1')P.T=r?(P.T||0)+dt:0;else P.Q[+q[3]]=+r}}
function progUI(){
 $('ptask').innerHTML=PROGS.map((p,i)=>`<option value="${p.id}">${i+1}. ${p.t}${sv.pdone?.[p.id]?' ✓':''}</option>`).join('');$('ptask').value=PT.id;$('pd').textContent=PT.d;
 $('rungs').innerHTML=PT.q.map(q=>`<section class="net"><h3><span class="coil" data-c="${q}">${q}</span> ${q==='T1'?'Zeit starten (1 s)':VN[q]}</h3>${prog[q].map((b,i)=>`${i?'<p class="or">oder</p>':''}<div class="br">${b.map((k,j)=>`<span class="ct" data-v="${k.v}" data-n="${k.n}"><button data-neg="${q}|${i}|${j}" aria-label="${k.v} ${VN[k.v]} umkehren">${k.n?'<em>NICHT</em> ':''}<b>${k.v}</b> ${VN[k.v]}</button><button class="x" data-del="${q}|${i}|${j}" aria-label="${k.v} entfernen">×</button></span>`).join('')}<select data-add="${q}|${i}" id="add-${q.replace('.','')}-${i}" aria-label="Kontakt hinzufügen"><option value="">+ Kontakt</option>${VARS.map(v=>`<option value="${v[0]}">${v[0]} ${v[1]}</option>`).join('')}</select></div>`).join('')}<div class="row"><button data-or="${q}">+ Oder-Zweig</button>${prog[q].length>1?`<button data-unor="${q}">Letzten Zweig löschen</button>`:''}</div></section>`).join('');
 resUI();progLive()}
function resUI(){$('pres').innerHTML=results?`<h3>${results.every(r=>r[1])?'Alle Prüfungen bestanden':'Noch nicht ganz'}</h3><ul>${results.map(r=>`<li class="${r[1]?'y':'n'}">${r[1]?'✓':'✗'} ${r[0]}</li>`).join('')}</ul>${results.every(r=>r[1])&&PT!==PROGS.at(-1)?'<button class="pri" id="pnext">Nächste Aufgabe</button>':''}`:''}
function progLive(){document.querySelectorAll('.ct').forEach(e=>e.classList.toggle('h',!!pval(e.dataset.v)!==!!+e.dataset.n));document.querySelectorAll('.coil').forEach(e=>e.classList.toggle('h',!!pval(e.dataset.c)))}
function changed(){(sv.prog=sv.prog||{})[PT.id]=clone(prog);save();results=null;S.prog=prog;progUI()}
function testProg(){const keep=S;results=[];try{S=Object.assign(fresh(),{prog});PT.test((n,v)=>results.push([n,!!v]))}finally{S=keep}
 if(results.every(r=>r[1])){(sv.pdone=sv.pdone||{})[PT.id]=1;save();snd(660,.25)}else snd(120,.2);progUI();$('pres').scrollIntoView({block:'nearest'})}
$('prog').addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const p=(x.dataset.neg||x.dataset.del||'').split('|');
 if(x.dataset.neg){prog[p[0]][p[1]][p[2]].n^=1;changed()}
 else if(x.dataset.del){prog[p[0]][p[1]].splice(+p[2],1);changed()}
 else if(x.dataset.or){prog[x.dataset.or].push([]);changed()}
 else if(x.dataset.unor){prog[x.dataset.unor].pop();changed()}
 else if(x.id==='ptest')testProg();
 else if(x.id==='phint')$('ph').textContent=PT.h;
 else if(x.id==='psol'){if(x.dataset.sure){x.dataset.sure='';x.textContent='Lösung einsetzen';prog=clone(PT.s);changed();$('ph').textContent='Lösung eingesetzt. Lies sie Zweig für Zweig durch und probier sie am Band aus.'}else{x.dataset.sure=1;x.textContent='Dein Programm ersetzen?';setTimeout(()=>{x.dataset.sure='';x.textContent='Lösung einsetzen'},4000)}}
 else if(x.id==='pq1'){S.q1^=1;x.textContent=S.q1?'Motorschutz auslösen':'Motorschutz einschalten'}
 else if(x.id==='pnext'){loadProg(PROGS[PROGS.indexOf(PT)+1].id);$('prog').scrollIntoView()}});
$('prog').addEventListener('change',e=>{const a=e.target.dataset.add;if(a&&e.target.value){const [q,i]=a.split('|');prog[q][i].push(c(e.target.value));changed()}else if(e.target.id==='ptask')loadProg(e.target.value)});
// ---------- Start ----------
const hot=window.claude?.hot;
function start(d){d=d||{};save();muteUI();if(d.pt)PT=PROGS.find(p=>p.id===d.pt)||PT;cs=d.cs??(Object.keys(sv.jobs).length?-1:0);const jj=JOBS.some(j=>j.id===d.job)?d.job:'tour';load(jj);law(d.law||'ohm');
 if(d.S&&d.job===jj){S={...fresh(),...d.S};({score,used,loto,repaired,closed,logPen,probes,mode,tab,notes=[]}=d.g);noteUI();if(job.f)$('hints').innerHTML='';job.h.slice(0,used).forEach(t=>{const p=document.createElement('p');p.textContent=t;$('hints').append(p)});if(closed)$('done').textContent='Nächster Auftrag';$('hint').disabled=used>=job.h.length;view();lotoUI();info()}
 go(d.m||'jobs');requestAnimationFrame(frame)}
hot?.snapshot?.(()=>({job:job.id,law:L.id,m:area,pt:PT.id,cs,S:area==='jobs'?S:jobS,g:{score,used,loto,repaired,closed,logPen,probes,mode,tab,notes}}));
hot?.ready?hot.ready(start):start(hot?.data);
