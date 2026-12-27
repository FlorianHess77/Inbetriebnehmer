// ---------- Bauen: Geräte selbst verdrahten, einschalten, prüfen lassen, Fehler suchen ----------
// Nutzt die Knotenrechnung aus sim.js und das Schrankbild aus grafik.js, hat aber eigene Geräte, Adern und Zustände.
const BAU=(()=>{
const c3=['1','3','5'],d3=['2','4','6'];
// Gerätearten: r = Reihe im Schrank (1 Versorgung, 2 Schütze, 3 draußen)
const TYP={
 X0:{r:1,n:'Einspeisung',w:130,b:['L1','L2','L3','N','PE'],d:'Netz 400/230 V hinter dem Hauptschalter. Zwischen zwei Außenleitern liegen 400 V, gegen N 230 V.'},
 F1:{r:1,n:'Leitungsschutzschalter',w:52,t:['1'],b:['2'],d:'B10. Schützt die Leitung: bei Überlast über ein Bimetall, bei Kurzschluss sofort über eine Magnetspule.'},
 T1:{r:1,n:'Netzteil 24 V DC',w:160,t:['L','N'],b:['+','-'],d:'Macht aus 230 V Wechselspannung 24 V Gleichspannung für die Steuerung. Der Minuspol ist innen geerdet.'},
 Q1:{r:1,n:'Motorschutzschalter',w:176,t:[...c3,'13','21'],b:[...d3,'14','22'],d:'Eingestellt auf 3,6 A. Eingeschaltet ist 13/14 zu und 21/22 offen. Löst er aus, ist es umgekehrt.'},
 K1:{r:2,n:'Schütz',w:216,t:['A1',...c3,'13','21','33'],b:['A2',...d3,'14','22','34'],d:'Spule A1/A2 für 24 V DC, 96 Ω. Hauptkontakte 1/2, 3/4, 5/6 für den Motor. 13/14 und 33/34 schließen, 21/22 öffnet, wenn er anzieht.'},
 KT:{r:2,n:'Zeitrelais',w:112,t:['A1','15'],b:['A2','18'],d:'Anzugverzögert, 3 Sekunden: Liegt die Spule A1/A2 so lange an 24 V, schließt 15/18.'},
 S2:{r:3,n:'Not-Halt',w:92,t:['11','12'],s:'Not-Halt',d:'Öffner 11/12, rastet ein. (Vereinfacht: Echte Maschinen brauchen dafür meist ein zweikanaliges Sicherheitsrelais.)'},
 S0:{r:3,n:'Taster Stopp',w:92,t:['11','12'],s:'Stopp',d:'Öffner 11/12. In Ruhe geschlossen: Reißt die Ader, bleibt der Motor stehen, statt sich nicht mehr stoppen zu lassen.'},
 S1:{r:3,n:'Taster Start',w:92,t:['13','14'],s:'Start',d:'Schließer 13/14. Nur solange du drückst, geht Strom durch.'},
 WS:{r:3,n:'Wechselschalter',w:104,t:['1','2','4'],s:'Wechsel',d:'Verbindet 1 entweder mit 2 oder mit 4. Aus ist er nie, er schaltet nur um.'},
 P1:{r:3,n:'Meldeleuchte grün',w:92,t:['1','2'],s:'Betrieb',d:'24 V DC, 500 Ω. Sie verträgt keine 230 V.'},
 P2:{r:3,n:'Meldeleuchte rot',w:92,t:['1','2'],s:'Störung',d:'24 V DC, 500 Ω. Sie verträgt keine 230 V.'},
 E1:{r:3,n:'Lampe 230 V',w:104,t:['L','N','PE'],s:'Flurlampe',d:'230 V, 23 W. Metallgehäuse, darum gehört der Schutzleiter dran.'},
 M1:{r:3,n:'Drehstrommotor',w:186,t:['U','V','W','PE'],s:'Motor',d:'1,5 kW, 400 V Stern, 3,4 A. L1-L2-L3 an U-V-W dreht rechts. Zwei Phasen vertauscht: Er dreht links.'}};
// Feste Namen je Geräteart, damit Bild und Plan zusammenpassen
const NAMEN={X0:['X0'],F1:['F1'],T1:['T1'],Q1:['Q1'],K1:['K1','K2','K3'],KT:['KT1'],S2:['S2'],S0:['S0','S4'],S1:['S1','S3'],WS:['S5','S6'],P1:['P1'],P2:['P2'],E1:['E1'],M1:['M1','M2']};
const typ=k=>Object.keys(NAMEN).find(t=>NAMEN[t].includes(k));

// ---------- Aufgaben: Leistungsteil (pw), Steuerung (st) als Strompfade von oben nach unten ----------
// 'K1' Schließer, 'K1!' Öffner, 'K1+' zweiter Schließer, 'K1~' Spule; eine Liste im Pfad heißt parallel
const EL={S0:['11','12','nc'],S2:['11','12','nc'],S1:['13','14','no'],P1:['1','2','la'],P2:['1','2','la'],F1:['1','2','fu'],E1:['L','N','la'],KT:['15','18','no'],'KT~':['A1','A2','sp'],Q1:['13','14','no'],'Q1!':['21','22','nc'],K1:['13','14','no'],'K1!':['21','22','nc'],'K1+':['33','34','no'],'K1~':['A1','A2','sp']};
const el=s=>{const m=s.replace(/[!+~]$/,''),x=EL[typ(m)+s.slice(m.length)];return{d:m,a:m+':'+x[0],b:m+':'+x[1],k:x[2]}};
const PR=[
 {id:'b1',t:'Klingelknopf mit Lampe',d:['X0','T1','S1','P1'],vor:1,st:[['S1','P1']],s:{S1:'Ruf',P1:'Ruf'},
  say:'Drückt jemand den Taster, soll die Lampe leuchten. Dein erster Stromkreis: von Plus durch den Taster und die Lampe zurück zu Minus.',
  *test(t){yield 1;t.chk('Lampe ist aus, solange niemand drückt',t.u('P1')<5,'Die Lampe hängt direkt an 24 V. Der Taster muss dazwischen.');t.set('S1',1);yield .6;t.chk('Taster gedrückt: Lampe leuchtet',t.u('P1')>20,'Verfolge den Weg von + über 13/14 und die Lampe bis −.');t.set('S1',0);yield .6;t.chk('Losgelassen: Lampe geht aus',t.u('P1')<5)}},
 {id:'b2',t:'Wechselschaltung im Flur',d:['X0','F1','S5','S6','E1'],bus:['X0:L1','X0:N'],pe:['E1:PE'],st:[['F1','WS','E1']],s:{S5:'Tür vorn',S6:'Tür hinten'},
  say:'Der Flur hat zwei Türen. An jeder soll man das Licht ein- und ausschalten können, egal wie der andere Schalter steht.',
  *test(t){yield .6;const l=()=>t.u('E1')>200,v=[l()];for(const k of ['S5','S6','S5','S6']){t.tog(k);yield .6;v.push(l());t.chk(`Schalter ${t.name(k)} schaltet um`,v.at(-1)!==v.at(-2),'Zwischen den Schaltern laufen zwei Adern: 2 an 2 und 4 an 4. Klemme 1 geht zur Sicherung und zur Lampe.')}
   if(!l()){t.tog('S5');yield .4}t.set('F1',0);yield .4;t.chk('Leitungsschutzschalter schaltet alles ab',!l()&&t.volt('E1:L','X0:N')<50&&t.volt('S5:1','X0:N')<50&&t.volt('S6:1','X0:N')<50,'F1 muss gleich nach L1 kommen, vor den Schaltern.');t.chk('Schutzleiter an der Lampe',t.con('X0:PE','E1:PE'),'PE von der Einspeisung an PE der Lampe.')}},
 {id:'b3',t:'Motor im Tippbetrieb',d:['X0','T1','Q1','K1','S1','M1'],vor:1,pw:['K1'],st:[['Q1','S1','K1~']],s:{S1:'Tippen'},
  say:'Der Motor soll nur laufen, solange du drückst. Der Taster schaltet 24 V, das Schütz schaltet die 400 V.',
  *test(t){yield 1;t.chk('Motor steht nach dem Einschalten',!t.m().on);t.set('S1',1);yield 1;t.chk('Taster gedrückt: Schütz K1 zieht an',t.k('K1'),'Weg: T1:+, Q1 13/14, Taster 13/14, K1:A1. Und K1:A2 an T1:−.');yield* lauf(t,1);t.set('S1',0);yield .8;t.chk('Losgelassen: Motor geht aus',!t.k('K1')&&!t.m().on);
   t.set('S1',1);yield .6;t.set('Q1',0);yield .6;t.chk('Motorschutz ausgelöst: Schütz fällt ab',!t.k('K1'),'Der Hilfskontakt Q1 13/14 gehört vor die Spule.');t.set('S1',0);t.chk('Schutzleiter am Motor',t.con('X0:PE','M1:PE'),'PE von der Einspeisung an PE des Motors.')}},
 {id:'b4',t:'Motorstarter mit Selbsthaltung',d:['X0','T1','Q1','K1','S2','S0','S1','P1','P2','M1'],vor:1,pw:['K1'],st:[['Q1','S2','S0',[['S1'],['K1']],'K1~'],['K1+','P1'],['Q1!','P2']],
  say:'Der Klassiker: kurz auf Start tippen, und der Motor läuft weiter, bis jemand stoppt. Grün meldet Betrieb, Rot meldet den ausgelösten Motorschutz.',
  *test(t){yield 1;t.chk('Motor steht nach dem Einschalten',!t.m().on);yield* tipp(t,'S1');t.chk('Selbsthaltung: Motor läuft nach dem Loslassen weiter',t.k('K1'),'Der Schließer K1 13/14 liegt parallel zum Taster Start.');yield* lauf(t,1);t.chk('Grüne Lampe leuchtet bei Betrieb',t.u('P1')>20&&t.u('P2')<5,'Grün hängt am Schließer K1 33/34, Rot am Öffner Q1 21/22.');
   yield* tipp(t,'S0');t.chk('Stopp hält den Motor an',!t.k('K1')&&t.u('P1')<5);yield* tipp(t,'S1');t.set('S2',1);yield .6;t.chk('Not-Halt schaltet ab',!t.k('K1'),'Der Öffner S2 11/12 liegt in Reihe vor der Spule, auch vor der Selbsthaltung.');t.set('S2',0);yield .6;t.chk('Nach dem Entriegeln bleibt der Motor aus',!t.k('K1'));
   yield* tipp(t,'S1');t.set('Q1',0);yield .6;t.chk('Motorschutz ausgelöst: Schütz aus, Rot an',!t.k('K1')&&t.u('P2')>20,'Q1 13/14 vor die Spule, Q1 21/22 zur roten Lampe.');t.set('Q1',1);yield .6;t.chk('Kein Selbstanlauf nach dem Wiedereinschalten',!t.k('K1')&&t.u('P2')<5);t.chk('Schutzleiter am Motor',t.con('X0:PE','M1:PE'),'PE von der Einspeisung an PE des Motors.')}},
 {id:'b5',t:'Wendeschaltung rechts und links',d:['X0','T1','Q1','K1','K2','S0','S1','S3','M1'],vor:1,pw:['K1','K2'],st:[['Q1','S0',[[[['S1'],['K1']],'K2!','K1~'],[[['S3'],['K2']],'K1!','K2~']]]],s:{S1:'Rechts',S3:'Links',K1:'rechts',K2:'links'},
  say:'Zwei Schütze, zwei Drehrichtungen: K2 vertauscht zwei Phasen. Ziehen beide gleichzeitig an, gibt es einen Kurzschluss. Darum sperren sie sich gegenseitig.',
  *test(t){yield 1;t.chk('Motor steht nach dem Einschalten',!t.m().on);yield* tipp(t,'S1');t.chk('Rechts: K1 zieht an und hält',t.k('K1')&&!t.k('K2'));yield* lauf(t,1);yield* tipp(t,'S3');t.chk('Links gedrückt, während rechts läuft: K2 bleibt gesperrt',t.k('K1')&&!t.k('K2'),'Der Öffner K1 21/22 muss vor die Spule von K2.');yield* tipp(t,'S0');t.chk('Stopp hält den Rechtslauf an',!t.k('K1')&&!t.k('K2'));
   yield* tipp(t,'S3');t.chk('Links: K2 zieht an und hält',t.k('K2')&&!t.k('K1'));yield* lauf(t,-1);yield* tipp(t,'S1');t.chk('Rechts gedrückt, während links läuft: K1 bleibt gesperrt',t.k('K2')&&!t.k('K1'),'Der Öffner K2 21/22 muss vor die Spule von K1.');yield* tipp(t,'S0');t.chk('Stopp hält den Linkslauf an',!t.k('K1')&&!t.k('K2'));
   yield* tipp(t,'S1');t.set('Q1',0);yield .6;t.chk('Motorschutz ausgelöst: Schütz fällt ab',!t.k('K1'),'Q1 13/14 gehört vor beide Spulen.');t.set('Q1',1);t.chk('Schutzleiter am Motor',t.con('X0:PE','M1:PE'),'PE von der Einspeisung an PE des Motors.')}},
 {id:'b6',t:'Anlauf mit Vorwarnung',d:['X0','T1','Q1','K1','K2','KT1','S0','S1','P1','M1'],vor:1,pw:['K2'],st:[['Q1','S0',[['S1'],['K1']],[['K1~'],['KT1~']]],['K1+',[['KT1','K2~'],['K2!','P1']]]],s:{P1:'Warnung',K1:'Betrieb',K2:'Motor'},
  say:'Bevor ein langes Förderband losläuft, muss es warnen. Nach dem Start leuchtet erst drei Sekunden die Warnlampe, dann läuft der Motor und die Lampe geht aus.',
  *test(t){yield 1;t.chk('Alles aus nach dem Einschalten',!t.m().on&&t.u('P1')<5);yield* tipp(t,'S1');t.chk('Start: K1 hält sich selbst',t.k('K1'));t.chk('Warnlampe leuchtet, Motor steht noch',t.u('P1')>20&&!t.m().on,'K1 33/34 versorgt die Lampe über den Öffner K2 21/22.');yield 3;t.chk('Nach 3 Sekunden zieht K2 an',t.k('K2'),'Das Zeitrelais liegt parallel zur Spule K1. Sein Kontakt 15/18 schaltet K2.');yield* lauf(t,1);t.chk('Warnlampe ist jetzt aus',t.u('P1')<5);
   yield* tipp(t,'S0');t.chk('Stopp schaltet alles ab',!t.k('K1')&&!t.k('K2'));yield* tipp(t,'S1');yield 3.2;t.set('Q1',0);yield .6;t.chk('Motorschutz ausgelöst: Schütze fallen ab',!t.k('K1')&&!t.k('K2'),'Q1 13/14 gehört ganz an den Anfang des Pfads.');t.set('Q1',1);t.chk('Schutzleiter am Motor',t.con('X0:PE','M1:PE'),'PE von der Einspeisung an PE des Motors.')}},
 ...[1,2,3].map(i=>({id:'f'+i,t:'Eigener Aufbau '+i,frei:1,d:['X0','T1'],s:{},say:'Hier baust du, was du willst. Füge Geräte hinzu und verdrahte sie. Alles wird gespeichert.'}))];
for(const p of PR)p.s=p.s||{};
function* tipp(t,k){t.set(k,1);yield .6;t.set(k,0);yield .6}
function* lauf(t,dir){yield .8;const m=t.m();t.chk(dir>0?'Motor läuft rechtsherum mit allen drei Phasen':'Motor läuft linksherum mit allen drei Phasen',m.run&&!m.asym&&m.dir===dir,!m.on?'Am Motor kommt nichts an. Prüfe den Weg über Q1 und das Schütz.':m.hum||m.asym?'Dem Motor fehlt eine Phase, oder zwei Klemmen hängen an derselben.':'Zwei Phasen sind vertauscht.')}

// Netze (Klemmen, die leitend verbunden sein müssen) aus Leistungsteil und Strompfaden
function plane(p){if(p.netze||p.frei)return p.netze||[];const N=p.netze=[],neu=(...t)=>{const n={t};N.push(n);return n};
 if(p.pw){const L=[0,1,2];L.forEach(i=>neu('X0:L'+(i+1),'Q1:'+c3[i]));L.forEach(i=>neu('Q1:'+d3[i],...p.pw.map(k=>k+':'+c3[i])));L.forEach(i=>neu(p.pw[0]+':'+d3[i],'M1:'+'UVW'[i],...p.pw.slice(1).map(k=>k+':'+d3[2-i])));p.peN=neu('X0:PE','M1:PE')}
 const [pl,mi]=p.bus||['T1:+','T1:-'];p.plus=neu(pl);p.minus={t:[mi]};
 const seq=(s,a,z)=>s.map((e,i)=>{const n=i===s.length-1?z:e==='WS'?neu():neu();let o;
  if(Array.isArray(e))o={par:e.map(q=>seq(q,a,n))};
  else if(e==='WS'){a.t.push('S5:1');o={ws:[neu('S5:2','S6:2'),neu('S5:4','S6:4')]};n.t.push('S6:1')}
  else{o=el(e);a.t.push(o.a);n.t.push(o.b)}
  o.i=a;o.o=n;a=n;return o});
 p.pfade=p.st.map(s=>seq(s,p.plus,p.minus));N.push(p.minus);if(p.pe)p.peN=neu('X0:PE',...p.pe);
 for(const n of N)n.t=[...new Set(n.t)];return N}

// ---------- Zustand ----------
let pr=PR[0],D={},W=[],C=null,Z,frei=null,fault=null,log=[];
// Schrankbild und Knotenliste gehören zu D; mit() leiht sich dafür kurz die gemeinsamen Namen aus sim.js und app.js
const mit=f=>{const o=[DEV,WIRES,PL,CP,RY,DUCT,LANE];DEV=D;WIRES=W;PL=C.PL;({CP,RY,DUCT,LANE}=C);try{return f()}finally{[DEV,WIRES,PL,CP,RY,DUCT,LANE]=o}};
const kl=k=>[...(TYP[typ(k)].t||[]),...(TYP[typ(k)].b||[])].map(t=>k+':'+t);
const auf=()=>({on:0,psu:0,v:{},k:{},t:{},m:{},heat:0,Vac:null,Vdc:null,key:''});
const cap=n=>/^(X0|T1):/.test(n)?4:2,voll=n=>W.filter(w=>w.a===n||w.b===n).length>=cap(n);
function farbe(a,b){const x=r=>r.test(a)||r.test(b);return x(/:PE$/)?'e':x(/^(X0|T1|E1):N$/)?'n':x(/^T1:-$|:A2$|^P\d:2$/)?'m':x(/^(X0:L|F1|T1:L|E1:L|S[56]:|[QK]\d:[1-6]$|M\d:[UVW])/)?'p':'d'}
function setD(keys,wires){D={};for(const k of Object.keys(NAMEN).flatMap(t=>NAMEN[t]))if(keys.includes(k)){const t=typ(k);D[k]={...TYP[t],ty:t,fix:0,face:GES[t],s:pr.s[k]||(k==='S3'?'Start 2':k==='S4'?'Stopp 2':k==='M2'?'Motor 2':TYP[t].s||'')}}
 const da=new Set(Object.keys(D).flatMap(kl));W=[];const add=(a,b,fix)=>{if(da.has(a)&&da.has(b)&&a!==b)W.push({a,b,c:farbe(a,b),fix})};
 if(pr.vor){add('X0:L1','T1:L',1);add('X0:N','T1:N',1)}
 for(const [a,b] of wires)add(a,b,0);W.forEach((w,i)=>w.i=i);
 const nodes=[...da,...Object.keys(D).filter(k=>typ(k)==='M1').map(k=>k+':*')];
 const rows=[1,2,3].map(r=>Object.keys(D).filter(k=>TYP[typ(k)].r===r)).filter((q,i)=>q.length||i!==1);
 C={PL:{cab:place(D,rows),In:4,K:[]},ni:Object.fromEntries(nodes.map((n,i)=>[n,i])),n:nodes.length,CP:{},LANE:{},RY:null,DUCT:null};
 lay()}
// layout() setzt die gemeinsamen Namen neu, darum hier das Ergebnis abholen
function lay(){W.forEach((w,i)=>{w.i=i;w.id='W'+(i+1)});if(typeof layout!=='function')return;mit(()=>{layout();Object.assign(C,{CP,RY,DUCT,LANE})})}
function verb(ws=W){const g={};const f=n=>g[n]===undefined||g[n]===n?n:g[n]=f(g[n]);for(const w of ws)g[f(w.a)]=f(w.b);return f}

// ---------- Rechnung ----------
const F=(d,k)=>fault&&fault.d===d&&(!k||fault.k===k);
const zf=m=>m.asym&&m.n>.5?.5:1/6+5/6*m.n**6,mo=(z,k)=>z.m[k]||(z.m[k]={n:0,on:0,run:0,hum:0,asym:0,dir:0});
function zweige(z,ac){const L=[],R=(a,b,r,x=0)=>{const d=r*r+x*x;L.push([a,b,r/d,-x/d])},sw=(k,a,b,on)=>on&&R(k+':'+a,k+':'+b,.01);
 W.forEach(w=>R(w.a,w.b,fault&&fault.w===w.i?1e12:.02));
 for(const k in D){const t=typ(k),v=z.v[k]||0;
  if(t==='F1')sw(k,'1','2',v!==0||z.v[k]===undefined);
  else if(t==='T1'){ac?R('T1:L','T1:N',1000):R('T1:L','T1:N',4e5);if(!z.psu)R('T1:+','T1:-',1e4)}
  else if(t==='Q1'){const on=z.v[k]!==0;c3.forEach((a,i)=>sw(k,a,d3[i],on));sw(k,'13','14',on&&!F(k));sw(k,'21','22',!on)}
  else if(t==='K1'){const on=z.k[k];c3.forEach((a,i)=>sw(k,a,d3[i],on&&!(i===1&&F(k,'main'))));sw(k,'13','14',on&&!F(k,'aux'));sw(k,'33','34',on);sw(k,'21','22',!on);if(!F(k,'coil'))R(k+':A1',k+':A2',96)}
  else if(t==='KT'){if(!F(k))R(k+':A1',k+':A2',600);sw(k,'15','18',z.t[k]>=3)}
  else if(t==='S0'||t==='S2')sw(k,'11','12',!v&&!F(k));else if(t==='S1')sw(k,'13','14',v&&!F(k));
  else if(t==='WS'){sw(k,'1','2',!v&&!F(k));sw(k,'1','4',v)}
  else if(t==='P1'||t==='P2'){if(!F(k))R(k+':1',k+':2',500)}else if(t==='E1'){if(!F(k))R('E1:L','E1:N',2300)}
  else if(t==='M1'){const q=zf(mo(z,k));['U','V','W'].forEach((p,i)=>{if(!(i===2&&F(k)))ac?R(k+':'+p,k+':*',54*q,41*q):R(k+':'+p,k+':*',5)})}}
 return L}
const erde=()=>[...(D.X0?[['X0:N',null,20,0,0],['X0:PE',null,20,0,0]]:[]),...(D.T1?[['T1:-',null,20,0,0]]:[])];
const netz=on=>D.X0?[0,1,2].map(i=>{const a=-i*2*Math.PI/3;return['X0:L'+(i+1),null,on?5:0,on*1150*Math.cos(a),on*1150*Math.sin(a)]}):[];
const loes=(L,s)=>{const o=[NI,N];NI=C.ni;N=C.n;try{return solve(L,s)}finally{[NI,N]=o}};
function rechne(z){const a=zweige(z,1),d=zweige(z,0),key=z.on+'|'+z.psu+'|'+[a,d].map(L=>L.map(l=>l[0]+l[1]+l[2].toPrecision(7)).join()).join('|');if(key===z.key)return;z.key=key;
 z.Vac=loes(a,[...netz(z.on),...erde()]);z.Vdc=loes(d,[...netz(0),...erde(),...(z.psu?[['T1:+','T1:-',20,480,0]]:[])])}
const uA=(z,a,b)=>{const p=z.Vac[C.ni[a]],q=z.Vac[C.ni[b]];return Math.hypot(p[0]-q[0],p[1]-q[1])},uD=(z,a,b)=>z.Vdc[C.ni[a]][0]-z.Vdc[C.ni[b]][0];
const iw=(z,w)=>fault&&fault.w===w.i?0:Math.hypot(uA(z,w.a,w.b),uD(z,w.a,w.b))/.02;
function motor(z,k,dt){const m=mo(z,k),V=['U','V','W'].map((p,i)=>i===2&&F(k)?[0,0]:[0,1].map(j=>z.Vac[C.ni[k+':'+p]][j]-z.Vac[C.ni[k+':*']][j]));
 const sq=s=>{let x=0,y=0;V.forEach(([u,v],i)=>{const c=Math.cos(i*2*Math.PI/3),d=s*Math.sin(i*2*Math.PI/3);x+=u*c-v*d;y+=u*d+v*c});return Math.hypot(x,y)/693};
 const p=sq(1),g=sq(-1),T=p*p-g*g,on=Math.max(p,g)>.1,turn=on&&Math.abs(T)>.1;if(turn&&Math.sign(T)!==m.dir){m.dir=Math.sign(T);m.n=0}
 m.asym=on&&Math.min(p,g)>.25*Math.max(p,g)?1:0;const to=!on?0:m.asym?(turn||m.n>.5?.8:0):Math.abs(T)<.5?.95:1;m.n+=(to-m.n)*Math.min(1,(!on?8:turn?5*Math.abs(T):1)*dt);if(Math.abs(to-m.n)<.02)m.n=to;
 m.hum=on&&!turn&&m.n<=.5?1:0;m.run=on&&!m.hum?1:0;m.on=on?1:0}
// Ein Zeitschritt. Gibt Ereignisse zurück; 'aus' heißt: Es hat gekracht, alles ist abgeschaltet.
function schritt(z,dt){const ev=[];rechne(z);const aus=t=>{z.on=0;z.psu=0;ev.push(['aus',t])};
 // Kurzschluss: zuerst das Schutzgerät, das am nächsten dran ist
 let weg=0;for(const k in D){const t=typ(k);if(t==='Q1'&&z.v[k]!==0){const i=Math.max(...c3.map((a,j)=>uA(z,k+':'+a,k+':'+d3[j])/.01));if(i>47){z.v[k]=0;weg=1;ev.push(['trip',`Kurzschluss: Der Motorschutzschalter ${k} hat sofort ausgelöst.`])}else if(i>4){z.heat+=dt*Math.max(.8,i/20);if(z.heat>10){z.v[k]=0;ev.push(['trip',`Überlast: Der Motorschutzschalter ${k} hat ausgelöst.`])}}else z.heat=Math.max(0,z.heat-dt)}
  if(t==='F1'&&z.v[k]!==0&&uA(z,'F1:1','F1:2')/.01>50){z.v[k]=0;weg=1;ev.push(['trip','Kurzschluss: Der Leitungsschutzschalter F1 hat ausgelöst.'])}}
 if(z.on&&!weg){const V=['L1','L2','L3'].map((l,i)=>{const a=-i*2*Math.PI/3,p=z.Vac[C.ni['X0:'+l]];return Math.hypot(230*Math.cos(a)-p[0],230*Math.sin(a)-p[1])*5});if(Math.max(...V)>100){aus('Kurzschluss im 400/230-V-Teil! Die Vorsicherung hat alles abgeschaltet. Such eine Verbindung zwischen zwei Phasen, N oder PE.');return ev}}
 for(const k in D){const t=typ(k),[a,b,max]={K1:['A1','A2',60],KT:['A1','A2',60],P1:['1','2',60],P2:['1','2',60],E1:['L','N',300],T1:['L','N',300]}[t]||[];if(a&&uA(z,k+':'+a,k+':'+b)>max){aus(`Zu viel Spannung an ${k}: ${de(uA(z,k+':'+a,k+':'+b),0)} V statt ${t==='E1'||t==='T1'?'230 V':'24 V'}. In echt wäre das Gerät jetzt kaputt. Hier hat die Werkbank rechtzeitig abgeschaltet.`);return ev}}
 if(z.psu&&(24-uD(z,'T1:+','T1:-'))/.05>10){aus('Kurzschluss im 24-V-Kreis! Das Netzteil hat abgeschaltet. Irgendwo kommt Plus ohne Lampe oder Spule direkt zu Minus.');return ev}
 z.psu=D.T1&&z.on&&uA(z,'T1:L','T1:N')>180?1:0;
 // Schütze: alle dürfen abfallen, aber nur eines zieht je Schritt an. So gewinnt bei einer Verriegelung immer genau eines.
 let zu=0;for(const k in D){const t=typ(k);if(t==='K1'){const u=uD(z,k+':A1',k+':A2'),a=F(k,'coil')?0:Math.abs(u);const on=z.k[k]?a>10?1:0:a>17&&!zu?1:0;if(on!==(z.k[k]||0)){if(on)zu=1;z.k[k]=on;ev.push(['clack'])}}
  if(t==='KT'){const o=z.t[k]||0;z.t[k]=Math.abs(uD(z,k+':A1',k+':A2'))>17&&!F(k)?Math.min(9,o+dt):0;if((o>=3)!==(z.t[k]>=3))ev.push(['clack'])}
  if(t==='M1')motor(z,k,dt)}
 rechne(z);return ev}
const ulampe=(z,k)=>!z.Vac||F(k)?0:typ(k)==='E1'?uA(z,'E1:L','E1:N'):Math.max(0,Math.abs(uD(z,k+':1',k+':2')));

// ---------- Prüfung: dieselbe Abfolge läuft sichtbar auf der Werkbank oder sofort im Hintergrund ----------
const hilf=(z,out)=>({set:(k,v)=>{z.v[k]=v;z.heat=0},tog:k=>{z.v[k]=z.v[k]?0:1},k:k=>!!z.k[k],m:()=>mo(z,'M1'),u:k=>ulampe(z,k),volt:(a,b)=>uA(z,a,b),con:(a,b)=>{const f=verb(W.filter(w=>!(fault&&fault.w===w.i)));return f(a)===f(b)},name:k=>`${k} (${D[k].s})`,chk:(n,v,h='')=>out.push([n,!!v,v?'':h])});
function frisch(){const z=auf();z.on=1;return z}
function test(p=pr){const z=frisch(),out=[],g=p.test(hilf(z,out));for(;;){const r=g.next();if(r.done)break;for(let i=0;i<Math.round(r.value*10);i++)for(const e of schritt(z,.1))if(e[0]==='aus'||e[1]?.startsWith('Kurz')){out.push([e[1],false,'']);return out}}return out}
// Nächste fehlende Ader nach Plan. falsch = Ader, die verbindet, was im Plan getrennt ist.
function naechste(){const nets=plane(pr);if(pr.frei)return null;const of={};nets.forEach(n=>n.t.forEach(t=>of[t]=n));
 const falsch=W.find(w=>!w.fix&&(!of[w.a]||of[w.a]!==of[w.b]));if(falsch)return{falsch};
 const f=verb();let ges=0,da=0,next=null;for(const n of nets){ges+=n.t.length-1;const gr=new Set(n.t.map(f));da+=n.t.length-gr.size;
  if(gr.size>1&&!next){const q=n.t.filter(t=>f(t)===f(n.t[0])),o=n.t.find(t=>f(t)!==f(n.t[0]));const fr=l=>l.filter(t=>!voll(t)).at(-1);const a=fr(q),b=n.t.filter(t=>f(t)===f(o)).find(t=>!voll(t));if(a&&b)next=[a,b];else next=0}}
 return{ges,da,next,ok:n=>{const g=verb();return new Set(n.t.map(g)).size===1},fertig:ges===da}}
function legen(a,b){W.push({a,b,c:farbe(a,b),fix:0});lay()}
const rest=()=>{for(let i=0;i<99;i++){const n=naechste();if(!n.next)break;legen(...n.next)}},solution=()=>{W=W.filter(w=>w.fix);lay();rest()};
function kandidaten(){const l=W.filter(w=>!w.fix).map(w=>({w:w.i}));for(const k in D){const t=typ(k);if(t==='K1')l.push({d:k,k:'coil'},{d:k,k:'aux'},{d:k,k:'main'});else if(!['X0','T1','F1'].includes(t))l.push({d:k})}return l}
function verstecke(){const l=kandidaten().map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]);for(const [,x] of l){fault=x;if(test().some(r=>!r[1])&&(x.d||Math.random()<.5))return x}
 for(const [,x] of l){fault=x;if(test().some(r=>!r[1]))return x}return fault=null}
