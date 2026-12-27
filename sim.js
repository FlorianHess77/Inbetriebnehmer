// ---------- Schaltung: Klemmen, Adern, Bauteile. Alles wird per Knotenpotentialverfahren gerechnet ----------
let DEV={
 X0:{n:'Einspeisung',d:'Netz 3/N/PE 400/230 V, 50 Hz. Steht auch bei ausgeschaltetem Hauptschalter unter Spannung.',w:130,b:['L1','L2','L3','N','PE'],fix:0},
 Q0:{n:'Hauptschalter',d:'Trennt die ganze Anlage dreipolig vom Netz. Abschließbar.',w:112,t:['1','3','5'],b:['2','4','6'],fix:1},
 Q1:{n:'Motorschutzschalter',d:'Eingestellt auf 3,6 A. Löst bei Überlast verzögert und bei Kurzschluss (etwa 13-facher Wert) sofort aus. Den kurzen Anlaufstrom hält er aus. Leichte Überlast läuft im Spiel schneller ab als in echt. Hilfskontakt 13/14 meldet an die SPS.',w:140,t:['1','3','5','13'],b:['2','4','6','14'],fix:1},
 K1:{n:'Schütz Bandmotor',d:'Spule A1/A2: 24 V DC, 96 Ω. Zieht ab etwa 17 V an. Hauptkontakte 1/2, 3/4, 5/6, Hilfskontakt 13/14 als Rückmeldung.',w:160,t:['A1','1','3','5','13'],b:['A2','2','4','6','14'],fix:1},
 F1:{n:'Leitungsschutzschalter',d:'B6, schützt die Zuleitung zum Netzteil.',w:52,t:['1'],b:['2'],fix:1},
 T1:{n:'Netzteil 24 V DC',d:'Macht aus 230 V AC geregelte 24 V DC.',w:160,t:['L','N'],b:['+','-'],fix:1},
 F2:{n:'Feinsicherung 24 V',d:'4 A. Schützt den Steuerstromkreis. In Ordnung: unter 1 Ω.',w:52,t:['1'],b:['2'],fix:1},
 X1:{n:'Verteilerklemmen 24 V / 0 V',d:'Von hier geht die Steuerspannung zu allen Geräten.',w:104,t:['24V'],b:['0V'],fix:0},
 A1:{n:'SPS',d:'Eingänge I: 24 V = Signal 1. Ausgänge Q schalten 24 V von Klemme 2L+ durch.',w:658,t:['L+','M','I0.0','I0.1','I0.2','I0.3','I0.4'],b:['2L+','Q0.0','Q0.1','Q0.2'],fix:1},
 S2:{n:'Not-Halt',d:'Öffner 11/12. Trennt die Versorgung der SPS-Ausgänge. (Vereinfacht: In echten Anlagen sitzt hier ein zweikanaliges Sicherheitsrelais.)',w:92,t:['11','12'],fix:1},
 S0:{n:'Taster Stopp',d:'Öffner 11/12. In Ruhe geschlossen, damit ein Drahtbruch die Anlage stoppt.',w:92,t:['11','12'],fix:1},
 S1:{n:'Taster Start',d:'Schließer 13/14. In Ruhe offen.',w:92,t:['13','14'],fix:1},
 P1:{n:'Meldeleuchte grün',d:'Leuchtet, wenn die Anlage gestartet ist. 24 V, 500 Ω.',w:92,t:['1','2'],fix:1},
 P2:{n:'Meldeleuchte rot',d:'Leuchtet bei Störung. 24 V, 500 Ω.',w:92,t:['1','2'],fix:1},
 B1:{n:'Lichtschranke Bandende',d:'PNP, 24 V DC. Freier Lichtstrahl: Q führt 24 V. Kiste im Strahl oder Fehler: 0 V.',w:120,t:['+','-','Q'],fix:1},
 M1:{n:'Bandmotor',d:'Asynchronmotor 1,5 kW, 400 V Stern, 3,4 A. Je Wicklung 5 Ω, also 10 Ω zwischen zwei Klemmen. Beim Anlauf und wenn er blockiert, zieht er etwa das Sechsfache, rund 20 A.',w:186,t:['U','V','W','PE'],fix:1}
};
// Schrankaufbau: Reihen von oben nach unten, die letzte liegt draußen an der Maschine
function place(D,rows){const RY={},DUCT=[[10,58]],n=rows.length,four=n>3;let y=84;
 rows.forEach((ks,i)=>{const r=i+1,f=r===n,h=f?166:114,L=f?8:58,R=f?992:942,sum=ks.reduce((a,k)=>a+D[k].w,0),g=Math.min(f?20:32,(R-L-sum)/Math.max(1,ks.length-1));
  RY[r]=[y,h];let x=L+(R-L-sum-g*(ks.length-1))/2;for(const k of ks){D[k].r=r;D[k].x=x;x+=D[k].w+g}
  if(!f){const d=r===n-1?(four?96:112):(four?80:88);DUCT.push([y+h+14,d]);y+=h+d+(r===n-1?32:28)}});
 return{RY,DUCT,n,H:y+182}}
