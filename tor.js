// ---------- Anlage 2: Hubtor mit Wendeschützen, Motorbremse und Endschaltern ----------
{
 const D={
  X0:{n:'Einspeisung',d:DEV.X0.d,r:1,w:110,b:['L1','L2','L3','N','PE'],fix:0},
  Q0:{n:'Hauptschalter',d:DEV.Q0.d,r:1,w:96,t:['1','3','5'],b:['2','4','6'],fix:1},
  Q1:{n:'Motorschutzschalter',d:DEV.Q1.d,r:1,w:124,t:['1','3','5','13'],b:['2','4','6','14'],fix:1},
  K1:{n:'Schütz Auf',d:'Spule A1/A2: 24 V DC, 96 Ω. Der Öffner 21/22 verriegelt das Schütz Zu, damit nie beide zugleich anziehen. 13/14 lüftet die Bremse.',r:1,w:160,t:['A1','1','3','5','13','21'],b:['A2','2','4','6','14','22'],fix:1},
  K2:{ty:'K1',n:'Schütz Zu',d:'Vertauscht L1 und L3, darum dreht der Motor andersherum. Spule 24 V DC, 96 Ω. Der Öffner 21/22 verriegelt das Schütz Auf.',r:1,w:160,t:['A1','1','3','5','13','21'],b:['A2','2','4','6','14','22'],fix:1},
  F1:{n:'Leitungsschutzschalter',d:DEV.F1.d,r:1,w:44,t:['1'],b:['2'],fix:1},
  T1:{n:'Netzteil 24 V DC',d:DEV.T1.d,r:1,w:116,t:['L','N'],b:['+','-'],fix:1},
  F2:{n:'Feinsicherung 24 V',d:DEV.F2.d,x:70,r:2,w:52,t:['1'],b:['2'],fix:1},
  X1:{n:'Verteilerklemmen 24 V / 0 V',d:DEV.X1.d,x:146,r:2,w:104,t:['24V'],b:['0V'],fix:0},
  A1:{n:'SPS',d:DEV.A1.d,x:276,r:2,w:658,t:['L+','M','I0.0','I0.1','I0.2','I0.3','I0.4','I0.5','I0.6','I0.7'],b:['2L+','Q0.0','Q0.1','Q0.2','Q0.3'],fix:1},
  S2:{n:'Not-Halt',d:DEV.S2.d,r:3,w:74,t:['11','12'],fix:1},
  S0:{n:'Taster Stopp',d:'Öffner 11/12. In Ruhe geschlossen, damit ein Drahtbruch das Tor stoppt.',r:3,w:74,t:['11','12'],fix:1},
  S1:{s:'Auf',n:'Taster Auf',d:'Schließer 13/14. In Ruhe offen.',r:3,w:74,t:['13','14'],fix:1},
  S3:{ty:'S1',s:'Zu',n:'Taster Zu',d:'Schließer 13/14. In Ruhe offen.',r:3,w:74,t:['13','14'],fix:1},
  P1:{s:'Fahrt',n:'Meldeleuchte grün',d:'Leuchtet, solange das Tor fahren soll. 24 V, 500 Ω.',r:3,w:74,t:['1','2'],fix:1},
  P2:{n:'Meldeleuchte rot',d:'Leuchtet bei Störung. 24 V, 500 Ω.',r:3,w:74,t:['1','2'],fix:1},
  B1:{ty:'ES',s:'Tor oben',n:'Endschalter oben',d:'Öffner 11/12. Öffnet, wenn das Tor ganz oben ist. Sonst liegen 24 V am Eingang I0.3.',r:3,w:74,t:['11','12'],fix:1},
  B2:{ty:'ES',s:'Tor unten',n:'Endschalter unten',d:'Öffner 11/12. Öffnet, wenn das Tor ganz unten ist. Sonst liegen 24 V am Eingang I0.4.',r:3,w:74,t:['11','12'],fix:1},
  B3:{ty:'B1',n:'Lichtschranke Durchfahrt',d:'PNP, 24 V DC. Freier Lichtstrahl: Q führt 24 V. Ist der Strahl unterbrochen, fährt das Tor nicht zu.',r:3,w:88,t:['+','-','Q'],fix:1},
  Y1:{ty:'Y',n:'Motorbremse',d:'Hält das Tor, wenn sie stromlos ist. Zum Lüften braucht sie 24 V DC, mindestens etwa 17 V. Spule 24 Ω, also 1 A.',r:3,w:74,t:['1','2'],fix:1},
  M1:{s:'Tormotor',n:'Tormotor',d:'Asynchronmotor 1,5 kW, 400 V Stern, 3,4 A. Je Wicklung 5 Ω, also 10 Ω zwischen zwei Klemmen. Die Drehrichtung hängt von der Reihenfolge der Leiter ab.',r:3,w:150,t:['U','V','W','PE'],fix:1}
 };
 let x=58;for(const k of ['X0','Q0','Q1','K1','K2','F1','T1']){D[k].x=x;x+=D[k].w+12}
 x=8;for(const k of ['S2','S0','S1','S3','P1','P2','B1','B2','B3','Y1','M1']){D[k].x=x;x+=D[k].w+8}
 const W=[
  ['X0:L1','Q0:1','p'],['X0:L2','Q0:3','p'],['X0:L3','Q0:5','p'],['Q0:2','Q1:1','p'],['Q0:4','Q1:3','p'],['Q0:6','Q1:5','p'],
  ['Q1:2','K1:1','p'],['Q1:4','K1:3','p'],['Q1:6','K1:5','p'],['K1:1','K2:1','p'],['K1:3','K2:3','p'],['K1:5','K2:5','p'],
  ['K1:2','M1:U','p'],['K1:4','M1:V','p'],['K1:6','M1:W','p'],['K2:2','K1:6','p'],['K2:4','K1:4','p'],['K2:6','K1:2','p'],['X0:PE','M1:PE','e'],
  ['Q0:2','F1:1','p'],['F1:2','T1:L','p'],['X0:N','T1:N','n'],['T1:-','X0:PE','e'],['T1:+','F2:1','d'],['F2:2','X1:24V','d'],['T1:-','X1:0V','m'],
  ['X1:24V','A1:L+','d'],['X1:0V','A1:M','m'],['X1:24V','S0:11','d'],['S0:12','A1:I0.0','d'],['X1:24V','S1:13','d'],['S1:14','A1:I0.1','d'],
  ['X1:24V','S3:13','d'],['S3:14','A1:I0.2','d'],['X1:24V','B1:11','d'],['B1:12','A1:I0.3','d'],['X1:24V','B2:11','d'],['B2:12','A1:I0.4','d'],
  ['X1:24V','B3:+','d'],['X1:0V','B3:-','m'],['B3:Q','A1:I0.5','d'],['X1:24V','K1:13','d'],['X1:24V','K2:13','d'],['K2:14','K1:14','d'],
  ['K1:14','A1:I0.6','d'],['K1:14','Y1:1','d'],['Y1:2','X1:0V','m'],['X1:24V','Q1:13','d'],['Q1:14','A1:I0.7','d'],['X1:24V','S2:11','d'],['S2:12','A1:2L+','d'],
  ['A1:Q0.0','K2:21','d'],['K2:22','K1:A1','d'],['K1:A2','X1:0V','m'],['A1:Q0.1','K1:21','d'],['K1:22','K2:A1','d'],['K2:A2','X1:0V','m'],
  ['A1:Q0.2','P1:1','d'],['P1:2','X1:0V','m'],['A1:Q0.3','P2:1','d'],['P2:2','X1:0V','m']];
 const Y=v=>[90+v*50];
 const PW={'X0:N':[520,40],'X0:PE':[580,40],'M1:PE':[240,515],'F1:1':[460,205],'F1:2':[460,255],'T1:L':[460,320],'T1:N':[520,320],'T1:+':[460,390],'T1:-':[520,390],'F2:1':[460,440],'F2:2':[460,490],'X1:24V':[460,550],'X1:0V':[520,550]};
 ['1','3','5'].forEach((t,i)=>{const X=Y(i)[0],u=String(+t+1);Object.assign(PW,{['X0:L'+(i+1)]:[X,40],['Q0:'+t]:[X,85],['Q0:'+u]:[X,135],['Q1:'+t]:[X,205],['Q1:'+u]:[X,255],['K1:'+t]:[X,325],['K1:'+u]:[X,375],['K2:'+t]:[X+160,325],['K2:'+u]:[X+160,375],['M1:'+'UVW'[i]]:[X,480]})});
 const CT={'X1:24V':[40,40],'X1:0V':[40,600],'B3:+':[520,110],'B3:Q':[520,175],'B3:-':[570,142],'A1:2L+':[905,275],'A1:L+':[980,275],'A1:M':[980,345],'K1:A1':[185,475],'K1:A2':[185,530],'K2:A1':[340,475],'K2:A2':[340,530],'K2:21':[185,385],'K2:22':[185,430],'K1:21':[340,385],'K1:22':[340,430],'P1:1':[500,430],'P1:2':[500,490],'P2:1':[640,430],'P2:2':[640,490],'Y1:1':[880,430],'Y1:2':[880,490]};
 [['S0',100,11],['S1',185,13],['S3',270,13],['B1',355,11],['B2',440,11],['K1',650,13],['K2',730,13],['Q1',820,13],['S2',905,11]].forEach(([k,X,t])=>{CT[k+':'+t]=[X,110];CT[k+':'+(t+1)]=[X,165]});
 [100,185,270,355,440,520,650,820].forEach((X,i)=>CT['A1:I0.'+i]=[X,275]);[185,340,500,640].forEach((X,i)=>CT['A1:Q0.'+i]=[X,345]);

 PLANTS.tor={
  name:'Hubtor',DEV:D,WIRES:mkWires(W),nI:8,nQ:4,K:['K1','K2'],PW,CT,
  retry:'das Tor einmal ganz auf und wieder ganz zu fahren',
  ops:{s1:'Auf',s3:'Zu'},
  branches(R,sw){
   for(const [k,on] of [['K1',S.k1],['K2',S.k2]]){
    for(const [a,b] of [['1','2'],['3','4'],['5','6']])sw(k,a,b,on&&!F(k,'main'+a));
    sw(k,'13','14',on&&!F(k,'aux'));sw(k,'21','22',!on&&!F(k,'nc'));if(!F(k,'coil'))R(k+':A1',k+':A2',96)}
   sw('S3','13','14',S.s3&&!F('S3'));
   sw('B1','11','12',(S.pos<100||F('B1','stuck'))&&!F('B1','open'));sw('B2','11','12',(S.pos>0||F('B2','stuck'))&&!F('B2','open'));
   R('B3:+','B3:-',1200);if(S.b1on)R('B3:+','B3:Q',.5);
   if(!F('Y1','open'))R('Y1:1','Y1:2',F('Y1','short')?.5:24)},
  sensor(){S.b1on=!F('B3')&&!S.beam&&Vdc&&uDC('B3:+','B3:-')>10?1:0},
  plc(P,dt){const I=P.I;
   P.M=(I[1]||P.M)&&I[0]&&I[3]&&I[7]&&!P.M2?1:0;P.M2=(I[2]||P.M2)&&I[0]&&I[4]&&I[5]&&I[7]&&!P.M?1:0;
   P.tf=(P.M||P.M2)&&!I[6]?P.tf+dt:0;P.Q=[P.M,P.M2,P.M||P.M2,!I[7]||P.tf>1?1:0]},
  mech(dt,act){
   S.br=!F('Y1','open')&&Math.abs(uDC('Y1:1','Y1:2'))>17?1:0;
   const v=n=>[Vac[NI[n]][0]-Vac[NI['M1:*']][0],Vac[NI[n]][1]-Vac[NI['M1:*']][1]],[a,b]=v('M1:U'),[c,d]=v('M1:V');
   const dir=act===3?Math.sign(b*c-a*d):0;S.dir=dir;
   S.block=act===3&&(!S.br||dir>0&&S.pos>=108||dir<0&&S.pos<=-8)?1:0;S.run=act===3&&!S.block?1:0;
   if(S.run){S.pos=Math.max(-8,Math.min(108,S.pos+dir*dt*18));S.go=S.p2>5?0:S.p1>20?dir:S.go}
   else if(act<2&&S.go){if(S.go>0&&S.pos>=100&&S.pos<107.9)S.up=1;if(S.go<0&&S.pos<=0&&S.pos>-7.9)S.dn=1;S.go=0;if(S.up&&S.dn)S.okRun=3}
   // Stapler fährt durch, sobald das Tor offen steht
   if(S.fork>0&&(S.pos>=97||S.fork>.3)){S.fork+=dt/3.2;if(S.fork>=1){S.fork=0;S.served=1;S.count++}}
   else if(!S.fork&&!S.served&&S.pos>=99&&!act){S.wait+=dt;if(S.wait>1.5){S.wait=0;S.fork=.01}}
   if(S.pos<=1)S.served=0;S.beam=S.fork>.38&&S.fork<.66?1:0},
  // ---- Zeichnung ----
  io:['Stopp','Auf','Zu','nicht oben','nicht unten','Lichtstrahl frei','Rückmeldung Schütz','Motorschutz'],qo:['Schütz Auf','Schütz Zu','Grün','Rot'],
  rungs:[
   ['Auf merken',['( I0.1 Auf','oder M0.0 )','I0.0 Stopp nicht gedrückt','I0.3 nicht oben','I0.7 Motorschutz ein','M0.1 aus'],'M0.0 → Q0.0',P=>[P.I[1],P.M,P.I[0],P.I[3],P.I[7],!P.M2,P.M]],
   ['Zu merken',['( I0.2 Zu','oder M0.1 )','I0.0 Stopp nicht gedrückt','I0.4 nicht unten','I0.5 Lichtstrahl frei','I0.7 Motorschutz ein','M0.0 aus'],'M0.1 → Q0.1',P=>[P.I[2],P.M2,P.I[0],P.I[4],P.I[5],P.I[7],!P.M,P.M2]],
   ['Grüne Lampe',['M0.0 Auf','oder M0.1 Zu'],'Q0.2',P=>[P.M,P.M2,P.Q[2]]],
   ['Rote Lampe',['I0.7 Motorschutz aus','oder: Q0.0 oder Q0.1 an, aber I0.6 (Rückmeldung) fehlt länger als 1 s'],'Q0.3',P=>[P.on&&!P.I[7],P.tf>1,P.Q[3]]]],
  size:c=>c?[1100,640]:[640,620],
  path:{'Q0:2|F1:1':'M90 135V170H460V205','T1:-|X0:PE':'M520 390V410H580V40','X0:PE|M1:PE':'M580 40V62H400V515H240','K1:1|K2:1':'M90 325V272H250V325','K1:3|K2:3':'M140 325V285H300V325','K1:5|K2:5':'M190 325V298H350V325','K2:2|K1:6':'M250 375V410H190V375','K2:4|K1:4':'M300 375V425H140V375','K2:6|K1:2':'M350 375V440H90V375'},
  cpath:{'X1:0V|B3:-':'M598 200V142H570','K2:14|K1:14':'M730 165V215H650V165','K1:14|Y1:1':'M650 165V235H1060V400H880V430'},
  sheet(c,T,D,three){const con=(k,X,y,t)=>D(k,[X-48,y,64,t],'',0);
   const col=(k,X)=>D(k,[X-60,475,90,55],`<rect x="${X-25}" y="485" width="50" height="35"/><path d="M${X} 475v10M${X} 520v10"/>`,0);
   if(!c)return three('Q0',85)+three('Q1',205)+three('K1',325)+D('K2',[222,325,143,50],[250,300,350].map(a=>no(a,325,375)).join('')+'<path d="M236 350H336" stroke-dasharray="4 4"/>',-20)+D('F1',[415,205,60,50],no(460,205,255),2)
    +D('T1',[440,320,105,70],'<rect x="440" y="320" width="105" height="70"/><path d="M440 390L545 320"/>',112)+D('F2',[415,440,60,50],'<rect x="453" y="448" width="14" height="34"/><path d="M460 440v50"/>',2)
    +D('M1',[80,480,165,95],'<circle cx="140" cy="528" r="38"/><path d="M90 480L112 502M140 480v10M190 480L168 502M178 528H240V515"/><text x="128" y="526" font-size="20" fill="#141a20" stroke="none">M</text><text x="126" y="547" font-size="15" fill="#141a20" stroke="none">3 ~</text>',-50)+T(20,30,'-X0')+T(395,555,'-X1')+T(90,600,'1,5 kW  400 V  3,4 A',13);
   return`<path d="M40 40H1060" stroke="${COL.d}" stroke-width="3"/><path d="M40 600H1060" stroke="${COL.m}" stroke-width="3"/>`+T(990,30,'24 V (-X1)')+T(990,625,'0 V (-X1)')
    +D('A1',[60,275,970,70],'<rect x="60" y="275" width="970" height="70" fill="#e3e9ed"/>',10,'-A1 SPS',0)
    +[['S0',100,1],['S1',185],['S3',270],['B1',355,1],['B2',440,1],['K1',650],['K2',730],['Q1',820],['S2',905,1]].map(([k,X,o])=>D(k,[X-48,110,64,55],(o?nc:no)(X,110,165),0)).join('')
    +D('B3',[492,110,78,65],'<rect x="492" y="110" width="78" height="65"/>',6)
    +D('K2',[137,385,64,45],nc(185,385,430),0)+D('K1',[292,385,64,45],nc(340,385,430),0)+col('K1',185)+col('K2',340)
    +[['P1',500],['P2',640]].map(([k,X])=>D(k,[X-60,430,90,60],`<circle cx="${X}" cy="460" r="17"/><path d="M${X} 430v13M${X} 477v13M${X-12} 448l24 24M${X+12} 448l-24 24"/>`,0)).join('')
    +D('Y1',[820,430,120,60],'<rect x="855" y="442" width="50" height="36"/><path d="M880 430v12M880 478v12M905 460h20M925 446v28"/>',0)+T(590,218,'0 V',13)},
  scene:`<path d="M-900 -40H1800V186H-900z" fill="#b9845f"/>${[...Array(9)].map((_,i)=>`<path d="M-900 ${10+i*20}H1800" stroke="#a5714d" stroke-width="2"/>`).join('')}<rect x="-900" y="186" width="2700" height="90" fill="#7d8890"/><path d="M-900 192H1800" stroke="#ffd21f" stroke-width="5"/>
<rect x="318" y="26" width="264" height="162" fill="#23303b"/><clipPath id="tcl"><rect x="334" y="48" width="232" height="138"/></clipPath><g clip-path="url(#tcl)"><rect x="334" y="48" width="232" height="138" fill="#dbe8ee"/><path d="M334 150H566V186H334z" fill="#a9b6bd"/><path d="M356 60h60v44h-60zM484 60h60v44h-60z" fill="#8fb4c8"/>
<g id="door"><rect x="334" y="48" width="232" height="138" fill="#0e4c8a"/>${[0,1,2,3,4].map(i=>`<path d="M334 ${50+i*27.6}h232" stroke="#4f86bb" stroke-width="3"/>`).join('')}<rect x="334" y="178" width="232" height="8" fill="#ffd21f"/><path d="M334 178h20l-8 8h-12zM374 178h20l-8 8h-20zM414 178h20l-8 8h-20zM454 178h20l-8 8h-20zM494 178h20l-8 8h-20zM534 178h20l-8 8h-20z" fill="#23303b"/></g></g>
<rect x="330" y="28" width="240" height="18" rx="9" fill="#9aa4aa"/><path id="drum" d="M335 37H565" stroke="#5d6a73" stroke-width="10" stroke-dasharray="6 10"/><rect x="582" y="20" width="58" height="36" rx="6" fill="#0e4c8a"/><path d="M596 20v36M608 20v36M620 20v36" stroke="#0a3560" stroke-width="4"/><text x="646" y="44" font-size="14" fill="#141a20">-M1</text>
<rect x="300" y="50" width="16" height="22" fill="#ffd21f"/><text x="272" y="66" font-size="14" fill="#141a20">-B1</text><rect x="300" y="160" width="16" height="22" fill="#ffd21f"/><text x="272" y="178" font-size="14" fill="#141a20">-B2</text>
<path id="beam" d="M320 146H580" stroke="#e01b1b" stroke-width="3"/><g id="sens"><rect x="580" y="134" width="24" height="24" rx="4" fill="#f26a1b"/><path d="M592 158v28" stroke="#5d6a73" stroke-width="5"/></g><text x="610" y="152" font-size="14" fill="#141a20">-B3</text>
<g id="fork" opacity="0"><path d="M0 176h38M0 176v-50" stroke="#23303b" stroke-width="5"/><rect x="-24" y="120" width="26" height="24" fill="#c98d4e"/><path d="M36 150h62v30H36z" fill="#f26a1b"/><path d="M44 150l6-42h34l6 42" fill="none" stroke="#23303b" stroke-width="5"/><circle cx="66" cy="124" r="8" fill="#e9c39f"/><path d="M58 132h16v18H58z" fill="#0e4c8a"/><circle cx="48" cy="184" r="10" fill="#15181b"/><circle cx="88" cy="184" r="10" fill="#15181b"/></g>
<g><rect x="790" y="44" width="84" height="142" rx="4" fill="#e3e6e4" stroke="#8b969d" stroke-width="2"/><circle id="l1" cx="813" cy="70" r="11"/><circle id="l2" cx="851" cy="70" r="11"/><circle cx="808" cy="104" r="8" fill="#12703a"/><circle cx="832" cy="104" r="8" fill="#12703a"/><circle cx="856" cy="104" r="8" fill="#7a1717"/><rect x="812" y="126" width="40" height="40" fill="#ffd21f"/><circle cx="832" cy="146" r="14" fill="#c81414"/></g><text x="30" y="220" font-size="16" fill="#141a20" id="cnt"></text>`,
  paint(){$('door').setAttribute('transform',`translate(0 ${-S.pos*1.32})`);$('drum').setAttribute('stroke-dashoffset',S.pos*3);
   $('sens').setAttribute('transform',F('B3','align')?'rotate(-24 592 186)':'');$('beam').setAttribute('transform',F('B3','align')?'rotate(-9 580 146)':'');$('beam').setAttribute('opacity',S.b1on||F('B3','align')?1:.15);
   const f=$('fork');f.setAttribute('opacity',S.fork?1:0);f.setAttribute('transform',`translate(${900-S.fork*1000} 0)`);$('cnt').textContent='Durchfahrten: '+S.count},
  stat(){return S.run?(S.dir>0?'Tor fährt auf':'Tor fährt zu'):S.block?'Motor brummt schwer, Tor klemmt':S.fork?'Stapler fährt durch':S.pos>=99?'Tor ist offen':S.pos<=1?'Tor ist zu':'Tor steht auf halber Höhe'}
 };
}