// ---------- Bilder: eigene Gerätefronten, Innenleben, Schaltplan ----------
const GES={
 KT:(d,box,bars,T,cap,cx,cy)=>box('gGry')+bars('#59636b',.4)+T(cx,cy-9,'-'+Object.keys(D).find(k=>D[k]===d),15)+`<rect x="${cx-42}" y="${cy-2}" width="84" height="12" rx="3" fill="#1c252e"/><rect id="d-KT" x="${cx-40}" y="${cy}" width="0" height="8" rx="2" fill="#f26a1b"/>`+T(d.x+d.w-16,cy-9,'3 s',12),
 WS:(d,box,bars,T,cap,cx,cy)=>{const k=Object.keys(D).find(k=>D[k]===d);return box('gBox')+`<rect x="${cx-27}" y="${cy-28}" width="54" height="62" rx="6" fill="url(#gWht)" stroke="#8a959b"/><g id="d-${k}"></g>`+T(cx,cy+56,'-'+k,15)+T(cx,cy+73,d.s,13)},
 E1:(d,box,bars,T,cap,cx,cy)=>box('gBox')+`<rect x="${cx-9}" y="${cy-30}" width="18" height="13" fill="url(#gMet)" stroke="#5d6a73"/><circle id="d-E1" cx="${cx}" cy="${cy+7}" r="24" fill="#e8edef" stroke="#7d8890"/><path d="M${cx-8} ${cy+10}l4 -12 4 10 4-10 4 12" fill="none" stroke="#8a6d00" stroke-width="2"/>`+T(cx,cy+56,'-E1',15)+T(cx,cy+73,d.s,13)};
