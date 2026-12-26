// ---------- Anlage 3: Pumpstation mit Stern-Dreieck-Anlauf und Füllstandsmessung 4–20 mA ----------
{
 const kt='Hauptkontakte 1/2, 3/4, 5/6. Spule A1/A2: 24 V DC, 96 Ω, zieht ab etwa 17 V an. ';
 const D={
  X0:{n:'Einspeisung',d:DEV.X0.d,w:130,b:['L1','L2','L3','N','PE'],fix:0},
  Q0:{n:'Hauptschalter',d:DEV.Q0.d,w:112,t:['1','3','5'],b:['2','4','6'],fix:1},
  Q1:{n:'Motorschutzschalter',d:'Eingestellt auf 8,5 A. Löst bei Überlast verzögert aus, ab etwa 22 A sofort (vereinfacht). Hilfskontakt 13/14 meldet an die SPS.',w:140,t:['1','3','5','13'],b:['2','4','6','14'],fix:1},
  K1:{n:'Netzschütz',d:kt+'Legt die drei Leiter an U1, V1 und W1. 13/14 meldet an die SPS.',w:160,t:['A1','1','3','5','13'],b:['A2','2','4','6','14'],fix:1},
  K2:{ty:'K1',n:'Sternschütz',d:kt+'Verbindet beim Anlauf U2, V2 und W2 zum Sternpunkt. Der Öffner 21/22 verriegelt das Dreieckschütz.',w:160,t:['A1','1','3','5','21'],b:['A2','2','4','6','22'],fix:1},
  K3:{ty:'K1',n:'Dreieckschütz',d:kt+'Legt nach dem Anlauf 400 V an jede Wicklung. Der Öffner 21/22 verriegelt das Sternschütz, 13/14 meldet an die SPS.',w:180,t:['A1','1','3','5','13','21'],b:['A2','2','4','6','14','22'],fix:1},
  F1:{n:'Leitungsschutzschalter',d:DEV.F1.d,w:52,t:['1'],b:['2'],fix:1},
  T1:{n:'Netzteil 24 V DC',d:DEV.T1.d,w:160,t:['L','N'],b:['+','-'],fix:1},
  F2:{n:'Feinsicherung 24 V',d:DEV.F2.d,w:52,t:['1'],b:['2'],fix:1},
  X1:{n:'Verteilerklemmen 24 V / 0 V',d:DEV.X1.d,w:104,t:['24V'],b:['0V'],fix:0},
  A1:{n:'SPS',d:'Eingänge I: 24 V = Signal 1. AI0 misst den Strom vom Füllstandssensor über 250 Ω. Ausgänge Q schalten 24 V von Klemme 2L+ durch.',w:740,t:['L+','M','I0.0','I0.1','I0.2','I0.3','I0.4','I0.5','AI0'],b:['2L+','Q0.0','Q0.1','Q0.2','Q0.3','Q0.4'],fix:1},
  M1:{ty:'M6',s:'Pumpenmotor',n:'Pumpenmotor',d:'Asynchronmotor 4 kW, 400 V Dreieck, 8,2 A. Sechs Klemmen, je Wicklung 4 Ω: U1–U2, V1–V2, W1–W2. Er läuft im Stern an, das drückt den Anlaufstrom auf ein Drittel.',w:270,t:['U1','V1','W1','W2','U2','V2','PE'],fix:1},
  B1:{ty:'LT',n:'Füllstandssensor',d:'Zweileiter-Sensor 4–20 mA: leer 4 mA, voll 20 mA. Bei 50 % sind es 12 mA. 0 mA heißt Drahtbruch.',w:92,t:['+','-'],fix:1},
  B2:{ty:'FL',n:'Trockenlaufschutz',d:'Schwimmerschalter im Brunnen, Kontakt 13/14. Bei genug Wasser geschlossen. Fehlt das Signal, sperrt die SPS die Pumpe.',w:92,t:['13','14'],fix:1},
  P1:{s:'Automatik',n:'Meldeleuchte grün',d:'Leuchtet, wenn die Automatik an ist. 24 V, 500 Ω.',w:84,t:['1','2'],fix:1},
  P2:{n:'Meldeleuchte rot',d:'Leuchtet bei Störung. 24 V, 500 Ω.',w:84,t:['1','2'],fix:1},
  S1:{n:'Taster Start',d:'Schließer 13/14. Schaltet die Automatik ein. Gepumpt wird erst, wenn der Behälter unter 40 % fällt.',w:84,t:['13','14'],fix:1},
  S0:{n:'Taster Stopp',d:DEV.S0.d,w:84,t:['11','12'],fix:1},
  S2:{n:'Not-Halt',d:DEV.S2.d,w:84,t:['11','12'],fix:1}
 };
 const cab=place(D,[['X1','A1'],['F2','T1','F1','Q0','X0'],['Q1','K1','K2','K3'],['M1','B1','B2','P1','P2','S1','S0','S2']]);
 // Die Adern 4 bis 6 führen zum Motorschutz, daran misst tick() den Motorstrom
 const W=[
  ['X0:L1','Q0:1','p'],['X0:L2','Q0:3','p'],['X0:L3','Q0:5','p'],['Q0:2','Q1:1','p'],['Q0:4','Q1:3','p'],['Q0:6','Q1:5','p'],
  ['Q1:2','K1:1','p'],['Q1:4','K1:3','p'],['Q1:6','K1:5','p'],['K1:1','K3:1','p'],['K1:3','K3:3','p'],['K1:5','K3:5','p'],
  ['K1:2','M1:U1','p'],['K1:4','M1:V1','p'],['K1:6','M1:W1','p'],['K3:2','M1:W2','p'],['K3:4','M1:U2','p'],['K3:6','M1:V2','p'],
  ['K3:2','K2:2','p'],['K3:4','K2:4','p'],['K3:6','K2:6','p'],['K2:1','K2:3','p'],['K2:3','K2:5','p'],['X0:PE','M1:PE','e'],
  ['Q0:2','F1:1','p'],['F1:2','T1:L','p'],['X0:N','T1:N','n'],['T1:-','X0:PE','e'],['T1:+','F2:1','d'],['F2:2','X1:24V','d'],['T1:-','X1:0V','m'],
  ['X1:24V','A1:L+','d'],['X1:0V','A1:M','m'],['X1:24V','S0:11','d'],['S0:12','A1:I0.0','d'],['X1:24V','S1:13','d'],['S1:14','A1:I0.1','d'],
  ['X1:24V','B2:13','d'],['B2:14','A1:I0.2','d'],['X1:24V','K1:13','d'],['K1:14','A1:I0.3','d'],['X1:24V','K3:13','d'],['K3:14','A1:I0.4','d'],
  ['X1:24V','Q1:13','d'],['Q1:14','A1:I0.5','d'],['X1:24V','B1:+','d'],['B1:-','A1:AI0','d'],['X1:24V','S2:11','d'],['S2:12','A1:2L+','d'],
  ['A1:Q0.0','K1:A1','d'],['K1:A2','X1:0V','m'],['A1:Q0.1','K3:21','d'],['K3:22','K2:A1','d'],['K2:A2','X1:0V','m'],
  ['A1:Q0.2','K2:21','d'],['K2:22','K3:A1','d'],['K3:A2','X1:0V','m'],['A1:Q0.3','P1:1','d'],['P1:2','X1:0V','m'],['A1:Q0.4','P2:1','d'],['P2:2','X1:0V','m']];
 const PW={'X0:N':[720,40],'X0:PE':[790,40],'M1:PE':[240,540],'F1:1':[660,205],'F1:2':[660,255],'T1:L':[660,320],'T1:N':[720,320],'T1:+':[660,390],'T1:-':[720,390],'F2:1':[660,440],'F2:2':[660,490],'X1:24V':[660,550],'X1:0V':[720,550]};
 ['1','3','5'].forEach((t,i)=>{const X=90+i*50,u=String(+t+1);Object.assign(PW,{['X0:L'+(i+1)]:[X,40],['Q0:'+t]:[X,85],['Q0:'+u]:[X,135],['Q1:'+t]:[X,205],['Q1:'+u]:[X,255],['K1:'+t]:[X,325],['K1:'+u]:[X,375],['K3:'+t]:[X+180,325],['K3:'+u]:[X+180,375],['K2:'+u]:[X+380,460],['K2:'+t]:[X+380,510],['M1:'+['U1','V1','W1'][i]]:[X,480],['M1:'+['V2','U2','W2'][i]]:[X,600]})});
 const CT={'X1:24V':[40,40],'X1:0V':[40,600],'B1:+':[650,110],'B1:-':[650,175],'A1:AI0':[650,275],'A1:2L+':[760,275],'A1:L+':[860,275],'A1:M':[900,345],'K1:A1':[150,475],'K1:A2':[150,530],'K3:21':[300,385],'K3:22':[300,430],'K2:A1':[300,475],'K2:A2':[300,530],'K2:21':[450,385],'K2:22':[450,430],'K3:A1':[450,475],'K3:A2':[450,530],'P1:1':[600,430],'P1:2':[600,490],'P2:1':[750,430],'P2:2':[750,490]};
 [['S0',100,11],['S1',190,13],['B2',280,13],['K1',370,13],['K3',460,13],['Q1',550,13],['S2',760,11]].forEach(([k,X,t])=>{CT[k+':'+t]=[X,110];CT[k+':'+(t+1)]=[X,165]});
 [100,190,280,370,460,550].forEach((X,i)=>CT['A1:I0.'+i]=[X,275]);[150,300,450,600,750].forEach((X,i)=>CT['A1:Q0.'+i]=[X,345]);
 const mA=()=>F('B1','low')?8:F('B1','high')?20:4+.16*S.lv,WI=['U','V','W'].map(p=>['M1:'+p+'1','M1:'+p+'2']);
 // Motorwiderstand: im Stillstand klein (Anlaufstrom), bei Schieflast noch kleiner
 const zf=()=>(.3+.7*Math.min(1,S.n/.75))*(S.asym?.5:1);

 PLANTS.pumpe={
  name:'Pumpstation',DEV:D,WIRES:mkWires(W),cab,nI:6,nQ:5,K:['K1','K2','K3'],PW,CT,In:9.5,Im:22,
  retry:'den Behälter einmal vollpumpen zu lassen',ops:{s1:'Start'},
  init:()=>({k3:0,lv:30,n:0,asym:0,over:0}),
  branches(R,sw){
   for(const [k,on] of [['K1',S.k1],['K2',S.k2],['K3',S.k3]]){
    for(const [a,b] of [['1','2'],['3','4'],['5','6']])sw(k,a,b,on&&!F(k,'main'+a));
    if(k!=='K2')sw(k,'13','14',on&&!F(k,'aux'));if(k!=='K1')sw(k,'21','22',!on&&!F(k,'nc'));if(!F(k,'coil'))R(k+':A1',k+':A2',96)}
   sw('B2','13','14',!F('B2'));R('A1:AI0','A1:M',250);if(!F('B1','open'))R('B1:+','B1:-',24e3/mA()-250)},
  motor(R,ac){const z=zf();WI.forEach(([a,b],i)=>{if(!(i===1&&F('M1','open')))ac?R(a,b,68*z,51*z):R(a,b,4)})},
  im:()=>WI.map(([a,b],i)=>i===1&&F('M1','open')?0:uAC(a,b)/(85*zf())),
  sensor(){S.b1on=Vdc&&!F('B1','open')&&uDC('B1:+','B1:-')>8?1:0},
  plc(P,dt){const I=P.I;P.mA=uDC('A1:AI0','A1:M')*4;P.L=Math.max(0,Math.min(100,(P.mA-4)/.16));P.wb=P.mA<3.6?1:0;
   P.M=(I[1]||P.M)&&I[0]&&I[2]&&I[5]&&!P.wb?1:0;
   P.M2=P.M&&(P.L<40||P.M2&&P.L<80)?1:0;P.ts=P.M2?(P.ts||0)+dt:0;
   const d=P.M2&&P.ts>=3.3;P.tf=!!P.Q[0]!==!!I[3]||P.Q[2]&&!I[4]?P.tf+dt:0;
   P.Q=[P.M2,P.M2&&P.ts<3?1:0,d?1:0,P.M,!I[5]||!I[2]||P.wb||P.tf>1?1:0]},
  mech(dt){const m=Math.max(...S.im),lo=Math.min(...S.im),on=m>1;S.asym=on&&lo<.8*m?1:0;
   const sym=on&&!S.asym,to=sym?(S.k3?1:.8):on&&S.n>.5?.7:0;S.n+=(to-S.n)*dt*(on?1.2:.35);
   S.single=0;S.hum=S.asym&&S.n<.45?1:0;S.run=on&&!S.hum?1:0;
   const q=S.n>.35?(S.n-.35)*17:0;S.lv=Math.max(10,Math.min(100,S.lv+(q-4)*dt));S.over=S.lv>=100&&q>4?1:0;
   if(S.p2>5){S.go=0;S.okRun=0}
   else if(S.run&&S.k3&&sym&&S.p1>20)S.go=1;
   else if(S.go&&!S.k1&&!S.plc.Q[0]&&S.lv>70){if(S.go===1){S.go=2;S.count++}S.okRun+=dt*2}},
  // ---- Zeichnung ----
  io:['Stopp','Start','Wasser im Brunnen','Rückmeldung Netzschütz','Rückmeldung Dreieckschütz','Motorschutz'],qo:['Netzschütz','Sternschütz','Dreieckschütz','Grün','Rot'],
  ai:P=>[P.wb,`AI0 Füllstand: ${de(Math.max(0,P.mA||0),1)} mA = ${P.wb?'Drahtbruch':de(P.L||0,0)+' %'}`],
  rungs:[
   ['Automatik merken',['( I0.1 Start','oder M0.0 )','I0.0 Stopp nicht gedrückt','I0.2 Wasser im Brunnen','I0.5 Motorschutz ein','AI0 über 3,6 mA'],'M0.0 → Q0.3',P=>[P.I[1],P.M,P.I[0],P.I[2],P.I[5],!P.wb,P.M]],
   ['Pumpen: ein unter 40 %, aus ab 80 %',['M0.0 Automatik','Füllstand unter 40 %','oder M0.1 und unter 80 %'],'M0.1 → Q0.0',P=>[P.M,P.L<40,P.M2&&P.L<80,P.M2]],
   ['Stern in den ersten 3 s',['M0.1 Pumpen','Zeit unter 3 s'],'Q0.1',P=>[P.M2,P.ts<3,P.Q[1]]],
   ['Dreieck nach 3,3 s',['M0.1 Pumpen','Zeit über 3,3 s'],'Q0.2',P=>[P.M2,P.ts>=3.3,P.Q[2]]],
   ['Rote Lampe',['I0.5 Motorschutz aus','oder: I0.2 kein Wasser','oder: AI0 unter 3,6 mA','oder: Rückmeldung passt länger als 1 s nicht zum Ausgang'],'Q0.4',P=>[!P.I[5],!P.I[2],P.wb,P.tf>1,P.Q[4]]]],
  size:c=>c?[960,640]:[860,690],
  path:{'Q0:2|F1:1':'M90 135V170H660V205','T1:-|X0:PE':'M720 390V410H790V40','X0:PE|M1:PE':'M790 40V62H602V540H240','K1:1|K3:1':'M90 325V272H270V325','K1:3|K3:3':'M140 325V285H320V325','K1:5|K3:5':'M190 325V298H370V325',
   'K3:2|M1:W2':'M270 375V630H190V600','K3:4|M1:U2':'M320 375V644H140V600','K3:6|M1:V2':'M370 375V658H90V600','K3:2|K2:2':'M270 375V440H470V460','K3:4|K2:4':'M320 375V428H520V460','K3:6|K2:6':'M370 375V416H570V460'},
  cpath:{},
  sheet(c,T,D,three){const col=(k,X)=>D(k,[X-60,475,90,55],`<rect x="${X-25}" y="485" width="50" height="35"/><path d="M${X} 475v10M${X} 520v10"/>`,0);
   const set=(k,x,y,l)=>D(k,[x-28,y,143,50],[x,x+50,x+100].map(a=>no(a,y,y+50)).join('')+`<path d="M${x-14} ${y+25}H${x+86}" stroke-dasharray="4 4"/>`,l);
   if(!c)return three('Q0',85)+three('Q1',205)+three('K1',325)+set('K3',270,325,-20)+set('K2',470,460,-20)+D('F1',[615,205,60,50],no(660,205,255),2)
    +D('T1',[640,320,105,70],'<rect x="640" y="320" width="105" height="70"/><path d="M640 390L745 320"/>',112)+D('F2',[615,440,60,50],'<rect x="653" y="448" width="14" height="34"/><path d="M660 440v50"/>',2)
    +D('M1',[80,480,165,120],'<circle cx="140" cy="540" r="40"/><path d="M90 480L112 511M140 480v20M190 480L168 511M90 600L112 569M140 600v-20M190 600L168 569M180 540H240"/><text x="128" y="538" font-size="20" fill="#141a20" stroke="none">M</text><text x="126" y="559" font-size="15" fill="#141a20" stroke="none">3 ~</text>',-50)+T(20,30,'-X0')+T(595,555,'-X1')+T(395,680,'4 kW  400 V Δ  8,2 A',13)+T(490,535,'Sternpunkt',13);
   return`<path d="M40 40H920" stroke="${COL.d}" stroke-width="3"/><path d="M40 600H920" stroke="${COL.m}" stroke-width="3"/>`+T(850,30,'24 V (-X1)')+T(850,625,'0 V (-X1)')
    +D('A1',[60,275,870,70],'<rect x="60" y="275" width="870" height="70" fill="#e3e9ed"/>',10,'-A1 SPS',0)
    +[['S0',100,1],['S1',190],['B2',280],['K1',370],['K3',460],['Q1',550],['S2',760,1]].map(([k,X,o])=>D(k,[X-48,110,64,55],(o?nc:no)(X,110,165),0)).join('')
    +D('B1',[600,110,100,65],'<rect x="625" y="110" width="50" height="65"/>',-2)+T(660,205,'4–20 mA',13)
    +D('K3',[252,385,64,45],nc(300,385,430),0)+D('K2',[402,385,64,45],nc(450,385,430),0)+col('K1',150)+col('K2',300)+col('K3',450)
    +[['P1',600],['P2',750]].map(([k,X])=>D(k,[X-60,430,90,60],`<circle cx="${X}" cy="460" r="17"/><path d="M${X} 430v13M${X} 477v13M${X-12} 448l24 24M${X+12} 448l-24 24"/>`,0)).join('')},
  scene:`<path d="M-900 -40H1800V192H-900z" fill="#a9cfe0"/><path d="M-900 150Q-500 90 -100 140T500 120T1100 135T1800 110V192H-900z" fill="#7fae7a"/><rect x="-900" y="188" width="2700" height="90" fill="#8a7a63"/><path d="M-900 190H1800" stroke="#5f8f4e" stroke-width="6"/>
<path d="M306 172h-46v14" fill="none" stroke="#5d6a73" stroke-width="9"/><path id="tap" d="M260 188v26" stroke="#2f8fd0" stroke-width="6" stroke-dasharray="7 5"/>
<path d="M316 178v12M496 178v12" stroke="#5d6a73" stroke-width="14"/><rect x="300" y="42" width="212" height="138" rx="8" fill="#eef4f6" stroke="#5d6a73" stroke-width="4"/><clipPath id="wcl"><rect x="303" y="45" width="206" height="132" rx="6"/></clipPath><g clip-path="url(#wcl)"><g id="water"><rect x="300" y="46" width="212" height="140" fill="#2f8fd0"/><path d="M300 48h212" stroke="#9fd6f5" stroke-width="5"/></g></g>
<path d="M300 72h16M300 125h16" stroke="#23303b" stroke-width="3"/><text x="321" y="77" font-size="14" fill="#141a20">80 % aus</text><text x="321" y="130" font-size="14" fill="#141a20">40 % ein</text><path id="over" d="M297 44v142M515 44v142" stroke="#2f8fd0" stroke-width="6" stroke-dasharray="12 7"/>
<rect x="386" y="18" width="32" height="28" rx="4" fill="#f26a1b"/><text x="346" y="36" font-size="14" fill="#141a20">-B1</text>
<path d="M604 150V26H478V48" fill="none" stroke="#5d6a73" stroke-width="12"/><path id="flowp" d="M604 150V26H478V60" fill="none" stroke="#2f8fd0" stroke-width="6" stroke-dasharray="10 8"/>
<path d="M596 192h116v34H596z" fill="#4e463a"/><path d="M600 200h108v26H600z" fill="#2f8fd0"/><path d="M622 172v44" stroke="#5d6a73" stroke-width="10"/><circle cx="614" cy="162" r="25" fill="#0e4c8a"/><g id="fan" transform="translate(614 162)"><path d="M0 -17V17M-17 0H17" stroke="#dfe5e8" stroke-width="5"/></g><rect x="640" y="146" width="66" height="34" rx="6" fill="#0e4c8a"/><path d="M656 146v34M670 146v34M684 146v34" stroke="#0a3560" stroke-width="4"/><text x="664" y="140" font-size="14" fill="#141a20">-M1</text><path d="M690 180v26" stroke="#23303b" stroke-width="2"/><circle cx="690" cy="206" r="7" fill="#ffd21f"/><text x="720" y="212" font-size="14" fill="#fff">-B2</text>
<g><rect x="790" y="44" width="84" height="142" rx="4" fill="#e3e6e4" stroke="#8b969d" stroke-width="2"/><circle id="l1" cx="813" cy="70" r="11"/><circle id="l2" cx="851" cy="70" r="11"/><circle cx="813" cy="104" r="9" fill="#12703a"/><circle cx="851" cy="104" r="9" fill="#7a1717"/><rect x="812" y="126" width="40" height="40" fill="#ffd21f"/><circle cx="832" cy="146" r="14" fill="#c81414"/></g><text x="430" y="221" text-anchor="middle" font-size="30" fill="#fff" id="cnt"></text>`,
  paint(){$('water').setAttribute('transform',`translate(0 ${132-S.lv*1.32})`);$('fan').setAttribute('transform',`translate(614 162) rotate(${S.t*S.n*700%360})`);
   const q=S.n>.4;$('flowp').setAttribute('opacity',q?1:0);$('flowp').setAttribute('stroke-dashoffset',-S.t*60*S.n);$('tap').setAttribute('stroke-dashoffset',-S.t*50);$('tap').setAttribute('opacity',S.lv>10?1:.25);
   $('over').setAttribute('opacity',S.over);$('over').setAttribute('stroke-dashoffset',-S.t*70);$('cnt').textContent='Behälter: '+Math.round(S.lv)+' %'},
  stat(){return S.over?'Behälter läuft über':S.run?(S.asym?'Pumpe läuft rau':S.k3?'Pumpe läuft (Dreieck)':'Pumpe läuft an (Stern)'):S.plc.M?(S.plc.Q[0]?'Automatik an, Pumpe steht':'Automatik an, Pumpe wartet'):'Automatik aus'}
 };
}