DEV.A1.w=536;
const bandCab=place(DEV,[['X0','Q0','F1','T1','F2','X1'],['Q1','K1','A1'],['S2','S0','S1','P1','P2','B1','M1']]);
const mkWires=l=>l.map((w,i)=>({i,id:'W'+(i+1),a:w[0],b:w[1],c:w[2]}));
let WIRES=mkWires([
 ['X0:L1','Q0:1','p'],['X0:L2','Q0:3','p'],['X0:L3','Q0:5','p'],
 ['Q0:2','Q1:1','p'],['Q0:4','Q1:3','p'],['Q0:6','Q1:5','p'],
 ['Q1:2','K1:1','p'],['Q1:4','K1:3','p'],['Q1:6','K1:5','p'],
 ['K1:2','M1:U','p'],['K1:4','M1:V','p'],['K1:6','M1:W','p'],['X0:PE','M1:PE','e'],
 ['Q0:2','F1:1','p'],['F1:2','T1:L','p'],['X0:N','T1:N','n'],['T1:-','X0:PE','e'],
 ['T1:+','F2:1','d'],['F2:2','X1:24V','d'],['T1:-','X1:0V','m'],
 ['X1:24V','A1:L+','d'],['X1:0V','A1:M','m'],
 ['X1:24V','S0:11','d'],['S0:12','A1:I0.0','d'],
 ['X1:24V','S1:13','d'],['S1:14','A1:I0.1','d'],
 ['X1:24V','B1:+','d'],['X1:0V','B1:-','m'],['B1:Q','A1:I0.2','d'],
 ['X1:24V','K1:13','d'],['K1:14','A1:I0.3','d'],
 ['X1:24V','Q1:13','d'],['Q1:14','A1:I0.4','d'],
 ['X1:24V','S2:11','d'],['S2:12','A1:2L+','d'],
 ['A1:Q0.0','K1:A1','d'],['K1:A2','X1:0V','m'],
 ['A1:Q0.1','P1:1','d'],['P1:2','X1:0V','m'],
 ['A1:Q0.2','P2:1','d'],['P2:2','X1:0V','m']
]);
// Anlagen: gemeinsame Rechnung, eigene Geräte, Adern, SPS-Programm und Mechanik
const PLANTS={band:{name:'Förderband',DEV,WIRES,cab:bandCab,nI:5,nQ:3,K:['K1'],retry:'das Band etwa 3 Sekunden laufen zu lassen',ops:{s1:'Start'},
 branches(R,sw){
  for(const [a,b] of [['1','2'],['3','4'],['5','6']])sw('K1',a,b,S.k1&&!F('K1','main'+a));
  sw('K1','13','14',S.k1&&!F('K1','aux'));if(!F('K1','coil'))R('K1:A1','K1:A2',96);
  R('B1:+','B1:-',F('B1','short')?.2:1200);if(S.b1on)R('B1:+','B1:Q',.5)},
 sensor(){S.b1on=!F('B1')&&!S.beam&&Vdc&&uDC('B1:+','B1:-')>10?1:0},
 plc(P,dt){
  P.M=(P.I[1]||P.M)&&P.I[0]&&P.I[4]?1:0;P.Q[0]=P.M&&P.I[2]?1:0;P.Q[1]=P.M;
  P.tf=P.Q[0]&&!P.I[3]?P.tf+dt:0;P.Q[2]=!P.I[4]||P.tf>1?1:0},
 mech(dt){runMotor(dt);
  if(S.lift>0){S.lift+=dt;S.beam=0;if(S.lift>1.4){S.lift=0;S.box=0;S.count++}}
  else{if(S.run)S.box=Math.min(100,S.box+dt*17*S.n);S.beam=S.box>=96?1:0;if(S.beam){S.wait+=dt;if(S.wait>1.5){S.wait=0;S.lift=.01}}}
  if(S.run&&S.plc.I[3]&&S.p1>20&&S.p2<5)S.okRun+=dt}
}};
let PL,NODES,NI,N;
function usePlant(id){PL=PLANTS[id];({DEV,WIRES}=PL);NODES=[];for(const k in DEV)for(const t of [...(DEV[k].t||[]),...(DEV[k].b||[])])NODES.push(k+':'+t);
 NODES.push('M1:*');NI=Object.fromEntries(NODES.map((n,i)=>[n,i]));N=NODES.length;Vac=Vdc=null}