// Schnittbild je Geräteart: [Zeichnung, Text in Ruhe, Text geschaltet]. Die Klasse "an" bewegt die Teile.
const kon=(x,y,l,nc)=>`<path d="M${x-26} ${y}h14M${x+12} ${y}h14" stroke="#b4632a" stroke-width="6"/><g class="mv"><path d="M${x-16} ${y+(nc?-8:-9)+(nc?14:0)}h32" stroke="#e08a4a" stroke-width="6" stroke-linecap="round"/></g><text x="${x}" y="${y+33}" text-anchor="middle" font-size="13" fill="currentColor">${l}</text>`;
const feder=(x,y,h)=>`<path d="M${x} ${y}l8 ${h/8}l-16 ${h/8}l16 ${h/8}l-16 ${h/8}l16 ${h/8}l-16 ${h/8}l16 ${h/8}l-8 ${h/8}" fill="none" stroke="#7d8890" stroke-width="2.5"/>`;
const knopf=(f,nc)=>`<rect x="110" y="62" width="140" height="112" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><g class="mv"><rect x="140" y="28" width="80" height="24" rx="8" fill="${f}"/><path d="M180 52v${nc?66:52}" stroke="#9aa4a8" stroke-width="9"/><path d="M142 ${nc?121:104}h76" stroke="#e08a4a" stroke-width="7" stroke-linecap="round"/></g><path d="M80 114h68M212 114h68" stroke="#b4632a" stroke-width="7"/>${feder(180,134,36)}<text x="84" y="104" font-size="14" fill="currentColor">${nc?11:13}</text><text x="262" y="104" font-size="14" fill="currentColor">${nc?12:14}</text>`;
const lamp1=`<path d="M150 160v-24h60v24" fill="none" stroke="currentColor" stroke-width="2"/><circle class="gl" cx="180" cy="86" r="66" fill="#ffd21f"/><circle cx="180" cy="86" r="46" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M162 132V96l9-20 9 20 9-20 9 20v36" fill="none" stroke="#b4632a" stroke-width="3.5"/>`;
const INN={
 K1:[`<path d="M24 172V112h20v36h26v-36h20v36h26v-36h20v60z" fill="#8a959b"/><rect x="47" y="116" width="20" height="30" fill="#b4632a"/><rect x="93" y="116" width="20" height="30" fill="#b4632a"/><path class="gl" d="M40 110q40 -22 80 0" fill="none" stroke="#f26a1b" stroke-width="4"/><g class="mv"><path d="M24 76h112v22H116v-6H90v6H70v-6H44v6H24z" fill="#a9b4b9"/><path d="M80 76V44H340" fill="none" stroke="#3d6f9c" stroke-width="9"/>${[175,235,295].map(x=>`<path d="M${x} 44v22" stroke="#3d6f9c" stroke-width="6"/>`).join('')}</g>${feder(80,98,14)}${kon(175,76,'Motor 3×')}${kon(235,76,'13/14')}${kon(295,76,'21/22',1)}<text x="80" y="188" text-anchor="middle" font-size="13" fill="currentColor">Spule A1/A2</text>`,'Spule stromlos: Die Feder drückt den Anker nach oben. Hauptkontakte und 13/14 sind offen, 21/22 ist zu.','Die Spule ist ein Elektromagnet und zieht den Anker an. Alle Brücken gehen gleichzeitig mit nach unten: 13/14 zu, 21/22 offen.'],
 S1:[knopf('#157a41'),'In Ruhe drückt die Feder die Brücke von den Kontakten weg: offen.','Gedrückt liegt die Brücke auf: 13 und 14 sind verbunden.'],
 S0:[knopf('#a81212',1),'In Ruhe drückt die Feder die Brücke von unten an die Kontakte: geschlossen.','Gedrückt wird die Brücke weggeschoben: 11 und 12 sind getrennt.'],
 Q1:[`<path d="M20 60h60M150 60h30" stroke="#b4632a" stroke-width="6"/><path class="hot" d="M80 60q35 -8 70 0" fill="none" stroke="#e08a4a" stroke-width="7"/><path d="M180 60q6-22 12 0t12 0t12 0t12 0" fill="none" stroke="#b4632a" stroke-width="5"/><path d="M228 60h22M310 60h30" stroke="#b4632a" stroke-width="6"/><g class="kp"><path d="M250 60L310 60" stroke="#e08a4a" stroke-width="7" stroke-linecap="round"/></g><text x="115" y="96" text-anchor="middle" font-size="14" fill="currentColor">Bimetall</text><text x="115" y="114" text-anchor="middle" font-size="13" fill="currentColor">Überlast</text><text x="206" y="96" text-anchor="middle" font-size="14" fill="currentColor">Magnet</text><text x="206" y="114" text-anchor="middle" font-size="13" fill="currentColor">Kurzschluss</text><text x="290" y="96" text-anchor="middle" font-size="14" fill="currentColor">Schaltschloss</text>`,'Ausgelöst: Das Schaltschloss ist aufgesprungen und der Stromweg getrennt.','Der Strom fließt durch Bimetall und Magnetspule. Wird das Bimetall heiß, biegt es sich und löst aus. Bei Kurzschluss schlägt der Magnet sofort zu.'],
 KT:[`<circle cx="100" cy="90" r="58" fill="none" stroke="currentColor" stroke-width="3"/><path d="M100 90V44" stroke="#f26a1b" stroke-width="6" stroke-linecap="round" class="zg"/><circle cx="100" cy="90" r="6" fill="currentColor"/><path d="M200 90h34M296 90h34" stroke="#b4632a" stroke-width="7"/><g class="mv"><path d="M228 80h74" stroke="#e08a4a" stroke-width="7" stroke-linecap="round"/></g><text x="204" y="120" font-size="14" fill="currentColor">15</text><text x="310" y="120" font-size="14" fill="currentColor">18</text>`,'Bekommt die Spule 24 V, läuft die Zeit. Fällt die Spannung weg, springt sie sofort auf null.','Drei Sekunden sind um: Der Kontakt 15/18 ist geschlossen.'],
 WS:[`<path d="M40 100h80" stroke="#b4632a" stroke-width="7"/><path d="M230 60h90M230 140h90" stroke="#b4632a" stroke-width="7"/><g class="wp"><path d="M120 100L232 62" stroke="#e08a4a" stroke-width="8" stroke-linecap="round"/></g><circle cx="120" cy="100" r="7" fill="currentColor"/><text x="44" y="88" font-size="15" fill="currentColor">1</text><text x="306" y="48" font-size="15" fill="currentColor">2</text><text x="306" y="166" font-size="15" fill="currentColor">4</text>`,'Die Wippe verbindet 1 mit 2.','Die Wippe verbindet 1 mit 4.'],
 P1:[lamp1,'Kein Strom, kein Licht.','Es fließen rund 48 mA, die Lampe leuchtet.'],E1:[lamp1,'Kein Strom, kein Licht.','An 230 V fließen rund 0,1 A, die Lampe leuchtet.'],
 T1:[`${[['Trafo',20],['Gleichrichter',130],['Regler',240]].map(([t,x])=>`<rect x="${x}" y="50" width="96" height="70" rx="6" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="${x+48}" y="142" text-anchor="middle" font-size="14" fill="currentColor">${t}</text>`).join('')}<path d="M50 62q-14 8 0 16t0 16t0 14M86 62q14 8 0 16t0 16t0 14" fill="none" stroke="#b4632a" stroke-width="4"/><path d="M62 60v50M74 60v50" stroke="currentColor" stroke-width="2"/><path d="M160 66v38l30-19zM192 66v38" fill="none" stroke="#b4632a" stroke-width="4"/><path class="gl" d="M252 85h72" stroke="#18a558" stroke-width="6"/><path d="M116 85h14M226 85h14" stroke="currentColor" stroke-width="2"/>`,'Ohne 230 V am Eingang kommt nichts heraus.','Der Trafo macht die Spannung klein, der Gleichrichter macht Gleichspannung daraus, der Regler hält sie auf 24 V. (Vereinfacht, moderne Netzteile takten schneller.)'],
 M1:[`<circle cx="180" cy="94" r="80" fill="none" stroke="#1660a8" stroke-width="14"/>${[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3-Math.PI/2;return`<circle class="wk w${i%3}" cx="${180+58*Math.cos(a)}" cy="${94+58*Math.sin(a)}" r="13" fill="#b4632a"/><text x="${180+58*Math.cos(a)}" y="${99+58*Math.sin(a)}" text-anchor="middle" font-size="13" fill="#fff">${'UVW'[[0,2,1][i%3]]}</text>`}).join('')}<g class="rt"><circle cx="180" cy="94" r="34" fill="#a9b4b9"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${180+26*Math.cos(i*Math.PI/3)}" cy="${94+26*Math.sin(i*Math.PI/3)}" r="4" fill="#3b4750"/>`).join('')}<path d="M180 94V64" stroke="#f26a1b" stroke-width="5"/></g>`,'Drei Wicklungen, jede an einer Phase. Ohne Strom steht der Läufer.','Die drei Phasen kommen nacheinander. So entsteht ein Magnetfeld, das im Kreis läuft und den Läufer mitzieht.'],
 F1:null,X0:null,S2:null,P2:null};
INN.S2=INN.S0;INN.P2=INN.P1;INN.F1=[INN.Q1[0].replaceAll('Schaltschloss','Schloss'),...INN.Q1.slice(1)];

let PP={};
function planSvg(){plane(pr);const f=verb(),fa=n=>{if(!n)return'#141a20';const s=new Set(n.t.map(f)).size===1;return s?'#18a558':'#141a20'},O=[];PP={};
 const line=(d,n)=>O.unshift(`<path d="${d}" fill="none" stroke="${fa(n)}" stroke-width="${fa(n)==='#18a558'?3.5:2.2}"/>`),T=(x,y,t,a='start',z=15)=>O.push(`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" fill="#141a20">${t}</text>`),
  K=(n,x,y,lx=9,ly=5)=>{PP[n]=[x,y,'t'];O.push(term(n,x,y,`<text x="${x+lx}" y="${y+ly}" ${lx<0?'text-anchor="end"':''} font-size="13" fill="#4c5863">${n.split(':')[1]}</text>`,5))},
  dot=(x,y,n)=>O.push(`<circle cx="${x}" cy="${y}" r="4" fill="${fa(n)}"/>`),
  G=(d,h)=>O.push(`<g class="dev" data-d="${d}" fill="none" stroke="#141a20" stroke-width="2.2">${h}</g>`);
 const N=pr.netze;let X=30,H=0;const nz=t=>N.find(n=>n.t.includes(t));
 if(pr.pw){const xs=[60,105,150],two=pr.pw.length>1;const pole=(d,x0,y,A,B)=>{G(d,`<rect class="bd" x="${x0-24}" y="${y+4}" width="114" height="52" fill="#fff" stroke="none"/>`+[0,1,2].map(i=>`<path d="M${x0+45*i} ${y+60}L${x0+45*i-13} ${y+12}"/>`).join('')+`<path d="M${x0-7} ${y+36}h90" stroke-dasharray="4 4"/>`);[0,1,2].forEach(i=>{K(d+':'+A[i],x0+45*i,y);K(d+':'+B[i],x0+45*i,y+60)});T(x0-30,y+36,'-'+d,'end')};
  [0,1,2].forEach(i=>{line(`M${xs[i]} 45V90`,nz('X0:L'+(i+1)));K('X0:L'+(i+1),xs[i],45,0,-10)});pole('Q1',60,90,c3,d3);pole(pr.pw[0],60,230,c3,d3);
  [0,1,2].forEach(i=>{const n=nz('Q1:'+d3[i]),m=nz('M1:'+'UVW'[i]);line(`M${xs[i]} 150V230`,n);line(`M${xs[i]} 290V410`,m);if(two){line(`M${xs[i]} ${170+14*i}H${275+45*i}V230`,n);line(`M${275+45*(2-i)} 290V${320+16*i}H${xs[i]}`,m);dot(xs[i],170+14*i,n);dot(xs[i],320+16*i,m)}});
  if(two)pole(pr.pw[1],275,230,c3,d3);const px=205;line(`M${px} 45V452H142`,pr.peN);K('X0:PE',px,45,0,-10);G('M1','<circle class="bd" cx="105" cy="452" r="37" fill="#fff"/><path d="M60 410L78 427M105 410v5M150 410L132 427"/>');T(105,450,'M','middle',22);T(105,469,'3 ~','middle');T(56,470,'-M1','end');[0,1,2].forEach(i=>K('M1:'+'UVW'[i],xs[i],410));K('M1:PE',px-34,452,0,20);X=two?430:275;H=500}
 const hoch=e=>e.par?Math.max(...e.par.map(sh)):e.ws?170:88,sh=s=>s.reduce((a,e)=>a+hoch(e),0),br=s=>Math.max(...s.map(e=>e.par?e.par.reduce((a,q)=>a+br(q),0):e.ws?130:108)),top=60;
 const Hs=Math.max(...pr.pfade.map(sh)),bot=top+Hs+20;
 const zei=(s,x,y,h)=>{const m=x+62;let rest=h-sh(s);s.forEach((e,i)=>{if(i===s.length-1&&rest>0){line(`M${m} ${y}V${y+rest}`,e.i);y+=rest}const q=hoch(e);
   if(e.par){let u=x;const M=e.par.map(p=>{zei(p,u,y,q);const c=u+62;u+=br(p);return c});line(`M${M[0]} ${y}H${M.at(-1)}`,e.i);line(`M${M[0]} ${y+q}H${M.at(-1)}`,e.o);for(const c of M.slice(0,-1)){dot(c,y,e.i);dot(c,y+q,e.o)}}
   else if(e.ws){line(`M${m} ${y}V${y+14}`,e.i);line(`M${m} ${y+156}V${y+q}`,e.o);line(`M${m-20} ${y+58}V${y+112}`,e.ws[0]);line(`M${m+20} ${y+58}V${y+112}`,e.ws[1]);G('S5',`<rect class="bd" x="${m-50}" y="${y+16}" width="90" height="40" fill="#fff" stroke="none"/><path d="M${m} ${y+14}L${m-24} ${y+52}"/>`);G('S6',`<rect class="bd" x="${m-50}" y="${y+114}" width="90" height="40" fill="#fff" stroke="none"/><path d="M${m} ${y+156}L${m-24} ${y+118}"/>`);T(m-30,y+32,'-S5','end');T(m-30,y+146,'-S6','end');
    K('S5:1',m,y+14);K('S5:2',m-20,y+58,-9);K('S5:4',m+20,y+58);K('S6:2',m-20,y+112,-9);K('S6:4',m+20,y+112);K('S6:1',m,y+156)}
   else{const a=y+16,b=y+72;line(`M${m} ${y}V${a}`,e.i);line(`M${m} ${b}V${y+88}`,e.o);const tp=typ(e.d),bd=`<rect class="bd" x="${m-52}" y="${a+4}" width="74" height="48" fill="#fff" stroke="none"/>`;
    G(e.d,bd+({no:`<path d="M${m} ${b}L${m-15} ${a+9}"/>`+(tp==='KT'?`<path d="M${m-10} ${a+30}h-14m0-7a8 8 0 0 0 0 14"/>`:tp==='S1'?`<path d="M${m-9} ${a+28}h-15m0-7v14" />`:''),nc:`<path d="M${m} ${b}L${m+11} ${a+5}M${m} ${a}h15"/>`+(/^S/.test(tp)?`<path d="M${m+6} ${a+28}h-26m0-7v14"/>`:''),la:`<path d="M${m} ${a}v11M${m} ${b}v-11"/><circle cx="${m}" cy="${(a+b)/2}" r="17"/><path d="M${m-12} ${(a+b)/2-12}l24 24m0-24l-24 24"/>`,sp:`<path d="M${m} ${a}v14M${m} ${b}v-14"/><rect x="${m-24}" y="${a+14}" width="48" height="28" fill="#fff"/>`+(tp==='KT'?`<path d="M${m-24} ${a+14}h14v28h-14zM${m-24} ${a+14}l14 28m0-28l-14 28"/>`:''),fu:`<path d="M${m} ${b}L${m-15} ${a+9}M${m-6} ${a+8}l-8 8M${m+2} ${a+8}h-12"/>`}[e.k]));
    T(m-(e.k==='sp'?29:e.k==='la'?22:28),(a+b)/2+(e.k==='no'||e.k==='fu'?-10:5),'-'+e.d,'end');K(e.a,m,a,e.k==='nc'?19:9);K(e.b,m,b);if(e.d==='E1'){line(`M${m+48} 45V${(a+b)/2}`,pr.peN);K('X0:PE',m+48,45,0,-10);K('E1:PE',m+48,(a+b)/2);G('E1',`<path d="M${m+17} ${(a+b)/2}h26"/>`)}}
   y+=q})};
 let u=X;const M=pr.pfade.map(s=>{const w=br(s);zei(s,u,top,Hs);const c=u+62;u+=w;return c});line(`M${X+14} ${top}H${M.at(-1)}`,pr.plus);M.slice(0,-1).forEach(c=>dot(c,top,pr.plus));line(`M${X+14} ${bot-20}H${Math.max(M.at(-1),lastX())}`,pr.minus);
 function lastX(){const l=pr.pfade.at(-1).at(-1);return l.par?PP[l.par.at(-1).at(-1).b][0]:0}
 const [pl,mi]=pr.bus||['T1:+','T1:-'];K(pl,X+14,top,0,-10);K(mi,X+14,bot-20,0,22);T(X+32,top-10,pr.bus?'230 V':'24 V');T(X+32,bot+2,pr.bus?'N':'0 V');H=Math.max(H,bot+20);const B=Math.max(u+30,360);
 PP._w=B;return`<svg id="bsvg" viewBox="0 -14 ${B} ${H+14}" style="background:#fff;border-radius:8px">${O.join('')}<g id="bleads"></g></svg>`}

// ---------- Oberfläche ----------
let werk='wire',sicht='bank',von=null,selW=null,selD=null,fuehr=1,mm='dc',pa=null,pb=null,zange=null,zg=0,play=null,res=null,fz=0,zoom={bank:0,plan:0},gebaut=0,druck={},warn=0,sure='';
const sb_=()=>{const b=sv.bau=sv.bau||{};for(const k of ['ok','fe','w','f','auto'])b[k]=b[k]||{};return b},say=t=>{$('msg').textContent=t},esc=n=>CSS.escape(n);
const roh=()=>W.filter(w=>!w.fix).map(w=>[w.a,w.b]);
function sichern(){const b=sb_();if(pr.frei)b.f[pr.id]={d:Object.keys(D),w:roh()};else b.w[pr.id]=roh();b.id=pr.id;save()}
function oeffne(id){const b=sb_();pr=PR.find(p=>p.id===id)||PR[0];fault=null;play=res=von=selW=selD=pa=pb=zange=null;zg=0;log=[];werk='wire';say('');const f=pr.frei&&b.f[pr.id];
 setD(f?f.d:pr.d,pr.frei?f?.w||[]:b.w[pr.id]||[]);Z=auf();if(pr.frei)sicht='bank';b.id=pr.id;save();zeige();$('bvw').scrollTo(0,0);if(fuehr)hin()}