// Fehler: t = Ziel (Bauteil oder Ader 'a|b'), k = Art. S.fault ist ein Fehler, eine Liste (Meister) oder null.
// 'vib' ist ein Wackelkontakt: Die Ader öffnet erst, wenn der Motor eine Weile läuft, und hat im Stillstand wieder Kontakt.
const fresh=()=>({q0:1,q1:1,f1:1,f2:1,k1:0,s0:0,s1:0,s2:0,heat:0,k2:0,s3:0,pos:0,fork:0,go:0,plc:{on:0,I:Array(PL.nI).fill(0),Q:Array(PL.nQ).fill(0),M:0,M2:0,tf:0},psu:0,run:0,hum:0,n:0,asym:0,dir:0,on:0,im:[0,0,0],box:0,wait:0,lift:0,count:0,okRun:0,t:0,vib:0,fault:null,...PL.init?.()});
const faults=()=>S.fault?[].concat(S.fault):[],F=(t,k)=>S.fault?faults().some(f=>f.t===t&&(!k||f.k===k)):false;
let S,Vac,Vdc;usePlant('band');S=fresh();

// ---- Motor ----
// w: Wicklungen, z: Impedanz bei Nennlast, r: Kupferwiderstand, un: Nennspannung je Wicklung, br: Wicklung beim Fehler "open", za: Impedanz bei Schieflast im Lauf
const STAR={w:['U','V','W'].map(p=>['M1:'+p,'M1:*']),z:[54,41],r:5,un:231,br:2,za:.5,off:8},motor=()=>PL.motor||STAR;
// Stillstand: sechsfacher Strom. Erst nahe der Nenndrehzahl sinkt er auf den Nennwert.
const zf=()=>S.asym&&S.n>.5?motor().za:1/6+5/6*S.n**6;
// Zerlegt die Wicklungsspannungen in mitlaufendes (p) und gegenlaufendes Drehfeld (m). Drehmoment ~ p² − m².
function runMotor(dt,held){
 const M=motor(),V=M.w.map(([a,b],i)=>i===M.br&&F('M1','open')?[0,0]:[Vac[NI[a]][0]-Vac[NI[b]][0],Vac[NI[a]][1]-Vac[NI[b]][1]]);
 const seq=s=>{let x=0,y=0;V.forEach(([u,v],i)=>{const c=Math.cos(i*2*Math.PI/3),d=s*Math.sin(i*2*Math.PI/3);x+=u*c-v*d;y+=u*d+v*c});return Math.hypot(x,y)/3/M.un};
 const p=seq(1),m=seq(-1),T=p*p-m*m,on=Math.max(p,m)>.1,turn=on&&Math.abs(T)>.1,z=Math.hypot(...M.z)*zf();
 S.im=V.map(v=>Math.hypot(...v)/z);
 if(turn&&Math.sign(T)!==S.dir){S.dir=Math.sign(T);S.n=0}
 S.asym=on&&Math.min(p,m)>.25*Math.max(p,m)?1:0;
 // Ein laufender Motor dreht auch mit pulsierendem Feld weiter, ein stehender läuft damit nicht an
 const to=held||!on?0:S.asym?(turn||S.n>.5?.8:0):Math.abs(T)<.5?.95:1,k=held?20:!on?M.off:turn?5*Math.abs(T):1;
 S.n+=(to-S.n)*Math.min(1,k*dt);if(Math.abs(to-S.n)<.02)S.n=to;
 S.hum=on&&!turn&&S.n<=.5?1:0;S.run=on&&!S.hum&&!held?1:0;S.on=on?1:0}