function bau(){if(gebaut)return;gebaut=1;const e=$('bau');e.innerHTML=`<div class="bw"><section class="bst"><div class="zoom"><select id="bpr" aria-label="Bauaufgabe"></select><button id="bsi"></button><button id="bzo" aria-label="Verkleinern">−</button><button id="bzi" aria-label="Vergrößern">+</button></div><div class="bvo"><div id="bvw"></div><p id="bst" aria-live="polite"></p></div><div class="ops" id="bop"></div></section><div class="bas"><div id="bdo">${[['wire','Verdrahten'],['meter','Messen'],['dev','Gerät'],['test','Prüfen']].map(([k,t])=>`<button data-bw="${k}">${t}</button>`).join('')}</div><section id="bpa"></section></div></div>`;
 $('bpr').onchange=x=>{x.target.blur();oeffne(x.target.value)};$('bsi').onclick=()=>{sicht=sicht==='bank'?'plan':'bank';zeige();if(fuehr)hin()};$('bzi').onclick=()=>gr(1.35);$('bzo').onclick=()=>gr(1/1.35);
 e.addEventListener('click',klick);e.addEventListener('change',x=>{if(x.target.id==='badd'&&x.target.value)plus(x.target.value)});
 e.addEventListener('keydown',x=>{if(x.key!=='Enter'&&x.key!==' ')return;const t=x.target.closest('.t');if(t){x.preventDefault();klemme(t.dataset.t)}const p=x.target.closest('[data-dr]');if(p&&!x.repeat){x.preventDefault();drueck(p.dataset.dr)}});e.addEventListener('keyup',x=>{const p=x.target.closest('[data-dr]');if(p&&(x.key==='Enter'||x.key===' '))los(p.dataset.dr)});
 e.addEventListener('pointerdown',x=>{const p=x.target.closest('[data-dr]');if(!p)return;const k=p.dataset.dr,id=x.pointerId;drueck(k);const end=y=>{if(y.pointerId!==id)return;for(const n of ['pointerup','pointercancel'])document.removeEventListener(n,end,true);los(k)};for(const n of ['pointerup','pointercancel'])document.addEventListener(n,end,true)});e.addEventListener('contextmenu',x=>{if(x.target.closest('[data-dr]'))x.preventDefault()});
 const v=$('bvw');let d0=0,z0=1;const A=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);v.addEventListener('touchstart',x=>{if(x.touches.length===2){d0=A(x.touches);z0=zoom[sicht]||zd()}},{passive:true});v.addEventListener('touchmove',x=>{if(x.touches.length===2&&d0){x.preventDefault();const t=x.touches;gr(z0*A(t)/d0/(zoom[sicht]||zd()),(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)}},{passive:false});new ResizeObserver(()=>gr(0)).observe(v);
 oeffne(sb_().id||'b1')}
const zd=()=>{const w=$('bvw').clientWidth;return w>=640?sicht==='plan'?Math.min(1,PP._w*1.15/w):1:sicht==='plan'?Math.max(1,PP._w*.95/w):2.1};
function gr(f,x,y){const v=$('bvw'),s=$('bsvg');if(!s||!v.clientWidth)return;const o=s.getBoundingClientRect(),r=v.getBoundingClientRect();x=x??r.left+r.width/2;y=y??r.top+r.height/2;const px=(x-o.left)/o.width,py=(y-o.top)/o.height;if(f)zoom[sicht]=Math.max(.6,Math.min(5,(zoom[sicht]||zd())*f));s.style.width=v.clientWidth*(zoom[sicht]||zd())+'px';if(f&&o.width){const n=s.getBoundingClientRect();v.scrollLeft+=n.left+px*n.width-x;v.scrollTop+=n.top+py*n.height-y}}
function mitte(e){if(!e)return;const v=$('bvw'),a=v.getBoundingClientRect(),r=e.getBoundingClientRect();v.scrollBy({left:r.left+r.width/2-a.left-a.width/2,top:r.top+r.height/2-a.top-a.height/2,behavior:calm.matches?'auto':'smooth'})}
const tE=n=>document.querySelector(`#bsvg .t[data-t="${esc(n)}"]`);
// Rückt die nächste anzutippende Klemme ins Bild
function hin(){if(pr.frei||fault||werk!=='wire')return;const n=naechste();if(n.falsch){mitte(tE(n.falsch.a));return}if(n.next)mitte(tE(von===n.next[0]?n.next[1]:von===n.next[1]?n.next[0]:n.next[0]))}
function zeige(){const v=$('bvw'),l=v.scrollLeft,t=v.scrollTop;v.innerHTML=sicht==='plan'?planSvg():mit(cab).replaceAll(' id="d-',' id="bd-').replace('id="svg"','id="bsvg"').replace('id="leads"','id="bleads"');gr(0);v.scrollLeft=l;v.scrollTop=t;
 const b=sb_();$('bpr').innerHTML=`<optgroup label="Bauen nach Plan">${PR.filter(p=>!p.frei).map((p,i)=>`<option value="${p.id}">${i+1}. ${p.t}${b.ok[p.id]?' ✓':''}${b.fe[p.id]?'✓':''}</option>`).join('')}</optgroup><optgroup label="Frei bauen">${PR.filter(p=>p.frei).map(p=>`<option value="${p.id}">${p.t}</option>`).join('')}</optgroup>`;$('bpr').value=pr.id;$('bsi').textContent=sicht==='plan'?'Schrank':'Plan';$('bsi').hidden=!!pr.frei;ops();tafel();marken();malen()}
function ops(){const col={S1:'g',S0:'r'},o=[`<button data-ba="strom" class="${Z.on?'r':'g'}">${Z.on?'Ausschalten':'Einschalten'}</button>`];for(const k in D){const t=typ(k);if(t==='S1'||t==='S0')o.push(`<button data-dr="${k}" class="${col[t]}">${D[k].s}</button>`);else if(t==='S2')o.push(`<button data-um="${k}" class="e">Not-Halt</button>`);else if(t==='WS')o.push(`<button data-um="${k}">${D[k].s}</button>`);else if((t==='Q1'||t==='F1')&&Z.v[k]===0)o.push(`<button data-um="${k}">${k} einschalten</button>`)}
 const h=o.join('');if($('bop')._h!==h){$('bop')._h=h;$('bop').innerHTML=h}}
// ---- Bedienen ----
const zu=()=>play?(say('Die Prüfung läuft noch.'),1):0;
function drueck(k){if(zu())return;Z.v[k]=1;druck[k]=performance.now();ops()}
function los(k){const z=Z;setTimeout(()=>{z.v[k]=z.fest?.[k]?1:0},Math.max(0,400-(performance.now()-(druck[k]||0))))}
function um(k){if(zu())return;const t=typ(k);Z.v[k]=t==='Q1'||t==='F1'?Z.v[k]===0?1:0:Z.v[k]?0:1;Z.heat=0;snd(140,.05);ops();tafel()}
function strom(an){if(zu())return;Z.on=an??(Z.on?0:1);if(!Z.on)Z.psu=0;von=null;warn=0;snd(Z.on?300:140,.12);ops();tafel();marken()}
const gesperrt=()=>{if(zu())return 1;if(Z.on){say('Erst ausschalten, dann verdrahten. Das gilt im Spiel wie im Leben.');return 1}if(fault){say('Gerade ist ein Fehler versteckt. Such ihn mit dem Messgerät, die Verdrahtung bleibt so lange, wie sie ist.');return 1}return 0};
const merke=()=>{log.push({d:Object.keys(D),w:roh()});if(log.length>40)log.shift();res=null};
function klemme(n){if(play)return zu();if(werk==='meter'){if(mm==='amp'){say('Für die Stromzange tippst du eine Ader an.');return}if(pa===n)pa=null,zg=0;else if(pb===n)pb=null,zg=1;else{if(zg)pb=n;else pa=n;zg^=1}marken();tafel();return}
 selW=null;if(werk!=='wire'){werk='wire'}if(gesperrt()){tafel();marken();return}
 if(!von)von=n;else if(von===n)von=null;else{const a=von;if(W.some(w=>w.a===a&&w.b===n||w.a===n&&w.b===a))say('Diese Ader gibt es schon.');else if(voll(a)||voll(n)){say(`An ${voll(a)?a:n} klemmen schon ${cap(voll(a)?a:n)} Adern, mehr passen nicht drunter. Geh von einer Klemme weiter, die schon damit verbunden ist.`);von=voll(a)?null:a;marken();tafel();return}
   else{merke();legen(a,n);sichern();snd(520,.06);const x=naechste();if(x?.fertig&&!x.falsch)say('Alles verdrahtet. Schalte ein und probier es aus, oder lass gleich prüfen.')}von=null;zeige();if(fuehr)hin();return}
 snd(420,.04);marken();tafel();if(fuehr&&von&&!pr.frei){const x=naechste().next;if(x?.includes(von))mitte(tE(x.find(q=>q!==von)))}}
function ader(i){if(werk==='meter'&&mm==='amp'){zange=zange===i?null:i;selW=null}else{selW=selW===i?null:i;werk='wire';von=null}marken();tafel()}
function geraet(k){selD=k;werk='dev';selW=null;von=null;if(Z.on&&!play){const t=typ(k);if(t==='S0'||t==='S1'){drueck(k);los(k)}else if(t==='S2'||t==='WS')um(k)}marken();tafel()}
function ab(i){if(gesperrt())return;merke();W.splice(i,1);selW=null;zange=null;lay();sichern();snd(200,.06);zeige()}
function zurueck(){if(gesperrt()||!log.length)return;const l=log.pop();setD(l.d,l.w);selW=von=zange=null;if(selD&&!D[selD])selD=null;for(const p of [pa,pb])if(p&&!(p in C.ni))pa=pb=null;Z=auf();res=null;sichern();zeige()}
const platz={1:880,2:880,3:968},luft={1:32,2:32,3:8},neu=t=>NAMEN[t].find(k=>!D[k]),passt=t=>{const r=TYP[t].r,g=Object.keys(D).filter(k=>TYP[typ(k)].r===r);return neu(t)&&g.reduce((a,k)=>a+D[k].w+luft[r],0)+TYP[t].w<=platz[r]};
function plus(t){if(gesperrt()){tafel();return}merke();const k=neu(t);setD([...Object.keys(D),k],roh());Z=auf();selD=k;von=null;sichern();zeige();mitte(document.querySelector(`#bsvg [data-d="${k}"]`));say(`${k} ${TYP[t].n} eingebaut.`)}
function weg(k){if(gesperrt())return;merke();setD(Object.keys(D).filter(x=>x!==k),roh());for(const p of [pa,pb])if(p&&!(p in C.ni)){pa=pb=null}selD=null;zange=null;Z=auf();sichern();zeige()}
// Zweimal tippen, bevor etwas Größeres passiert
function sicher(b,k,t,f){if(sure===k){sure='';f();return}sure=k;b.textContent=t;setTimeout(()=>{if(sure===k){sure='';tafel()}},4000)}
function tausche(x){if(zu())return;if(Z.on){say('Erst ausschalten, dann reparieren.');return}if(!fault){say('War in Ordnung.');return}
 if(x.w!==undefined?fault.w===x.w:fault.d===x.d){fault=null;const b=sb_(),neu1=!b.fe[pr.id];b.fe[pr.id]=1;save();snd(660,.25);say(`Gefunden! ${x.d?x.d+' war kaputt':'Die Ader war innen gebrochen'}.${fz?` Umsonst getauscht: ${fz}.`:' Gleich beim ersten Mal.'}${neu1?' +50 Punkte.':''}`);fz=0;res=null;zeige()}
 else{fz++;snd(120,.2);say(`${x.d||'Die Ader'} war in Ordnung. Miss erst nach, bevor du tauschst.`)}}