function branches(ac){
 const L=[],R=(a,b,r,x=0)=>{const d=r*r+x*x;L.push([a,b,r/d,-x/d])};
 const fs=faults(),x=fs.find(f=>f.k==='swap');
 for(const w of WIRES){const k=w.a+'|'+w.b,hit=fs.find(f=>f.t===k&&f.k!=='swap'&&(f.k!=='vib'||S.vib>1.5));
  // swap: zwei Adern sind am falschen Ende angeklemmt
  w.e=x&&k===x.t?x.alt.split('|')[1]:x&&k===x.alt?x.t.split('|')[1]:w.b;w.R=hit?(hit.k==='loose'?80:1e12):.02;R(w.a,w.e,w.R)}
 const sw=(d,a,b,on)=>on&&R(d+':'+a,d+':'+b,.01);
 for(const [a,b] of [['1','2'],['3','4'],['5','6']]){
  sw('Q0',a,b,S.q0);sw('Q1',a,b,S.q1)}
 sw('Q1','13','14',S.q1);PL.branches(R,sw);
 sw('F1','1','2',S.f1);if(S.f2)R('F2:1','F2:2',.05);
 sw('S0','11','12',!S.s0&&!F('S0'));sw('S1','13','14',S.s1&&!F('S1'));sw('S2','11','12',!S.s2&&!F('S2'));
 if(!F('P1'))R('P1:1','P1:2',500);R('P2:1','P2:2',500);
 R('A1:L+','A1:M',150);for(let i=0;i<PL.nI;i++)R('A1:I0.'+i,'A1:M',5000);
 for(let i=0;i<PL.nQ;i++)if(S.plc.on&&S.plc.Q[i]&&!(i===0&&F('A1')))R('A1:2L+','A1:Q0.'+i,.1);
 const z=zf(),m=motor();m.w.forEach(([a,b],i)=>{if(!(i===m.br&&F('M1','open')))ac?R(a,b,m.z[0]*z,m.z[1]*z):R(a,b,m.r)});
 if(F('M1','earth'))R('M1:U','M1:PE',1.5);
 ac?R('T1:L','T1:N',1000):R('T1:L','T1:N',4e5);
 if(!S.psu)R('T1:+','T1:-',1e4);
 return L;
}
// Komplexes Gauß-Verfahren; src: [a,b|null,G,I_re,I_im] Norton-Quellen (Strom fließt aus b nach a)
function solve(L,src){
 const W=2*(N+1),A=[];for(let i=0;i<N;i++){A.push(new Float64Array(W));A[i][2*i]=1e-11}
 const st=(a,b,g,h)=>{const i=NI[a];A[i][2*i]+=g;A[i][2*i+1]+=h;if(b!=null){const j=NI[b];A[j][2*j]+=g;A[j][2*j+1]+=h;A[i][2*j]-=g;A[i][2*j+1]-=h;A[j][2*i]-=g;A[j][2*i+1]-=h}};
 for(const [a,b,g,h] of L)st(a,b,g,h);
 for(const [a,b,g,x,y] of src){if(g)st(a,b,g,0);A[NI[a]][2*N]+=x;A[NI[a]][2*N+1]+=y;if(b!=null){A[NI[b]][2*N]-=x;A[NI[b]][2*N+1]-=y}}
 for(let c=0;c<N;c++){
  let p=c,m=0;for(let r=c;r<N;r++){const q=Math.abs(A[r][2*c])+Math.abs(A[r][2*c+1]);if(q>m){m=q;p=r}}
  [A[c],A[p]]=[A[p],A[c]];const P=A[c],d=P[2*c]**2+P[2*c+1]**2,ir=P[2*c]/d,ii=-P[2*c+1]/d;
  for(let r=c+1;r<N;r++){const Q=A[r],a=Q[2*c],b=Q[2*c+1];if(!a&&!b)continue;const fr=a*ir-b*ii,fi=a*ii+b*ir;
   for(let k=2*c;k<W;k+=2){const u=P[k],v=P[k+1];if(u||v){Q[k]-=fr*u-fi*v;Q[k+1]-=fr*v+fi*u}}}
 }
 const V=[];for(let r=N-1;r>=0;r--){const P=A[r];let x=P[2*N],y=P[2*N+1];
  for(let k=r+1;k<N;k++){x-=P[2*k]*V[k][0]-P[2*k+1]*V[k][1];y-=P[2*k]*V[k][1]+P[2*k+1]*V[k][0]}
  const d=P[2*r]**2+P[2*r+1]**2;V[r]=[(x*P[2*r]+y*P[2*r+1])/d,(y*P[2*r]-x*P[2*r+1])/d]}
 return V;
}
const earth=[['X0:N',null,20,0,0],['X0:PE',null,20,0,0]];
const mains=on=>[0,1,2].map(i=>{const a=-i*2*Math.PI/3,g=5;return['X0:L'+(i+1),null,g,on*230*g*Math.cos(a),on*230*g*Math.sin(a)]});
let probes=[null,null];
const meterLoad=()=>probes[0]in NI&&probes[1]in NI&&probes[0]!==probes[1]?[[probes[0],probes[1],1e-7,0]]:[];
function solveAll(){
 const m=meterLoad();
 Vac=solve([...branches(1),...m],[...mains(1),...earth]);
 Vdc=solve([...branches(0),...m],[...mains(0),...earth,...(S.psu?[['T1:+','T1:-',20,480,0]]:[])]);
}
const uAC=(a,b)=>Math.hypot(Vac[NI[a]][0]-Vac[NI[b]][0],Vac[NI[a]][1]-Vac[NI[b]][1]);
const uDC=(a,b)=>Vdc[NI[a]][0]-Vdc[NI[b]][0];
const iW=w=>w.R>1e9?0:Math.hypot(uAC(w.a,w.e),uDC(w.a,w.e))/w.R;
function ohm(a,b){
 if(uAC(a,b)>.5||Math.abs(uDC(a,b))>.1)return'live';
 if(a===b)return 0;
 const V=solve(branches(0),[...mains(0),...earth,[a,b,0,1e-3,0]]);
 return Math.abs(V[NI[a]][0]-V[NI[b]][0])/1e-3;
}
function tick(dt){
 S.t+=dt;
 PL.sensor();
 solveAll();
 const ev=[];
 // Netzteil, Sicherung, Schütz
 const psu=uAC('T1:L','T1:N')>180&&!F('T1')?1:0;
 const i2=Math.abs(uDC('F2:1','F2:2'))/.05;
 if(S.f2&&i2>4){S.f2=0;ev.push('fuse')}
 for(const d of PL.K){const q=d.toLowerCase(),uc=uDC(d+':A1',d+':A2'),k=F(d,'weld')&&S[q]?1:F(d,'coil')?0:S[q]?uc>10?1:0:uc>17?1:0;
  if(k!==S[q]){S[q]=k;ev.push('clack')}}
 S.psu=psu;
 // Motorschutz
 const iq=Math.max(...WIRES.slice(3,6).map(w=>iW(w)));
 // Thermisch: blockierter Motor etwa 10 s wie in echt, leichte Überlast im Zeitraffer. Magnetisch: 13-facher Einstellwert.
 if(S.q1){const In=PL.In||4;if(iq>In*11.7){S.q1=0;S.trip='Kurzschluss';ev.push('trip')}
  else if(iq>In){S.heat+=dt*Math.max(.8,iq/In/5);if(S.heat>10){S.q1=0;S.trip='Überlast';ev.push('trip')}}else S.heat=Math.max(0,S.heat-dt)}else S.heat=0;
 // SPS
 const P=S.plc;P.on=uDC('A1:L+','A1:M')>19?1:0;
 for(let i=0;i<PL.nI;i++)P.I[i]=P.on&&uDC('A1:I0.'+i,'A1:M')>11?1:0;
 if(P.on&&S.prog)runProg(P,S.prog,dt);
 else if(P.on)PL.plc(P,dt);
 else{P.M=P.M2=0;P.Q=P.Q.map(()=>0);P.tf=P.T=0}
 S.p1=Math.max(0,uDC('P1:1','P1:2'))*(F('P1')?0:1);S.p2=Math.max(0,uDC('P2:1','P2:2'));
 PL.mech(dt);S.vib=S.run?S.vib+dt:0;
 return ev;
}