function klick(e){let x;const q=s=>e.target.closest(s);
 if(x=q('[data-bw]')){werk=x.dataset.bw;von=null;selW=null;tafel();marken();return}
 if(x=q('[data-um]')){um(x.dataset.um);return}
 if(x=q('[data-ba]')){const a=x.dataset.ba;
  if(a==='strom')strom();else if(a==='zeig')hin();else if(a==='fuehr'){fuehr^=1;tafel();marken();if(fuehr)hin()}else if(a==='undo')zurueck();else if(a==='von'){von=null;marken();tafel()}
  else if(a==='ab')ab(selW);else if(a==='neuw')tausche({w:selW});else if(a==='neud')tausche({d:selD});else if(a==='weg')weg(selD);
  else if(a==='fest'){Z.fest={...Z.fest,[selD]:Z.fest?.[selD]?0:1};Z.v[selD]=Z.fest[selD];tafel()}
  else if(a==='rest'){if(!gesperrt())sicher(x,a,'Wirklich? Gibt keine Punkte',()=>{merke();sb_().auto[pr.id]=1;for(let n;n=naechste().falsch;)W.splice(n.i,1),lay();rest();sichern();zeige();say('Der Rest ist verdrahtet. Schau dir im Plan an, wohin die Adern gehen.')})}
  else if(a==='leer'){if(!gesperrt())sicher(x,a,'Wirklich alle abnehmen?',()=>{merke();delete sb_().auto[pr.id];setD(Object.keys(D),[]);Z=auf();selW=von=zange=null;sichern();zeige();if(fuehr)hin()})}
  else if(a==='test')pruefe();else if(a==='fehler'){if(zu())return;fz=0;Z=auf();if(verstecke()){res=null;werk='meter';zeige();say('Ein Teil oder eine Ader ist jetzt kaputt. Schalte ein, schau, was nicht geht, und miss dich heran. Was kaputt ist, tippst du an und erneuerst es.')}}
  else if(a==='aufg')sicher(x,a,'Wirklich auflösen?',()=>{const f=fault;fault=null;say(f.d?`Es war ${f.d}: ${({coil:'Die Spule war durchgebrannt',aux:'Der Hilfskontakt 13/14 hatte keinen Kontakt',main:'Der Hauptkontakt 3/4 war verbrannt'})[f.k]||'innen unterbrochen'}.`:`Es war die Ader ${W[f.w].a} – ${W[f.w].b}, innen gebrochen.`);res=null;zeige()})
  else if(a==='next'){const i=PR.indexOf(pr);oeffne(PR[i+1].id)}
  return}
 if(x=q('[data-bm]')){mm=x.dataset.bm;warn=0;tafel();marken();return}
 if(x=q('[data-bz]')){zg=+x.dataset.bz;tafel();return}
 if(q('#boff')){pa=pb=zange=null;zg=0;marken();tafel();return}
 if(!q('#bsvg'))return;
 const nah=(X,Y,r)=>{let b=null,m=r;document.querySelectorAll('#bsvg .t').forEach(e=>{const c=e.querySelector('circle').getBoundingClientRect(),d=Math.hypot(c.left+c.width/2-X,c.top+c.height/2-Y);if(d<m){m=d;b=e}});return b},wire=(X,Y)=>{for(const r of [0,4,8,12])for(let a=0;a<(r?12:1);a++){const h=document.elementsFromPoint(X+r*Math.cos(a*Math.PI/6),Y+r*Math.sin(a*Math.PI/6)).find(e=>e.closest?.('#bsvg [data-w]'));if(h)return h.closest('[data-w]')}return null};
 const am=werk==='meter'&&mm==='amp',t=q('.t')||(e.detail&&!am?nah(e.clientX,e.clientY,phone.matches?20:10):null);if(t&&!am){klemme(t.dataset.t);return}
 const w=q('[data-w]')||(am&&e.detail?wire(e.clientX,e.clientY):null);if(w){ader(+w.dataset.w);return}if(x=q('[data-d]'))geraet(x.dataset.d)}
// ---- Prüfung sichtbar abspielen ----
function pruefe(){if(zu())return;if(!pr.frei&&!naechste().da){say('Noch keine Ader verlegt.');return}res=[];sicht='bank';werk='test';Z=frisch();
 play=pr.frei?{g:freiTest(hilf(Z,res)),r:0}:{g:pr.test(hilf(Z,res)),r:0};zeige()}
function* freiTest(t){yield 1.2;t.chk('Einschalten ohne Kurzschluss',1);for(const k in D)if(typ(k)==='M1'||k==='E1')t.chk('Schutzleiter an '+k,t.con('X0:PE',k+':PE'),`PE von X0 an ${k}:PE.`);for(const k in D){const ts=kl(k).filter(n=>!W.some(w=>w.a===n||w.b===n)),t0=typ(k);if(t0==='M1')t.chk(`${k}: U, V, W angeschlossen`,!ts.some(n=>/[UVW]$/.test(n)));if(t0==='K1'||t0==='KT')t.chk(`${k}: Spule A1 und A2 angeschlossen`,!ts.some(n=>/A[12]$/.test(n)));if(/^[PE]/.test(t0))t.chk(`${k}: beide Seiten angeschlossen`,!ts.some(n=>!/PE$/.test(n)))}}
function fertig(){play=null;Z.on=0;Z.psu=0;Z.v={};const alles=res.length&&res.every(r=>r[1]),b=sb_();if(alles&&!pr.frei&&!fault){const n=!b.ok[pr.id]&&!b.auto[pr.id];if(n)b.ok[pr.id]=1;save();say(n?'Bestanden! +100 Punkte.':b.ok[pr.id]?'Bestanden!':'Bestanden. Punkte gibt es, wenn du selbst verdrahtest.')}snd(alles?660:120,.25);zeige()}
function step(dt){if(!gebaut)return;let n=play?3:1;while(n--&&(play||n===0)){if(play){play.r-=dt;if(play.r<=1e-6){const r=play.g.next();if(r.done){fertig();break}play.r+=r.value;tafel()}}
  for(const [t,m] of schritt(Z,dt>.15?.1:dt)){if(t==='clack')snd(140,.09);else{snd(t==='aus'?70:90,.35);if(play){res.push([m,false,'']);fertig()}else{say(m);ops();tafel();marken()}break}}if(!play)break}
 malen()}
// ---- Anzeigen ----
function marken(){const s=$('bsvg');if(!s)return;s.querySelectorAll('.tgt').forEach(e=>e.classList.remove('tgt'));s.querySelectorAll('.wahl').forEach(e=>e.classList.remove('wahl'));s.querySelectorAll('.wg').forEach(e=>e.classList.toggle('sel',+e.dataset.w===(werk==='meter'?zange:selW)));s.querySelectorAll('.dev').forEach(e=>e.classList.toggle('sel',werk==='dev'&&e.dataset.d===selD));
 if(von)tE(von)?.classList.add('wahl');if(werk==='wire'&&fuehr&&!pr.frei&&!fault&&!Z.on){const n=naechste();if(n.falsch)s.querySelector(`.wg[data-w="${n.falsch.i}"]`)?.classList.add('tgt');else n.next?.forEach(t=>t!==von&&tE(t)?.classList.add('tgt'))}
 const P=sicht==='plan'?PP:C.CP;$('bleads').innerHTML=werk!=='meter'||mm==='amp'?'':[pa,pb].map((n,i)=>{if(!n||!P[n])return'';const [x,y,t]=P[n],f=t==='b'?1:-1,h=i?1:-1;return`<g pointer-events="none"><path d="M${x} ${y}l${h*9} ${f*15}" stroke="#6d7a83" stroke-width="4"/><path d="M${x+h*9} ${y+f*15}l${h*17} ${f*28}" stroke="${i?'#23292e':'#d01616'}" stroke-width="10" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="4" fill="#ffd21f" stroke="#111"/></g>`}).join('')}
function messwert(){if(mm==='amp')return zange==null||!W[zange]||!Z.Vac?['- - -','A']:(i=>i>5e-5&&i<.1?[de(i*1e3,1),'mA']:[de(i,2),'A'])(iw(Z,W[zange]));const u={dc:'V⎓',ac:'V~',ohm:'Ω'}[mm];if(!pa||!pb||!Z.Vac)return['- - -',u];
 if(mm!=='ohm'){const v=mm==='ac'?uA(Z,pa,pb):uD(Z,pa,pb);return[de(Math.abs(v)<.005?0:v,Math.abs(v)<100?2:1),u]}
 if(Z.on||uA(Z,pa,pb)>.5||Math.abs(uD(Z,pa,pb))>.1){if(!warn){warn=1;say('Ω misst man nur spannungsfrei. Schalte erst aus.')}return['Spannung!',u]}
 const V=loes(zweige(Z,0),[...netz(0),...erde(),[pa,pb,0,1e-3,0]]),r=Math.abs(V[C.ni[pa]][0]-V[C.ni[pb]][0])/1e-3;return r>2e7?['OL',u]:r>=1e6?[de(r/1e6,2),'MΩ']:r>=1e3?[de(r/1e3,2),'kΩ']:[de(r,r<100?1:0),u]}
const knopfe=(...b)=>`<div class="row">${b.filter(Boolean).join('')}</div>`,kn=(a,t,c='')=>`<button data-ba="${a}" class="${c}">${t}</button>`;
function tafel(){document.querySelectorAll('#bdo button').forEach(e=>{e.classList.toggle('on',e.dataset.bw===werk);e.setAttribute('aria-pressed',e.dataset.bw===werk)});const e=$('bpa');sure='';let h='';e.className=werk==='meter'?'meter':'';
 if(werk==='wire'){const n=naechste();
  if(selW!=null&&W[selW]){const w=W[selW];h=`<p><b>Ader ${w.a} – ${w.b}</b></p>`+(w.fix?'<p>Diese Zuleitung ist fertig verlegt.</p>':knopfe(fault?kn('neuw','Ader erneuern','pri'):kn('ab','Ader abnehmen','pri')))}
  else if(von)h=`<p><b>Von ${von}.</b> Tippe jetzt die zweite Klemme an${fuehr&&n?.next?.includes(von)?`: <b>${n.next.find(x=>x!==von)}</b>`:''}.</p>`+knopfe(kn('von','Abbrechen'));
  else{const leer=!roh().length;if(leer||pr.frei)h+=`<p>${pr.say}</p>`;
   if(fault)h+='<p>Ein Fehler ist versteckt. Tippe eine Ader oder ein Gerät an, um es zu erneuern.</p>';
   else if(pr.frei)h+=`<select id="badd" aria-label="Gerät hinzufügen"><option value="">+ Gerät hinzufügen</option>${Object.keys(TYP).map(t=>`<option value="${t}" ${passt(t)?'':'disabled'}>${TYP[t].n}${passt(t)?'':neu(t)?' (kein Platz)':' (schon da)'}</option>`).join('')}</select><p class="kl">Ader ziehen: erst die eine Klemme antippen, dann die andere.</p>`;
   else{h+=`<div class="bbar"><i style="width:${n.da/n.ges*100}%"></i></div><p>${n.falsch?`Die Ader <b>${n.falsch.a} – ${n.falsch.b}</b> steht so nicht im Plan. Tippe sie an und nimm sie ab, oder probier aus, ob es trotzdem geht.`:n.fertig?'<b>Alles verdrahtet.</b> Schalte ein und probier es aus, dann lass prüfen.':fuehr&&n.next?`Nächste Ader: <b>${n.next[0]} → ${n.next[1]}</b>`:'Verdrahte nach dem Plan. Fertige Strecken werden dort grün.'} <span class="kl">${n.da} von ${n.ges}</span></p>`}
   const f=n&&n.fertig&&!n.falsch;if(!fault)h+=knopfe(f?kn('test','Prüfen lassen','pri'):!pr.frei&&fuehr&&!n.falsch&&kn('zeig','Zeig mir die Stelle','pri'),log.length&&kn('undo','Rückgängig'),!pr.frei&&!f&&kn('fuehr',fuehr?'Ohne Führung':'Mit Führung'),!pr.frei&&!f&&kn('rest','Rest verdrahten lassen'),!leer&&kn('leer','Alle Adern abnehmen'))}}
 else if(werk==='meter'){h=`<div class="mt"><div class="lcd"><b id="blcd"></b><span id="bun"></span></div>`+(mm==='amp'?`<button class="lead" disabled>Zange<br>${zange!=null&&W[zange]?W[zange].id:'–'}</button><button class="lead" disabled>Ader<br>antippen</button>`:`<button class="lead ${zg?'':'act'}" data-bz="0" style="background:#a81212">Rot<br>${pa||'–'}</button><button class="lead ${zg?'act':''}" data-bz="1">Schwarz<br>${pb||'–'}</button>`)+`</div><div class="row">${[['dc','V⎓'],['ac','V~'],['ohm','Ω'],['amp','A']].map(([k,t])=>`<button data-bm="${k}" class="${k===mm?'on':''}">${t}</button>`).join('')}<button id="boff" aria-label="Abnehmen">×</button></div>`}
 else if(werk==='dev'){if(!selD||!D[selD])h='<p>Tippe ein Gerät an. Dann siehst du, wie es innen aussieht und was sich beim Schalten bewegt.</p>';
  else{const k=selD,t=typ(k),I=INN[t],q=t==='Q1'||t==='F1';h=`<h2>-${k} ${D[k].n}</h2>${I?`<svg class="inn i${t}" id="binn" viewBox="0 0 360 192" role="img" aria-label="${D[k].n} von innen">${I[0]}</svg><p id="bit"></p>`:''}<p class="kl">${D[k].d}</p>`+knopfe(q&&`<button data-um="${k}">${Z.v[k]===0?'Einschalten':'Auslösen (Test)'}</button>`,/^S[012]$/.test(t)&&(t==='S2'?`<button data-um="${k}" class="pri">${Z.v[k]?'Entriegeln':'Betätigen'}</button>`:`<button data-dr="${k}" class="pri press">Betätigen</button>`+kn('fest',Z.fest?.[k]?'Loslassen':'Gedrückt halten',Z.fest?.[k]?'on':'')),t==='WS'&&`<button data-um="${k}" class="pri">Umschalten</button>`,fault&&!['X0','T1','F1'].includes(t)&&kn('neud','Ersetzen','pri'),pr.frei&&kn('weg','Ausbauen'))}}
 else{const al=res?.length&&!play&&res.every(r=>r[1]);const li=res?`<ul class="bres">${res.map(r=>`<li class="${r[1]?'y':'n'}">${r[1]?'✓':'✗'} ${r[0]}${r[2]?`<br><span class="kl">${r[2]}</span>`:''}</li>`).join('')}</ul>`:'';h=res?`<h2>${play?'Prüfung läuft …':al?'Alles bestanden':'Noch nicht ganz'}</h2>`:`<p>${pr.frei?'Die Prüfung schaltet ein und sieht nach Kurzschlüssen, fehlenden Schutzleitern und vergessenen Klemmen.':'Die Prüfung bedient deine Schaltung wie bei einer Abnahme: starten, stoppen, Schutz auslösen. Es zählt, ob sie funktioniert. Du darfst also auch anders verdrahten als im Plan.'}</p>`;
  if(!play)h+=fault?`<p>Ein Fehler ist versteckt.</p>`+knopfe(kn('test','Prüfen'),kn('aufg','Auflösen')):knopfe(kn('test',res?'Noch einmal prüfen':'Prüfen',al?'':'pri'),al&&!pr.frei&&kn('fehler','Fehler verstecken','pri'),al&&!pr.frei&&PR[PR.indexOf(pr)+1]&&kn('next','Nächste Aufgabe'));h+=li}
 const oben=e.scrollTop;e.innerHTML=h;e.scrollTop=play?1e4:e._w===werk+selD+!!play?oben:0;e._w=werk+selD+!!play;innen()}
function innen(){const s=$('binn');if(!s||!D[selD])return;const k=selD,t=typ(k),m=Z.m[k],an=t==='K1'?Z.k[k]:t==='KT'?Z.t[k]>=3:t==='Q1'||t==='F1'?Z.v[k]!==0:t==='T1'?Z.psu:t==='M1'?m?.run:t==='E1'?ulampe(Z,k)>200:/^P/.test(t)?ulampe(Z,k)>20:Z.v[k];s.classList.toggle('an',!!an);s.classList.toggle('li',m?.dir<0);
 const x=INN[t][an?2:1];if($('bit').textContent!==x)$('bit').textContent=x;if(t==='KT')s.querySelector('.zg').style.transform=`rotate(${Math.min(3,Z.t[k]||0)*120}deg)`}
function malen(){if(!$('bsvg'))return;const b=k=>$('bd-'+k),set=(k,h)=>{const e=b(k);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
 if(sicht==='bank')for(const k in D){const t=typ(k),d=D[k],x=d.x+d.w/2,y=d.y+d.h/2,v=Z.v[k];
  if(t==='Q1'||t==='F1'){const on=v!==0;set(k,`<rect x="${x-10}" y="${y-16}" width="20" height="34" rx="3" fill="#2a343b"/><rect x="${x-8}" y="${on?y-14:y+2}" width="16" height="14" rx="2" fill="${on?'url(#gRed)':'url(#gGrn)'}"/><text x="${x+15}" y="${y+14}" font-size="13" fill="#141a20">${on?1:0}</text>`)}
  else if(t==='K1'){const on=Z.k[k];set(k,`<rect x="${x-24}" y="${y-14}" width="48" height="29" rx="4" fill="#0d1215" stroke="${on?'#ffd21f':'#66757f'}" stroke-width="${on?2.5:1}"/><rect x="${x-18}" y="${on?y+1:y-11}" width="36" height="12" rx="2" fill="url(#gOr)"/>`)}
  else if(t==='KT')b('KT').setAttribute('width',Math.min(3,Z.t[k]||0)*80/3);else if(t==='T1')b(k).setAttribute('fill',Z.psu?'#19d46a':'#5f6b72');
  else if(t==='WS')set(k,`<rect x="${x-19}" y="${y-20}" width="38" height="46" rx="4" fill="url(#gBox)" stroke="#8a959b"/><path d="M${x-15} ${v?y+20:y-14}h30" stroke="#59636b" stroke-width="4" stroke-linecap="round"/>`);
  else if(t==='P1')lamp(b(k),ulampe(Z,k),'#19d46a','#9fc7ad');else if(t==='P2')lamp(b(k),ulampe(Z,k),'#ff2a2a','#cf9a9a');else if(t==='E1')lamp(b(k),ulampe(Z,k)/9.6,'#ffd21f','#e8edef');
  else if(/^S/.test(t)){const a=t==='S2'?23:19;b(k).setAttribute('r',v?a-5:a);b(k).setAttribute('stroke',v?'#ffd21f':'none');b(k).setAttribute('stroke-width',4)}
  else if(t==='M1'){let e=b(k);if(!e){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='bd-'+k;g.setAttribute('pointer-events','none');document.querySelector(`#bsvg [data-d="${k}"]`).append(g);e=g}const m=Z.m[k]||{},cx=x+72,cy=y+15;set(k,`<g class="rad ${m.run?'an':''} ${m.dir<0?'li':''}"><circle cx="${cx}" cy="${cy}" r="17" fill="url(#gMet)" stroke="#3b4750" stroke-width="2"/><path d="M${cx} ${cy-13}V${cy+13}M${cx-13} ${cy}H${cx+13}" stroke="#3b4750" stroke-width="4"/><circle cx="${cx}" cy="${cy-11}" r="4" fill="#f26a1b"/></g>`)}}
 if(Z.Vac)document.querySelectorAll('#bsvg .wg').forEach(e=>{const w=W[e.dataset.w];e.classList.toggle('flow',!!Z.on&&!!w&&iw(Z,w)>2e-3)});
 const m=Object.keys(D).filter(k=>typ(k)==='M1').map(k=>Z.m[k]).find(m=>m&&(m.on||m.n>.1));$('bst').textContent=play?'Prüfung läuft':!Z.on?(fault?'Aus · Fehler versteckt':'Aus'):m?.hum?'Motor brummt und dreht nicht':m?.run?`Motor läuft ${m.dir<0?'links':'rechts'}${m.asym?', eine Phase fehlt':''}`:'Unter Spannung'+(fault?' · Fehler versteckt':'');$('bst').classList.toggle('an',!!Z.on);
 document.querySelectorAll('#bop [data-um]').forEach(e=>e.classList.toggle('on',typ(e.dataset.um)==='S2'&&!!Z.v[e.dataset.um]));if(werk==='meter'&&$('blcd')){const [a,u]=messwert();if($('blcd').textContent!==a){$('blcd').textContent=a;$('blcd').classList.toggle('long',a.length>7)}$('bun').textContent=u}innen()}
const punkte=b=>b?Object.keys(b.ok||{}).length*100+Object.keys(b.fe||{}).length*50:0;
function lade(p,w,d){pr=p;fault=null;setD(d||p.d,w);Z=auf()}
return{PR,step,punkte,auf:bau,x:{lade,solution,naechste,test,kandidaten,verstecke,frisch,schritt,uD,iw,W:()=>W,C:()=>C,Z:()=>Z,D:()=>D,F:()=>fault,fehler:f=>fault=f,oeffne}}})();
