// Rue Colbert, du boulevard de la Lorraine au boulevard Vauban : chaque façade relevée sur photos (couleur, matière, baies, balcons, commerces, toit)
import * as T from'three';
import{D,A,sol,relief,type,surArete,ajouteSeg}from'./ville.js';import{graine,Mail,M4,toile}from'./outils.js';import{Bati,Mur,Textes}from'./facades.js';import{faces,porteM,vitrine,store,Z}from'./lieux4.js';import{zToit}from'./toit.js';import{Sols}from'./vauban.js';
const PI=Math.PI,hyp=Math.hypot,AX=-1640,AY=-236,UX=.55383,UY=-.83263,NX=.83263,NY=.55383;
const S_=(x,y)=>(x-AX)*UX+(y-AY)*UY,T_=(x,y)=>(x-AX)*NX+(y-AY)*NY,XY=(s,t)=>[AX+UX*s+NX*t,AY+UY*s+NY*t];
// m matière (B brique, S enduit ou pierre), c mur, e encadrements, n baies, fl étages, f forme des baies, h hauteur, lu lucarnes, ms brisis, bal [étage, baie 0..n-1 ou -1 partout], g rez-de-chaussée
const v=(nom,co,fo,o={})=>({t:'v',nom,co,fo,...o}),M=(o={})=>({t:'m',...o});
const E=[ // côté impair (est)
[165,{m:'B',c:'#a4573f',e:0,n:4,fl:1,f:3,h:8.2,to:1,ms:1,av:[1,2],g:v('ONELA','#5a2a7a','#ece8f2',{soc:'#4c2370',br:1}),coin:1}],
[172,{m:'B',c:'#9d5442',e:'#e9dfc6',n:3,fl:2,f:3,cle:1,cor:1,g:v('BOULANGERIE · SANDWICHERIE','#ffffff','#17181a',{k:'boulangerie',st:'#17181a'})}],
[178,{m:'S',c:'#eceae4',e:'#f6f5f1',n:2,fl:2,f:3,lu:1,g:M({soc:'#7c7f83',po:'#3c5a72'})}],
[184,{m:'S',c:'#eeece6',e:'#f6f5f1',n:2,fl:2,f:3,lu:2,bal:[1,1],g:M({soc:'#7c7f83',po:'#2f6078'})}],
[191,{m:'S',c:'#e8e4da',e:'#f4f1ea',n:3,fl:2,f:3,lu:2,g:M({soc:'#8a8c8e',po:'#3c4a55'})}],
[199,{m:'B',c:'#c0995f',e:'#8f8c86',n:3,fl:2,f:0,w:1.05,vert:1,pl:1,g:v('alpha','#ffffff','#55595e',{st:'#2b5fb8'}),coin:1}],
[217,{m:'S',c:'#a5a7ac',e:'#f1f1ef',n:4,fl:2,f:0,ra:1,cor:1,to:1,le:.3,g:v('Nems by Eli\'s','#f6e27a','#8f9298',{k:'resto',gr:'#8f9298'}),coin:1}],
[223.6,{m:'B',c:'#8d4b3e',e:0,n:3,fl:2,f:0,bal:[1,0],g:M({vol:'#1f3a30',po:'#1c3029',soc:'#7f8388'})}],
[230,{m:'B',c:'#b9714a',e:'#cfc5ae',n:2,fl:2,f:0,w:1.9,h:10.6,lu:2,bande:1,ra:1,g:v('Casier du Nord','#ffffff','#1f4a38')}],
[234.8,{m:'S',c:'#eef0f1',e:'#ffffff',n:1,fl:2,f:0,ra:1,g:M({po:'#1d2226',vb:1})}],
[238.6,{m:'B',c:'#c3bd9c',e:'#a69a7c',n:2,fl:2,f:0,pl:1,g:M({soc:'#9c917c',po:'#5a4a38',gr:'#a59c7c'})}],
[242.6,{m:'S',c:'#dcd6c6',e:'#ece7da',n:2,fl:2,f:3,cor:1,g:M({soc:'#8b8880',po:'#33414a'})}],
[248.2,{m:'S',c:'#d9d6ce',e:'#eceae3',n:4,fl:2,f:3,cor:1,lu:1,bal:[1,1],ped:3,g:M({soc:'#8b8880',po:'#22302f',c:1})}],
[255,{m:'B',c:'#b0735a',e:'#c9bfae',n:4,fl:2,f:0,w:1.1,pl:1,lu:2,g:v('Pharmacie Vauban','#ffffff','#3a3d42',{croix:1})}],
[263,{m:'B',c:'#b98a7c',e:'#f2efe6',n:5,fl:2,f:0,pil:1,cor:1,lu:2,bal:[1,3],le:.3,g:M({soc:'#77777a',po:'#2b3136',gr:'#eae6da'})}],
[270.7,{m:'B',c:'#86564a',e:'#a5796a',n:2,fl:2,f:1,cor:1,h:11,bande:1,g:v('','#ffffff','#33363a',{st2:'#7a2b28'})}],
[279.5,{m:'S',c:'#dedbd2',e:'#cfcabb',n:2,fl:1,f:3,h:7.4,ms:1,to:1,g:M({soc:'#8b8c90',po:'#4a5258',cad:'#b9a877'})}],
[284.5,{m:'S',c:'#e9ecec',e:'#dfe3e3',n:2,fl:2,f:0,bal:[1,1],g:M({soc:'#a5a8aa',po:'#4b555c'})}],
[289,{m:'S',c:'#e6e8e6',e:'#dcdfdd',n:2,fl:2,f:0,g:M({soc:'#a5a8aa',po:'#77695a',c:1})}],
[300,{m:'B',c:'#c7a873',e:'#9b8d78',n:3,fl:3,f:0,w:1.6,h:12.6,pl:1,plat:1,pn:1,g:v('PIZZERIA','#ffffff','#6b4a36',{k:'resto',st:'#eceae4'}),coin:1}],
[325.4,{m:'S',c:'#d6d6da',e:'#c6c7cc',n:3,fl:2,f:3,ra:1,cor:1,to:1,cad:'#8a9098',h:11.2,g:v('BAR LA CONFRÉRIE','#ffffff','#1b1c1f',{k:'estaminet',gr:'#6f747d'}),coin:1}],
[332,{m:'S',c:'#dcdcde',e:'#ececec',n:3,fl:2,f:3,ra:1,cor:1,to:1,cad:'#8a9098',g:M({soc:'#6f747d',po:'#4b5563'})}],
[338,{m:'S',c:'#dfdeda',e:'#eeede9',n:3,fl:2,f:3,ra:1,cor:1,g:M({soc:'#7c8087',po:'#4b5563'})}],
[344,{m:'S',c:'#eae9e6',e:'#f6f6f4',n:3,fl:2,f:3,ra:1,cor:1,h:11.3,g:M({soc:'#7f8894',po:'#76808e'})}],
[350,{m:'S',c:'#e9e9e7',e:'#f6f6f4',n:3,fl:2,f:3,ra:1,cor:1,h:11.3,le:.3,g:M({soc:'#7f8894',po:'#7b8594',vol:'#8492a4'})}],
[356,{m:'S',c:'#e9e9e7',e:'#f6f6f4',n:3,fl:2,f:3,ra:1,cor:1,h:11.3,le:.3,g:M({soc:'#7f8894',po:'#7b8594',vol:'#8492a4',c:1,pq:1})}],
[362.2,{m:'S',c:'#d9cda4',e:'#e6dcba',n:5,fl:2,f:3,cor:1,ped:1,w:.8,g:M({soc:'#8b887c',po:'#3a3f42'})}],
[373.7,{m:'S',c:'#e9e8e4',e:'#f4f3ef',n:5,fl:2,f:3,w:1,lu:2,h:10.4,g:v('PRESS','#d9b48a','#1d1e20')}],
[385.8,{m:'B',c:'#9a9794',e:'#8a8784',n:3,fl:2,f:3,ped:3,cor:1,lu:3,bal:[1,0],cad:'#33373b',g:M({soc:'#a2a09a',po:'#3f474b',vol:'#223832'})}],
[393.9,{m:'S',c:'#d8cc9e',e:'#a89c76',n:3,fl:2,f:0,lu:3,g:v('Chez Veli','#ffffff','#15171a',{k:'resto',br:'#9c5444'})}],
[402,{m:'S',c:'#c9c2b0',e:'#dcd6c6',n:3,fl:2,f:3,lu:1,bal:[1,1],cor:1,g:v('O\'Tacos','#ff7a2a','#141414',{k:'resto'})}],
[410,{m:'S',c:'#eeeeec',e:'#f6f6f4',n:3,fl:2,f:0,g:M({soc:'#8c8f92',po:'#33414a'})}],
[418,{m:'B',c:'#98604c',e:'#dcd3c0',n:3,fl:2,f:3,cor:1,lu:2,g:M({soc:'#77777a',po:'#2b3136'})}],
[429.5,{m:'B',c:'#8c5a4a',e:'#efece2',n:6,fl:2,f:3,ms:1,lu:5,le:.34,ra:1,g:v('','#ffffff','#3d3f45',{})}],
[439.1,{m:'B',c:'#b98a7e',e:0,n:3,fl:2,f:0,f1:1,g:M({soc:'#77777a',po:'#2b3136',gf:1})}],
[444.9,{m:'S',c:'#e2e3e4',e:'#f2f2f2',n:3,fl:2,f:3,bal:[1,-1],g:M({soc:'#77777a',po:'#2b3136'})}],
[463.7,{sp:'skurpel'}],
[483.2,{m:'S',c:'#ece8de',e:'#f5f2ea',n:3,fl:2,f:0,h:11.3,cor:1,g:M({soc:'#9c9a92',po:'#4b555c'})}],
[494.6,{m:'S',c:'#d3c4b8',e:'#c2b2a6',n:3,fl:2,f:0,lu:2,ra:1,g:v('','#ffffff','#6b5440',{})}],
[501.8,{m:'S',c:'#eceded',e:'#f6f6f6',n:4,fl:2,f:0,g:v('AUTO ÉCOLE','#1b1b1b','#e27a2c',{gr:'#eceded'})}],
[508.9,{m:'S',c:'#e6e0c8',e:'#f1ecd8',n:3,fl:2,f:3,cor:1,bal:[1,-1],ped:3,g:M({soc:'#8b887c',po:'#3a3f42'})}],
[516,{m:'B',c:'#b5603f',e:'#f3f1ea',n:4,fl:2,f:0,le:.3,g:M({soc:'#77777a',po:'#2b3136'})}],
[523.4,{m:'S',c:'#eceded',e:'#f6f6f6',n:3,fl:2,f:0,lu:1,ms:1,g:M({soc:'#8c8f92',po:'#33414a'})}],
[529.4,{m:'B',c:'#8d5e4c',e:'#b8a78c',n:3,fl:2,f:3,bal:[1,-1],lu:1,ms:1,g:v('Foodays','#f3e3c0','#4a3220',{k:'resto'})}],
[539.9,{m:'B',c:'#8f6252',e:'#d2c6a6',n:6,fl:2,f:0,cle:1,cor:1,ms:1,lu:3,le:.34,g:v('SQUARE HABITAT','#ffffff','#1d8a96',{br:'#a24e36',gr2:'#5d626b'}),coin:1}]];
const O=[ // côté pair (ouest)
[3,{sp:'midas',plat:1}],
[15.3,{m:'S',c:'#e9e9ec',e:'#f6f6f6',n:3,fl:1,f:0,ms:1,to:1,lu:2,h:6.6,g:v('La Capitainerie','#f1e3c8','#5a3a48',{k:'estaminet'})}],
[20.7,{m:'S',c:'#dcdde0',e:'#ededee',n:2,fl:1,f:0,ms:1,to:1,lu:1,h:6.6,g:M({soc:'#8c8f92',po:'#3f474b'})}],
[25.4,{m:'B',c:'#a06a52',e:'#e2d8c4',n:2,fl:1,f:3,ms:1,to:1,lu:1,h:6.6,g:M({soc:'#8c8f92',po:'#3f474b'})}],
[30.5,{m:'S',c:'#eae6d8',e:'#f6f3e9',n:2,fl:3,f:0,f1:3,w:1.7,h:12,bal:[2,-1],ra:1,refend:1,g:M({soc:'#9c9a92',po:'#33414a',gw:1.7})}],
[35.6,{m:'S',c:'#eae6d8',e:'#f6f3e9',n:2,fl:2,f:3,w:1.7,h:9.6,refend:1,ra:1,g:M({soc:'#9c9a92',po:'#33414a',gw:1.7})}],
[40.3,{m:'S',c:'#c9cbd2',e:'#dcdde2',n:2,fl:1,f:0,ms:1,to:1,lu:1,lw:2.2,h:6.9,cad:'#2b3050',g:M({soc:'#b4b6bc',po:'#5d6b78',cad:'#3a5276',gris:1})}],
[45.4,{m:'B',c:'#a07a5a',e:0,lin:'#6fae94',n:2,fl:1,f:0,ms:1,to:1,lu:1,h:6.9,ra:1,g:M({soc:'#7d7f84',po:'#d8dad8',vb:1,dr:1})}],
[50.4,{m:'S',c:'#d8cfc2',e:0,n:3,fl:1,f:0,w:.72,ms:1,to:1,lu:2,h:6.9,cad:'#3a3f44',g:{t:'arc',nom:'ASSUREURS CONSULTANTS',co:'#2b3050',fo:'#e6e8ee'}}],
[56,{m:'S',c:'#ecedf1',e:0,n:2,fl:1,f:0,w:.72,ms:1,to:1,lu:1,h:6.9,cad:'#4a4f54',g:v('BOUDABAR\'BU','#3a2a1c','#c9b27c',{k:'resto',gr:'#e6e7ea'}),coin:1}],
[163.4,{m:'B',c:'#a8352c',e:0,n:3,fl:2,f:3,h:10.8,to:2,lu:1,ms:1,cad:'#f4f4f2',fresque:1,g:v('Délice · Kebab · Grill','#f2d9b0','#141517',{k:'resto',st:'#1a1b1d',tab:1}),coin:1}],
[169.4,{m:'B',c:'#ebe3c8',e:'#e3d5a6',n:2,fl:2,f:3,ped:3,cor:1,lu:1,g:v('Délice','#3fae8a','#1a1b1d',{})}],
[174.3,{m:'B',c:'#b66a62',e:'#efe6ce',n:2,fl:2,f:3,ped:3,cor:1,lu:1,g:M({soc:'#8b8880',po:'#2b2f33'})}],
[179.7,{m:'B',c:'#9a7462',e:'#d8c7a2',n:3,fl:2,f:3,ped:3,cor:2,lu:1,bal:[1,2],g:v('KUSTOM LAB','#ffffff','#26282b',{pb:'#2f6a7c'})}],
[188.3,{m:'B',c:'#b09a80',e:'#d6c7a6',n:5,fl:2,f:3,ped:3,cor:2,lu:3,g:v('LE VAUBAN','#1f2a3a','#a3a6a8',{k:'estaminet',st:'#b5303c',tabac:1})}],
[196.1,{m:'S',c:'#dcd5c8',e:'#e9e3d8',n:3,fl:2,f:3,cor:1,bal:[2,2],g:M({soc:'#8b8880',po:'#3f4f66',c:1,ca:1})}],
[204,{m:'B',c:'#d3d1ca',e:0,n:6,fl:2,f:3,ra:1,pl:1,g:M({soc:'#8b8880',po:'#8b9097',plant:1})}],
[212.2,{m:'S',c:'#d9d5d0',e:'#e7e4e0',n:3,fl:2,f:3,ped:3,ra:1,g:v('','#ffffff','#e6e9f2',{blanc:1})}],
[218.1,{m:'S',c:'#dfd8c6',e:'#ede7d8',n:2,fl:2,f:3,ped:2,cor:2,lu:2,lr:1,pil:1,bal:[1,1],riche:1,h:12.2,g:M({soc:'#8b8880',po:'#7a5236'})}],
[223.9,{m:'S',c:'#dfd8c6',e:'#ede7d8',n:2,fl:2,f:3,ped:2,cor:2,lu:1,lr:1,pil:1,riche:1,g:M({soc:'#8b8880',po:'#7a5236'})}],
[229.9,{m:'S',c:'#e2d4a8',e:'#efe4c4',n:3,fl:2,f:3,cor:1,ped:3,lu:2,bal2:[[1,1],[2,1]],g:M({soc:'#8b887c',po:'#3a3f42'})}],
[237,{m:'S',c:'#e4e0d4',e:'#f0ede4',n:3,fl:2,f:3,ped:2,cor:1,bal:[1,0],g:M({soc:'#8b8880',po:'#8a98ae',gris:'#b9c2d2'})}],
[244.6,{m:'S',c:'#dcb48a',e:'#ead0ac',n:4,fl:2,f:3,cor:2,ped:3,ra:1,g:M({soc:'#8b887c',po:'#5b82a8',vf:'#c4cfd8',gr:'#e0c6ae'})}],
[251.1,{m:'B',c:'#6b605c',e:'#5f5552',n:3,fl:2,f:3,pil:1,ms:1,lu:2,cad:'#50565b',g:v('PUB','#d9b65a','#4a4d52',{})}],
[256.4,{m:'B',c:'#6b605c',e:'#5f5552',n:2,fl:2,f:3,pil:1,ms:1,lu:1,cad:'#50565b',g:M({soc:'#55585c',po:'#3d6a94',gris:1})}],
[261.5,{m:'S',c:'#cda755',e:'#dcbf7e',n:2,fl:2,f:3,cor:2,ped:3,bal:[1,-1],g:v('Ab Recherche Immeubles','#ffffff','#2c2e31')}],
[266.5,{m:'S',c:'#cda755',e:'#dcbf7e',n:2,fl:2,f:3,cor:2,ped:3,bal:[1,-1],g:M({soc:'#8b887c',po:'#2b3136'})}],
[272,{m:'B',c:'#b9706a',e:'#f3f1ec',n:3,fl:2,f:0,le:.32,ms:1,lu:2,lw:1.8,bande:1,g:M({soc:'#a9a7a2',po:'#262b2f'})}],
[278,{m:'B',c:'#8a6450',e:'#a98a70',n:3,fl:2,f:3,ped:3,ms:1,lu:1,bal:[1,-1],g:M({soc:'#77777a',po:'#2b3136'})}],
[284.6,{m:'S',c:'#eff0ee',e:'#fafaf8',n:4,fl:2,f:1,w:.95,bal2:[[1,-1],[2,-1,'#9fb6c6'],[3,-1,'#9fb6c6']],ter:1,g:M({soc:'#8d9094',po:'#2b2f33',gris:1})}],
[291.2,{m:'S',c:'#eff0ee',e:'#fafaf8',n:3,fl:2,f:1,w:.95,h:12.6,bal2:[[1,-1],[3,-1]],ter:1,g:M({soc:'#8d9094',po:'#2b2f33',gris:1})}],
[298,{m:'B',c:'#b5683f',e:'#c98a5a',n:4,fl:2,f:1,w:.95,h:12.6,bal2:[[1,-1],[2,-1],[3,-1]],ter:1,g:M({soc:'#7f8388',po:'#33363a'})}],
[306,{m:'B',c:'#b5683f',e:'#c98a5a',n:4,fl:2,f:1,w:.95,h:12.6,bal2:[[1,-1],[2,-1],[3,-1]],ter:1,g:M({soc:'#7f8388',po:'#33363a'}),coin:1}],
[327.8,{m:'S',c:'#c25a4e',e:'#dfc79c',n:3,fl:2,f:3,cor:2,ms:1,lu:2,lr:1,h:10.9,bande:1,bal:[2,0],g:v('B-ROUTH','#ffffff','#3c4049',{k:'resto',gr:'#4a4f59'}),coin:1}],
[334.2,{m:'S',c:'#b9b0a0',e:'#cfc7b8',n:3,fl:2,f:3,cor:2,bal:[1,-1],g:v('PHOTO-VIDÉO COLBERT','#e9d9b0','#5b2030',{})}],
[340.1,{m:'B',c:'#a58a78',e:'#d6cab4',n:3,fl:2,f:3,cor:1,lu:1,h:11.3,g:v('','#ffffff','#2f3338',{})}],
[346.5,{m:'S',c:'#cfc6b2',e:'#e0d8c6',n:3,fl:2,f:3,cor:1,lu:1,g:M({soc:'#77777a',po:'#2b3136'})}],
[352,{m:'B',c:'#b08a62',e:'#9a7a58',n:2,fl:3,f:0,g:M({soc:'#5d6066',po:'#3f474b',gr:'#6b6e73'})}],
[356.1,{m:'B',c:'#b08a62',e:'#9a7a58',n:2,fl:3,f:0,g:M({soc:'#5d6066',po:'#3f474b',gr:'#6b6e73'})}],
[361.1,{m:'B',c:'#ab7c5e',e:'#c6b498',n:3,fl:2,f:0,cor:1,lu:1,g:M({soc:'#5d6066',po:'#3f474b',gr:'#6b6e73'})}],
[367.7,{m:'B',c:'#a3715e',e:'#ddd2b8',n:3,fl:2,f:3,ped:3,cor:2,lu:1,g:v('TASTY','#f0e6cc','#1a1b1c',{k:'resto',tab:'#8fae3a'})}],
[375,{m:'B',c:'#8f8272',e:'#a8997f',n:3,fl:2,f:3,ped:3,cor:2,lu:1,h:11.3,cad:'#3a3f44',g:M({soc:'#77746c',po:'#2b3136',gris:1})}],
[381.8,{m:'S',c:'#e6e6e2',e:'#f4f4f1',n:3,fl:2,f:3,cor:1,g:M({soc:'#9a9a98',po:'#3f474b'})}],
[390.1,{m:'B',c:'#9d5b48',e:'#8b8378',n:5,fl:2,f:3,w:1.25,pl:1,ms:1,lu:3,bande:1,g:M({soc:'#9a958a',po:'#e6e4de',vb:1,br:1})}],
[398.5,{m:'S',c:'#e6e8ea',e:'#f4f5f6',n:3,fl:3,f:3,pil:2,fronton:1,cor:1,h:12.6,bal:[3,-1],g:M({soc:'#8b8d92',po:'#2b2f33'})}],
[403.8,{m:'S',c:'#ddd6c0',e:'#ece6d4',n:4,fl:2,f:3,ped:2,cor:2,lu:2,bal:[1,0],w:.8,g:M({soc:'#8b887c',po:'#22302f',vol:'#1f3330'})}],
[412,{m:'S',c:'#cfc5ac',e:'#e0d8c2',n:3,fl:2,f:3,cor:1,lu:1,g:M({soc:'#8b887c',po:'#3a3f42'})}],
[420.7,{m:'B',c:'#a98468',e:'#d8c8a8',n:3,fl:2,f:3,cor:1,lu:1,g:M({soc:'#8b887c',po:'#3a3f42'})}],
[426.5,{m:'B',c:'#8d7560',e:'#d6cdb0',n:3,fl:2,f:0,ra:1,bal:[1,1],g:M({soc:'#a3a7b4',po:'#9a7a44',cad:'#d8cfa4'})}],
[432.2,{m:'S',c:'#c3beb6',e:'#d9d5ce',n:2,fl:2,f:0,bal:[1,1],g:M({soc:'#8c8f92',po:'#33414a',gr:'#a9b0ba'})}],
[437,{m:'B',c:'#7d5646',e:0,n:3,fl:2,f:0,ra:1,pl:1,w:.8,g:M({soc:'#77777a',po:'#2b3136'})}],
[441.8,{m:'B',c:'#7d5646',e:0,n:3,fl:2,f:0,ra:1,pl:1,g:M({soc:'#77777a',po:'#7a4a3a',br:1})}],
[446.5,{m:'S',c:'#b9bcc2',e:'#cfd2d6',n:2,fl:2,f:0,g:v('','#ffffff','#8fa0aa',{})}],
[453,{m:'B',c:'#8d5548',e:'#ddd3bd',n:3,fl:2,f:0,raye:1,cor:1,h:11.6,g:M({soc:'#77777a',po:'#2b3136'})}],
[461.3,{m:'S',c:'#d9cf9f',e:'#e6ddba',n:5,fl:2,f:3,ped:3,cor:1,bal:[1,1],g:M({soc:'#8b887c',po:'#3a3f42'}),coin:1}],
[480.8,{m:'S',c:'#e3d29a',e:'#cfc8b4',n:4,fl:2,f:3,ms:1,lu:2,le:.28,cad:'#e6e8ea',h:11,g:v('allwaysport','#ffffff','#22252a',{sous:'#2f84c6'}),coin:1}],
[487.9,{m:'B',c:'#7b3f3a',e:0,n:2,fl:2,f:3,pl:1,bande:1,g:M({soc:'#8d9094',po:'#2b2f33',vb:1})}],
[493.8,{m:'S',c:'#dcdee2',e:'#eceef0',n:3,fl:2,f:3,pl:1,g:v('','#ffffff','#1d1f22',{})}],
[499.3,{m:'B',c:'#b4633f',e:'#d8cba6',n:3,fl:2,f:0,pl:1,g:M({soc:'#8f8c86',po:'#3a3f42',vb:1})}],
[504.4,{m:'S',c:'#e2dbc8',e:'#ece6d6',n:3,fl:2,f:3,ra:1,g:v('','#ffffff','#5a5f66',{rideau:1})}],
[509.5,{m:'B',c:'#86584c',e:'#a98676',n:3,fl:2,f:3,cad:'#4a4f54',ra:1,cor:1,lu:1,g:M({soc:'#77777a',po:'#26282b'})}],
[514.6,{m:'B',c:'#8d6050',e:'#cdbfa6',n:3,fl:2,f:3,cad:'#50565b',cor:1,g:M({soc:'#77777a',po:'#26282b',vol:'#5d646c'})}],
[519.6,{m:'B',c:'#936856',e:'#d6c9b0',n:3,fl:2,f:3,cor:1,pil:1,g:M({soc:'#77777a',po:'#26282b'})}],
[528.1,{m:'B',c:'#a07f68',e:'#dfd3b8',n:5,fl:2,f:3,ped:3,cor:2,pil:1,ra:1,g:M({soc:'#6b6e73',po:'#2b2f33',vol:'#2f3338',gf:1})}],
[544.6,{m:'B',c:'#a8443a',e:'#e9e6de',n:8,fl:2,f:0,cle:1,quoin:1,cor:1,lu:5,le:.36,ra:1,bandeB:1,g:M({soc:'#77797d',po:'#8d9096',c:1,angle:['PÂTISSERIE','Cœur d\'épis']}),coin:'BOULANGERIE'}]];
// ---------- avant la construction des bâtiments : choix des façades, hauteurs et toits
const LI=[],SPEC=[];
export const nu=f=>{const b=D.bats[f.ix],c=String(b[4]).padStart(b[5].length,'0').split('');for(const i of f.e)c[i]='0';b[4]=c.join('')};
export function refaire(b,f,H,q){const p=b[5],ix=-f.nx,iy=-f.ny,V=(x,y)=>(x-p[0][0])*ix+(y-p[0][1])*iy,vf=V(f.x,f.y),D_=Math.max(...p.map(a=>V(a[0],a[1])))-vf,m=Math.min(D_,q.coin?D_:10.5),pr=q.plat||q.ter?[vf,0,vf+m,0]:q.ms?[vf,0,vf+1,2.3,vf+m/2,3.2,vf+m-.8,2.3,vf+m,0]:[vf,0,vf+m/2,Math.min(3.1,m*.3),vf+m,0];if(D_>m+1.5)pr.push(vf+m+.1,4-H,vf+D_+2,4-H);b[1]=H;b[6]=[+ix.toFixed(4),+iy.toFixed(4),pr.map(z=>+z.toFixed(2)),1];b[8]=(b[8]||[1,0,0,3,1900,H]).slice();b[8][1]=q.to===1?1:q.ter||q.plat?3:2}
export function prep13(){const pris=new Set(),vus=new Set(),F=[];
 D.bats.forEach((b,i)=>{const p=b[5];let s0=1e9,s1=-1e9,tm=1e9;for(const a of p){const s=S_(...a),t=T_(...a);s0=Math.min(s0,s);s1=Math.max(s1,s);tm=Math.min(tm,Math.abs(t))}if(s1<-9||s0>560||tm>9.6)return;for(const f of faces(i)){const s=S_(f.x,f.y),t=T_(f.x,f.y);if(f.L<1.6||Math.abs(t)>9.8||s<-8||s>559)continue;if((f.nx*NX+f.ny*NY)*(t>0?-1:1)<.85)continue;F.push({...f,s,t})}});
 for(const f of F){const L=f.t>0?E:O;let b=null,m=1e9;for(const q of L){const d=Math.abs(q[0]-f.s);if(d<m){m=d;b=q}}if(m>9)continue;const q=b[1],B=D.bats[f.ix],est=q.h||3.5+(q.fl||2)*3.5+.6;let H=B[1]+zToit(B,f.x,f.y);if(q.sp==='midas')H=7.6;else if(q.sp)H=Math.max(H,12);const faux=q.h?Math.abs(H-q.h)>.7:Math.abs(H-est)>1.9;if(q.h)H=q.h;else if(faux&&!q.sp)H=est;f.H=H;f.q=q;f.p=1;if(!vus.has(f.ix)&&(faux||q.ms||q.ter||q.sp==='midas'))refaire(B,f,H,q);vus.add(f.ix);LI.push(f);pris.add(f.ix);
  // retours d'angle sur les rues voisines
  if(q.coin||q.sp==='midas')for(const g of faces(f.ix)){const s=S_(g.x,g.y),t=T_(g.x,g.y);if(g.L<3||(g.nx*NX+g.ny*NY)*(f.t>0?-1:1)>.85)continue;let ok=0;for(const d of[1.5,3,5,7])if([1,2].includes(type(g.x+g.nx*d,g.y+g.ny*d)))ok++;if(ok<2||type(g.x+g.nx*1.2,g.y+g.ny*1.2)===5)continue;LI.push({...g,s,t,H:Math.min(H,B[1]+zToit(B,g.x,g.y)>4?H:H),q,cote:1})}}
 // grands immeubles du Centre Vauban, résidence de la place Catinat, maison Midas
 for(const[i0,k]of[[[-1574.4,-194.9],'vauban'],[[-1572,-270],'vauban'],[[-1521,-306],'vauban2'],[[-1532,-319],'vauban2'],[[-1542,-332],'vauban2'],[[-1499,-349],'residence']]){let b=-1,m=9;D.bats.forEach((q,i)=>{let x=0,y=0;for(const a of q[5]){x+=a[0]/q[5].length;y+=a[1]/q[5].length}const d=hyp(x-i0[0],y-i0[1]);if(d<m){m=d;b=i}});if(b<0||pris.has(b))continue;const H=D.bats[b][1];for(const g of faces(b))if(g.L>2.4&&type(g.x+g.nx*1.5,g.y+g.ny*1.5)!==5)LI.push({...g,H:H+Math.max(0,zToit(D.bats[b],g.x,g.y)),q:{sp:k},s:S_(g.x,g.y),t:T_(g.x,g.y)})}
 const mis=new Set(LI.map(f=>f.ix));Z.colbert=Z.colbert.filter(f=>!mis.has(f.ix)&&S_(f.x,f.y)>560);for(const f of LI)nu(f);}
// ---------- dessin
const NOIR='#1c1f22';
export function baie(m,u,y,w,h,q,o={}){const f=o.f??q.f??0,cad=o.cad||q.cad||'#eef0ee',zo=.13;m.fen(u,y,w,h,{f,enc:q.e||0,le:q.le||.22,cad,o:zo,mx:1,my:1,ap:q.e||'#b9b4a8'});const H=f===1?h-w/2:f===3?h-w*.18:h,ti=y+H*.74;m.b('M',u,ti,zo+.13,w-.06,.07,.04,cad);if(w>.65)m.b('M',u,y+H*.37,zo+.13,.07,H*.74,.04,cad);if(w>1.5)for(const s of[-1,1])m.b('M',u+s*w*.27,y+H*.37,zo+.13,.05,H*.74,.04,cad);
 if(q.lin)m.b('B',u,y+h+.14,.16,w+.3,.26,.08,q.lin);else if(!q.e&&q.m==='B')m.f('B',m.arc(w+.5,.34,6).map(([a,b])=>[a,Math.max(0,b-.02)*.8]),u,y+h-(f===1?.1:f===3?.04:0),.1,.06,q.c);
 if(q.cle)m.f('S',[[-.13,0],[.13,0],[.19,.42],[-.19,.42]],u,y+h-.06,.18,.12,q.e);
 if(q.ped===1)m.f('S',[[-w*.72,0],[w*.72,0],[0,.42]],u,y+h+.16,.14,.14,q.e);if(q.ped===2){m.b('S',u,y+h+.28,.24,w+.55,.14,.26,q.e);m.s('S',u,y+h+.1,.24,.15,q.e,.2,.12,6)}if(q.ped===3){m.f('S',m.seg(w+.5,.3,.3),u,y+h+.02,.16,.12,q.e);m.s('S',u,y+h+.22,.28,.11,q.e,.15,.1,6)}
 if(q.ra&&!o.sr)for(const k of[.22,.42])m.b('M',u,y+k,zo+.2,w+.06,.035,.035,NOIR)}
export function balcon(m,u,y,w,c=NOIR,e='#d8d2c4'){m.b('S',u,y-.06,.5,w,.16,.86,e);for(const s of[-1,1])m.b('S',u+s*(w/2-.2),y-.28,.34,.18,.34,.5,e);m.garde(u,y+.02,w-.08,.12,.95,c,.74)}
function rdc(m,H,h0,q,r,P){const L=m.L,g=q.g,pw=L/q.n;
 if(g.br)m.b('B',0,h0/2,.09,L-.02,h0,.14,g.br===1?'#9c4f3a':g.br);else if(g.gr)m.b('S',0,h0/2,.09,L-.02,h0,.14,g.gr);
 if(g.t==='v'){const fo=g.fo,po=L>3.4,pb=g.pb?1.25:0,w=L-.45-pb,u0=-pb/2,d=w/2-.55,hv=h0-.85;if(pb)porteM(m,L/2-.75,1,2.7,g.pb);
  if(g.br||g.gr){const k=Math.max(1,Math.round((w-1.3)/2.3)),lw=(w-1.35)/k;for(let i=0;i<k;i++){const u=u0-w/2+lw*(i+.5);m.b('M',u,1.78,.15,lw-.35,hv-.72,.08,g.soc||'#2b2e33');m.b(r()<.5?'E':'G',u,1.84,.21,lw-.55,hv-.95,.02,'#fff');m.b('M',u,1.84,.23,.06,hv-.9,.04,'#2b2e33')}m.b('S',0,.34,.18,L,.68,.08,g.gr2||g.soc||'#5d626b')}else{const ci=g.blanc?'#8d9094':fo;vitrine(m,u0-.55,w-1.15,hv,ci,.12)}
  if(po){m.b('M',u0+d,hv/2,.16,1,hv,.1,g.br||g.gr?'#2b2e33':fo);m.b('E',u0+d,1.35,.22,.72,2,.02,'#fff');m.b('O',u0+d-.3,1.05,.26,.03,.35,.04,'#fff');P.d=u0+d}
  if(g.rideau)for(let i=0;i<18;i++)m.b('M',u0-.55,.2+i*(hv-.2)/18,.26,w-1.2,(hv-.2)/18-.02,.03,i%2?'#4f545b':'#5d636b');
  if(g.nom){const hb=.62,court=g.nom.length<9;if(g.br||g.gr){m.enseigne(g.nom,court?u0-w*.1:u0,h0-.42,court?Math.min(w,3.4):w*.8,hb,g.co,fo,.2)}else{m.b('M',u0,h0-.42,.18,w,.74,.14,fo);m.texte(g.nom,u0,h0-.42,.27,Math.min(w-.2,g.nom.length*.36+.6),.56,g.co,null)}}else m.b('M',u0,h0-.42,.18,w,g.blanc?1.15:.7,.14,fo);
  if(g.sous)m.b('M',u0,h0-.84,.2,w,.12,.2,g.sous);if(g.st){const n=g.st;m.b('M',u0-.4,h0-.95,.75,w-.9,.04,1.35,n,-.36);m.b('M',u0-.4,h0-1.3,1.36,w-.9,.24,.03,n)}
  if(g.croix){for(const[a,b]of[[1.1,.36],[.36,1.1]])m.b('M',-L/2+.25,h0+.5,.75,.1,b,a,'#1c8a4a');m.b('M',-L/2+.25,h0+.5,.3,.06,.06,.5,NOIR)}if(g.tabac){m.b('M',-L/2+.5,h0+.7,.55,.14,1.2,.5,'#b5202a');m.b('M',-L/2+.5,h0-.2,.55,.16,.4,.6,'#23408f')}
  if(g.tab){const C=g.tab===1?['#e06a2c','#79b83a']:[g.tab,g.tab];for(let i=0;i<Math.min(3,L/2|0);i++){const u=-L/2+.9+i*1.7;m.b('M',u,.74,1.25,.62,.04,.62,C[0]);m.c('M',u,.37,1.25,.03,.03,.74,'#55595d',6);for(const s of[-1,1]){m.b('M',u+s*.55,.45,1.25,.38,.04,.4,C[1]);m.b('M',u+s*.74,.68,1.25,.04,.46,.38,C[1]);for(const a of[-.15,.15])for(const b_ of[-.15,.15])m.b('M',u+s*.55+a,.22,1.25+b_,.03,.44,.03,'#55595d')}}}
  return}
 if(g.t==='arc'){m.b('B',0,h0/2-.2,.09,L-.02,h0-.4,.14,'#96604a');for(let i=0;i<3;i++){const u=(i-1)*L/3.1;m.f('B',m.arc(1.3,2.7),u,.02,.14,.06,'#7f4c3a');m.fen(u,i===0?0:.35,.9,i===0?2.35:2,{f:1,cad:'#2f5068',o:.15,mx:1,my:1,ap:0});m.b('M',u,1.2,.3,.05,2,.03,'#2f5068')}m.b('M',0,h0-.25,.2,L-.2,.95,.12,g.fo);m.texte(g.nom,0,h0-.16,.28,L-.6,.5,g.co,null);m.texte('Particuliers · Professionnels',0,h0-.52,.28,L-1.6,.2,g.co,null);return}
 m.b('S',0,.4,.17,L-.02,.8,.1,g.soc||'#85858a');
 const du=(g.dr?1:-1)*(L/2-pw/2),co=g.po||'#33414a',coch=g.c&&L>4.4,gw=g.gw||Math.min(1.15,pw*.6);
 if(coch){const w=Math.min(2.5,L*.38),u=-L/2+w/2+.45;if(g.ca)m.f('S',m.arc(w+.5,3.35),u,0,.12,.14,q.e||'#e0dccf');else if(q.e)m.f('S',m.seg(w+.5,3.2,.12),u,0,.12,.14,q.e);m.f('M',g.ca?m.arc(w,3.1):m.seg(w,2.98,.12),u,0,.24,.06,co);m.b('M',u,2.3,.33,w,.1,.06,co);m.b('M',u,1.15,.33,.05,2.3,.04,NOIR);for(const s of[-1,1])m.b('M',u+s*w*.25,1.15,.31,w*.4,1.9,.03,co);if(g.pq){m.b('M',u-.25,1.3,.36,.42,1.3,.03,'#f2f2f0');m.b('M',u-.25,.9,.38,.42,.5,.03,'#2f8f62')}P.cu=u+w/2;const k=Math.max(1,Math.round((L-w-.9)/(pw*1.05))),lw=(L-w-.9)/k;for(let i=0;i<k;i++)fenR(P.cu+.25+lw*(i+.5),Math.min(1.15,lw*.6))}
 else{porteM(m,du,Math.min(1,pw*.74),2.75,co);for(let i=0;i<q.n;i++){const u=(i-(q.n-1)/2)*pw;if(Math.abs(u-du)<pw*.5)continue;fenR(u,gw)}}
 function fenR(u,w){const h=Math.min(2,h0-1.45);baie(m,u,.98,w,h,q,{f:g.gf?1:q.f===1?3:q.f,cad:g.cad,sr:1});if(g.vb||g.gris)for(let k=0;k<(g.gris?7:12);k++)m.b('M',u,1.05+k*h/(g.gris?7:12),.29,w-.05,h/(g.gris?7:12)-.02,.03,g.gris===1?'#8b9097':typeof g.gris==='string'?g.gris:k%2?'#e9ebec':'#dfe2e4');if(g.vol)for(const s of[-1,1]){m.b('M',u+s*(w*.75+.06),.98+h/2,.24,w*.46,h,.06,g.vol);for(let k=0;k<9;k++)m.b('M',u+s*(w*.75+.06),1.1+k*h/9.4,.28,w*.36,.05,.03,g.vol)}if(g.vf)m.f('M',m.seg(w,h,.1),u,.98,.26,.04,g.vf);m.b('M',u,.36,.24,w*.5,.28,.03,'#2a2c2e')}
 if(g.plant)for(let k=0;k<26;k++)m.s('M',-L/2+.5+r()*.5,r()*3.2,.3,.16+r()*.14,['#3f6a35','#4f7d3c','#335a2c'][k%3],.18,.12,5);
 if(g.angle){const u=-L/2+1.6;m.b('S',u,1.75,.2,2.9,3.4,.12,'#dcd6c8');m.b('G',u,1.75,.28,2.2,1.9,.03,'#fff');m.b('B',u,.4,.28,2.9,.8,.08,'#85888c');m.texte(g.angle[0],u,3.22,.28,2.6,.42,'#3a3c3f',null,'bold {}px Georgia,serif');m.b('M',u,2.9,.85,2.9,.04,1.2,'#77757d',-.36);m.b('M',u,2.6,1.38,2.9,.3,.03,'#4b4a52');m.texte(g.angle[1],u,2.6,1.41,1.6,.26,'#f4f1ea',null,'italic {}px Georgia,serif')}}
export function facade(m,H,q,r,cote){const L=m.L,P={};if(cote){const k=L/(m.K.Lp||6);q={...q,n:Math.max(1,Math.min(9,Math.round(L/3.1))),bal:0,bal2:0,lu:q.ms?Math.round(L/5):0,g:q.g.t==='v'&&(L<15||q.g.k)?{...q.g,pb:0,tab:0,k:0,nom:q.coin===1?q.g.nom:q.coin}:{...M(q.g),angle:0,c:0}};if(q.coin==='BOULANGERIE'||typeof q.coin==='string')q.g={t:'v',nom:q.coin,co:'#3a3c3f',fo:'#dcd6c8',gr:'#dcd6c8',gr2:'#85888c',st:'#4b4a52'};void k}
 const c=q.c,ne=q.fl,h0=Math.min(q.g.t==='v'?3.75:3.55,H*.45),he=(H-h0-.45)/ne,nb=q.n,pw=L/nb,w=Math.min(q.w||1.15,pw*.66),hw=Math.min(he*.68,2.2);
 m.b(q.m,0,H/2,.06,L-.02,H,.14,c);rdc(m,H,h0,q,r,P);
 const e_=q.e||(q.m==='B'?'#a69d90':c);m.b('S',0,h0+.04,.18,L,.18,.2,e_);
 if(q.refend)for(let y=.9;y<H-.6;y+=.34)m.b('S',0,y,.135,L-.02,.03,.02,'#b9b4a6');
 if(q.raye)for(let y=.9;y<H-.6;y+=.62)m.b('S',0,y,.13,L-.02,.2,.03,q.e);
 if(q.pil)for(let i=0;i<=nb;i++){const u=(i-nb/2)*pw+(i===0?.17:i===nb?-.17:0);m.b('S',u,h0+(H-h0)/2,.16,.3,H-h0,.12,q.pil===2?q.e:e_);if(q.pil===2)for(let y=h0+.3;y<H-.4;y+=.5)m.b('S',u,y,.24,.34,.26,.08,q.e)}
 if(q.quoin)for(let i=0;i<=nb;i+=nb/2)for(let y=.9;y<H-.4;y+=.46){const u=(i-nb/2)*pw+(i===0?.25:i===nb?-.25:0);m.b('S',u,y,.16,(Math.round(y/.46)%2?.56:.42),.4,.12,q.e)}
 const B=q.bal2||(q.bal?[q.bal]:[]);
 for(let e=0;e<ne;e++){const y=h0+.14+e*he,Be=B.filter(b=>b[0]===e+1),f=q.f1&&e===0?q.f1:q.f;
  for(let i=0;i<nb;i++){const u=(i-(nb-1)/2)*pw,pb=Be.some(b=>b[1]===i||b[1]===-1);if(cote&&q.fresque&&i<nb-1)continue;if(q.av&&q.av.includes(i)&&cote){m.f('B',m.seg(w+.2,hw+.1,.1),u,y+.65,.1,.05,'#8f4a36');continue}if(pb)baie(m,u,y+.08,w,hw+.5,q,{f,sr:1});else baie(m,u,y+he*.2,w,hw,q,{f});if(q.riche){m.b('S',u,y+.3,.16,w+.1,.34,.08,q.e);for(const s of[-1,1])m.b('S',u+s*(w/2+.3),y+he*.5,.16,.14,he*.7,.1,q.e)}}
  for(const b of Be)if(b[1]===-1)balcon(m,0,y+.02,L-.25,b[2]||NOIR,e_);else balcon(m,(b[1]-(nb-1)/2)*pw,y+.02,Math.min(pw*1.35,2.2),b[2]||NOIR,e_);
  if(e&&!q.pil)m.b('S',0,y-.02,.16,L,.14,.14,e_);if(q.bande)m.b('S',0,y+he*.2-.12,.14,L,.1,.1,e_);if(q.vert&&e===0)for(let i=0;i<nb;i++)m.b('S',(i-(nb-1)/2)*pw,y+he*.98,.13,w+.1,he*.45,.08,'#a8a59e')}
 if(q.ter){for(const b of B)if(b[0]>ne)balcon(m,0,H+.1,L-.2,b[2]||NOIR,e_);m.b('G',0,H+1.25,-1.5,L-.5,2.3,.06,'#fff');for(let i=0;i<=nb;i++)m.b('M',(i-nb/2)*(L-.5)/nb,H+1.25,-1.45,.08,2.3,.1,'#e8eaea');m.b('M',0,H+2.5,-2.6,L,.2,3,'#5d6268')}
 const ch=q.cor?'#e2dccb':'#dcdad2',cc=q.e||ch;
 if(!q.ter){m.b('S',0,H-.1,.3,L,.24,.5,cc);m.b('S',0,H-.32,.18,L,.14,.26,cc);if(q.cor){const n=Math.round(L/(q.cor===2?.7:.42));for(let i=0;i<n;i++)m.b('S',-L/2+L*(i+.5)/n,H-.34,q.cor===2?.3:.24,q.cor===2?.2:.14,q.cor===2?.34:.22,q.cor===2?.4:.24,cc)}m.b('M',0,H+.04,.52,L,.1,.14,'#8d9092')}
 if(!cote)m.c('M',L/2-.1,H/2,.2,.05,.05,H-.2,'#8d9092',6);
 if(q.fronton){m.b('S',0,H+.6,-.1,L*.62,1.5,.5,q.c);m.f('S',m.arc(L*.62,L*.42),0,H+1.2,-.35,.5,q.c);m.f('S',m.arc(L*.62+.3,L*.42+.15),0,H+1.15,-.4,.35,q.e);for(const s of[-.7,.7])m.fen(s,H+.5,.7,1.5,{f:1,enc:q.e,cad:'#3a3f44',o:.16,mx:1,my:1,ap:0})}
 // brisis et lucarnes
 const nl=q.lu||0;if(nl){const lw=q.lw||.95,y=H+(q.ms?.25:.45),o=q.ms?-.35:-1;for(let i=0;i<nl;i++){const u=nl===1?0:(i-(nl-1)/2)*L/nl,z=q.e||'#e6e4de';m.b('M',u,y+.72,o-.55,lw+.34,1.5,1.5,q.to===1?'#8a8d90':'#6b7076');m.b('S',u,y+.72,o+.22,lw+.3,1.5,.06,'#e9eaea');m.b('G',u,y+.74,o+.28,lw-.08,1.16,.03,'#fff');for(const s of lw>1.5?[-.25,0,.25]:[0])m.b('M',u+s*lw,y+.74,o+.31,.06,1.18,.03,'#f1f2f2');if(q.lr)m.f('S',m.arc(lw+.5,.55),u,y+1.45,o-.9,1.25,z);else if(q.ms&&q.to!==1||lw>1.5)m.b('M',u,y+1.53,o-.45,lw+.5,.12,1.75,'#5d6268');else m.f('M',[[-lw*.75,0],[lw*.75,0],[0,.55]],u,y+1.45,o-1.2,1.55,'#55595f')}}
 if(q.fresque&&cote){const u=-L*.1,y=H*.68;m.s('S',u,y,.15,1.75,'#d9d4c4',2.15,.06,28);m.s('S',u,y,.18,1.35,'#a8352c',1.6,.06,28);for(let k=0;k<4;k++)m.b('S',u+[0,0,-1,1][k]*1.8,y+[-1,1,0,0][k]*2.2,.16,k<2?.8:.5,k<2?.5:1.1,.05,'#d9d4c4');m.texte('bières',u,y+.72,.26,1.3,.36,'#efeadd',null);m.texte('Vega',u,y-.15,.26,2.1,1.05,'#efeadd',null,'bold {}px Georgia,serif')}
 return P}
// Midas : garage à portiques gris, bandeau anthracite
function midas(m,H){const L=m.L,g='#8b8a82',n=Math.max(1,Math.round(L/6)),pw=L/n;m.b('M',0,H/2,.06,L,H,.14,g);for(const y of[H-.5,H-1])m.b('M',0,y,.14,L,.03,.02,'#6f6e68');for(let i=0;i<=n;i++)m.b('M',(i-n/2)*pw+(i===0?.3:i===n?-.3:0),H/2,.22,.55,H+.1,.36,'#96958c');for(let i=0;i<n;i++){const u=(i-(n-1)/2)*pw,w=pw-.7;for(let k=0;k<3;k++){m.b('G',u+(k-1)*w/3,H-2.25,.16,w/3-.08,1.9,.03,'#fff')}m.b('M',u,3.75,.18,w+.1,1.35,.1,'#262b36');for(const y of[3.4,3.75,4.1])m.b('M',u,y,.24,w+.1,.02,.02,'#1b1f28');if(i===0&&n>1){for(let k=0;k<12;k++)m.b('M',u,.14+k*.25,.16,w,.23,.04,k%2?'#5a5b5e':'#525356')}else{for(let k=0;k<3;k++)m.b(k%2?'E':'G',u+(k-1)*w/3,1.95,.16,w/3-.08,2.1,.03,'#fff');m.b('M',u,.45,.16,w,.9,.06,'#a5a49b')}}
 m.texte('MIDAS',-L/2+Math.min(3,L*.25),3.78,.27,2.2,.95,'#e2b866',null,'bold {}px Georgia,serif');if(L>9)m.texte('L\'entretien garanti',0,3.78,.27,Math.min(5.6,L*.42),.8,'#d9b65a',null)}
// bureaux blancs du Centre Vauban : bandes de fenêtres groupées, rez-de-chaussée vitré
function bureaux(m,H,c,r,nom){const L=m.L,h0=3.7,ne=Math.max(2,Math.round((H-h0-.6)/2.75)),he=(H-h0-.6)/ne,pig=L<19;m.b('S',0,H/2+1.6,.06,L,H-3.2,.16,c);m.b('S',0,1.6,.02,L,3.3,.1,'#4a4e54');const nv=Math.max(1,Math.round(L/2.4));for(let i=0;i<nv;i++)m.b(r()<.2?'E':'G',(i-(nv-1)/2)*L/nv,1.6,.1,L/nv-.3,3,.04,'#fff');for(let i=0;i<=nv;i+=2)m.b('S',(i-nv/2)*L/nv,1.7,.16,.4,3.5,.3,c);
 if(pig){for(let e=0;e<ne;e++)for(const u of[-L*.22,L*.3]){m.b('M',u,h0+e*he+he*.5,.16,1.7,1.35,.06,'#6b7076');m.b('G',u,h0+e*he+he*.5,.2,1.56,1.2,.03,'#fff');m.b('M',u,h0+e*he+he*.5,.22,.06,1.2,.03,'#c9ced2')}for(const y of[h0+.1,H-1.4])m.b('S',0,y,.15,L,.03,.02,'#c3c6ca')}
 else{const ng=Math.max(1,Math.round(L/8)),gw=L/ng;for(let e=0;e<ne;e++){const y=h0+e*he;for(let g=0;g<ng;g++){const u0=(g-(ng-1)/2)*gw,w=(gw-.7)/6;for(let k=0;k<6;k++){const u=u0+(k-2.5)*w;m.b(r()<.14?'E':'G',u,y+he*.55,.15,w-.14,he*.6,.03,'#fff');m.b('M',u+w/2,y+he*.55,.24,.1,he*.66,.16,'#eef0f2')}m.b('M',u0,y+he*.22,.24,gw-.5,.08,.2,'#dfe2e5')}m.b('S',0,y,.15,L,.03,.02,'#c3c6ca')}}
 m.b('S',0,H-.1,.14,L,.4,.3,c);if(nom)m.texte('CENTRE VAUBAN',0,h0-.05,.2,9,.7,'#3a3f46',null)}
// résidence de brique rouge à terrasses vitrées
function residence(m,H,r){const L=m.L,ne=Math.max(2,Math.round(H/2.95)),he=H/ne,n=Math.max(1,Math.round(L/2.9)),pw=L/n;m.b('B',0,H/2,.06,L,H,.14,'#7f3f33');for(let e=0;e<ne;e++)for(let i=0;i<n;i++){const k=r(),u=(i-(n-1)/2)*pw+(r()-.5)*.6,y=e*he;if(k<.14)continue;const w=k<.72?.85:1.7;m.b('M',u,y+he*.5,.14,w+.1,2,.06,'#4a4d50');m.b('G',u+(w>1?0:.16),y+he*.5,.18,w>1?w:.5,1.9,.03,'#fff');if(w<1)m.b('M',u-.24,y+he*.5,.19,.36,1.9,.03,'#e9ebec');else{m.b('S',u,y+.1,.6,2.4,.16,1.1,'#d9d8d2');m.b('V',u,y+.68,1.12,2.4,1,.03,'#fff');m.b('M',u,y+1.2,1.12,2.4,.05,.05,'#8fa6ac')}}m.b('S',0,H-.05,.16,L,.3,.34,'#d9d8d2');m.b('V',0,H+.55,.1,L-.3,.95,.03,'#fff');m.b('M',0,H+1.03,.1,L-.3,.05,.05,'#9fb6bc')}
// immeuble de brique orangée à balcons gris (agence immobilière au pied)
function skurpel(m,H,r){const L=m.L,ns=Math.max(1,Math.round(L/8)),sw=L/ns,h0=3.7,ne=3,he=(H-h0)/ne;m.b('S',0,h0/2,.08,L,h0,.14,'#6b6e75');for(let s=0;s<ns;s++){const u0=(s-(ns-1)/2)*sw,gris=s%2;m.b(gris?'S':'B',u0,h0+(H-h0)/2,.07+(gris?.02:0),sw-.02,H-h0,.14,gris?'#a7aab3':'#b8735a');for(let e=0;e<ne;e++){const y=h0+e*he;for(const k of[-1,1]){const u=u0+k*sw*.24,pb=(s+e+(k>0))%2===0&&e<ne;m.b('M',u,y+he*.5,.16,1.2,pb?2.3:1.7,.06,'#3f4348');m.b(r()<.15?'E':'G',u,y+he*.5,.2,1.05,pb?2.2:1.58,.03,'#fff');m.b('M',u,y+he*.5,.23,.05,pb?2.2:1.58,.03,'#d9dcde');if(pb){if(gris)m.c('S',u,y+.5,.35,1.05,1.05,1,'#b3b6be',16);else{m.b('S',u,y+.06,.6,2,.14,1.1,'#a7aab3');m.garde(u,y+.12,1.9,.14,.95,'#2c2f33',.95);for(const q of[-1,1])m.b('M',u,y+.6,1.1,1.9,.03,.03,'#2c2f33',0)}}}}m.b('S',u0,h0+he*2+.2,.16,sw,.34,.05,'#c9cbd0')}
 const nv=Math.round(L/3.4);for(let i=0;i<nv;i++){const u=(i-(nv-1)/2)*L/nv;if(i%4===3){for(let k=0;k<9;k++)m.b('M',u,.15+k*.33,.16,2.4,.3,.04,'#43474d')}else{m.b('M',u,1.55,.14,2.6,3,.08,'#2f3338');m.b('E',u,1.5,.2,2.4,2.7,.02,'#fff')}m.b('S',u+L/nv/2,1.7,.16,.55,3.4,.16,'#85888f')}m.enseigne('Skurpel Immobilier',-L*.2,h0-.34,5.4,.55,'#ffffff','#1f2f4a',.2);m.b('S',0,H-.1,.5,L,.3,1,'#a7aab3');for(let i=0;i<Math.round(L/4);i++){const u=-L/2+2+i*4;m.b('M',u,H+.95,-.7,1.3,1.6,1.4,'#5d6268');m.b('G',u,H+.95,.02,1,1.2,.03,'#fff')}}
// église de la place Catinat : brique, pierre blanche en redans, rosace, campanile de béton à abat-sons
function eglise(K){const g=D.mon.find(q=>q[0]==='eglise45402');if(!g)return;const t=Math.atan2(NY,NX),W=g[4],P=g[5],m=Mur.pos(K,g[1]+NX*P/2,g[2]+NY*P/2,t,W,relief(g[1],g[2])+.1),br='#8f6450',st='#d6d2c4',ar='#4a4b4e',hn=10.2,hp=17.2,wn=W*.46,ha=6.4,hb=9.6;m.K.Lp=W;
 m.f('B',[[-wn/2,0],[-wn/2,hn+1.6],[0,hp],[wn/2,hn+1.6],[wn/2,0]],0,0,-P,P,br);for(const s of[-1,1]){const p=[[s*wn/2,0],[s*wn/2,hb],[s*W/2,ha],[s*W/2,0]];m.f('B',s>0?p.reverse():p,0,0,-P+.6,P-.8,br);const th=Math.atan2(hb-ha,(W-wn)/2),lg=hyp(hb-ha,(W-wn)/2);for(let k=0;k<1;k++){const q=[[s*(wn/2-.05),hb+.12],[s*(W/2+.35),ha-.02],[s*(W/2+.35),ha+.2],[s*(wn/2-.05),hb+.36]];m.f('S',s>0?q:q.reverse(),0,0,-P+.5,P-.7,ar)}void th;void lg;const r1=[[0,hp+.02],[s*(wn/2+.3),hn+1.42],[s*(wn/2+.3),hn+1.68],[0,hp+.32]];m.f('S',s>0?r1:r1.reverse(),0,0,-P-.2,P-.1,ar)}
 // redans et rampants de pierre
 for(const s of[-1,1]){for(let i=0;i<9;i++){const k=i/9,x=s*(wn/2*(1-k)-.25),y=hn+1.6+(hp-hn-1.6)*k;m.b('S',x-s*.1,y-.35,.1,.55,.42,.16,st)}for(let i=0;i<8;i++){const k=i/8,x=s*(W/2-(W-wn)/2*k-.3),y=ha+(hb-ha)*k;m.b('S',x,y-.35,-.1,.6,.4,.16,st)}
  const ang=Math.atan2(hp-hn-1.6,wn/2);for(let i=0;i<14;i++){const k=(i+.5)/14;m.b('S',s*wn/2*(1-k),hn+1.6+(hp-hn-1.6)*k+.16,.12,wn/2/14+.14,.3+Math.tan(ang)*.1,.5,st);m.b('S',s*(W/2-(W-wn)/2*k),ha+(hb-ha)*k+.14,-.1,(W-wn)/28+.12,.28,.5,st)}
  for(const[x,h,w]of[[s*(wn/2+.1),hn+3.2,1],[s*(W/2-.25),ha+1.3,.9]]){m.b('B',x,(h-3)/2,.3,w,h-3,.75,br);m.b('S',x,h-1.8,.26,w*.92,2.6,.62,st);m.f('S',[[-w*.55,0],[w*.55,0],[0,.9]],x,h-.5,-.08,.68,'#8d8a80');m.b('S',x,h*.45,.5,w+.1,.2,.4,st)}
  // vitraux des bas-côtés
  m.f('S',m.ogi(2.5,4.8),s*(wn/2+(W-wn)/4),2.3,-.16,.2,st);m.f('G',m.ogi(1.9,4.3),s*(wn/2+(W-wn)/4),2.55,0,.08,'#fff');m.b('S',s*(wn/2+(W-wn)/4),4.1,.1,.14,3,.1,st)}
 m.f('B',m.ogi(5.6,8.6),0,6.4,.02,.12,'#7d5644');m.f('B',m.ogi(4.9,8),0,6.5,.1,.1,br);
 // rosace
 m.c;{const q=m.p(0,.3),y=m.z+9.7;for(const[R,r_,c]of[[1.75,.26,st],[1.45,.1,'#b9b5a8']])K.S.geo(new T.TorusGeometry(R,r_,8,28),M4(q[0],y,-q[1],0,m.t+PI/2,0),c);K.G.geo(new T.CircleGeometry(1.5,24),M4(q[0],y,-q[1],0,m.t+PI/2,0),'#fff');for(let i=0;i<3;i++){const a=i*2.094+PI/2,w=m.p(Math.cos(a)*.72,.33);K.S.geo(new T.TorusGeometry(.6,.08,6,18),M4(w[0],y+Math.sin(a)*.72,-w[1],0,m.t+PI/2,0),st)}}
 // portail
 m.f('S',m.ogi(3.9,5.7),0,.2,.05,.4,st);m.f('S',m.ogi(3.3,5.3),0,.2,.3,.25,'#c6c1b0');m.f('M',m.ogi(2.6,4.8),0,.2,.5,.08,'#4a3832');for(let i=-3;i<4;i++)m.b('M',i*.36,2,.6,.05,3.6,.04,'#3b2c27');m.b('S',0,3.55,.6,2.7,.14,.06,'#3b2c27');for(let k=0;k<3;k++)m.b('S',0,.08+k*.0+(2-k)*.1,1.1+k*.4,8-k*.0,.16,.9,'#6f7378');
 // côtés : contreforts et baies
 for(const s of[-1,1])for(let i=0;i<6;i++){const o=-3-i*(P-5)/6,x=s*(W/2+.25);m.b('B',x,2.6,o,.7,5.2,.7,br);m.b('S',x,5.35,o,.8,.3,.8,st);const q=m.p(s*(W/2+.04),o-(P-5)/12);K.G.geo(new T.BoxGeometry(.1,3,1.3),M4(q[0],m.z+3.4,-q[1],0,m.t+PI/2,0),'#fff');K.S.geo(new T.BoxGeometry(.08,3.5,1.8),M4(q[0],m.z+3.4,-q[1],0,m.t+PI/2,0),st)}
 // campanile
 const o=-2.6;m.b('B',0,hp+.2,o,4.3,4.4,4,br);m.b('S',0,hp+2.5,o,5,.45,4.7,'#c9c8c2');for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){m.b('S',a*1.75,hp+5.6,o+b*1.55,a*b>0?1.5:.35,6,a*b>0?.35:1.5,'#d3d3ce');const q=[[-.75,0],[.75,0],[a>0?.75:-.75,1.9]];void q}for(let i=0;i<7;i++){const y=hp+3.1+i*.72;for(const b of[-1,1])m.b('M',0,y,o+b*1.5,3,.1,.9,'#3b3d40',b*.5);for(const a of[-1,1])m.b('M',a*1.6,y,o,.8,.1,2.6,'#3b3d40')}m.b('M',0,hp+5.4,o,1.6,4.6,1.6,'#25272a');
 m.f('S',[[-2,0],[-.15,0],[-.15,3],[-2,1.1]],0,hp+7.6,o+1.4,.35,'#d3d3ce');m.f('S',[[.15,0],[2,0],[2,1.6],[.15,.2]],0,hp+7.6,o+1.4,.35,'#d3d3ce');m.f('S',[[.15,0],[2,0],[2,1.1],[.15,2.6]],0,hp+7.6,o-1.7,.35,'#c6c6c1');m.f('S',[[-2,0],[-.15,0],[-.15,.2],[-2,1.6]],0,hp+7.6,o-1.7,.35,'#c6c6c1');m.b('M',0,hp+11.4,o,.08,3.6,.08,'#8d9a96');m.b('M',0,hp+12.3,o,1.5,.08,.08,'#8d9a96')}
// ---------- marquages au sol : stationnement, 30, vélos, livraison
function atlas(){const[c,g]=toile(512,512);g.clearRect(0,0,512,512);g.strokeStyle=g.fillStyle='#e9e7de';g.lineWidth=16;g.beginPath();g.ellipse(128,128,112,112,0,0,7);g.stroke();g.font='bold 130px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('30',128,136);
 g.lineWidth=12;g.lineCap='round';for(const x of[310,458]){g.beginPath();g.arc(x,170,38,0,7);g.fill()}g.beginPath();g.moveTo(310,170);g.lineTo(350,95);g.lineTo(420,95);g.lineTo(458,170);g.moveTo(350,95);g.lineTo(385,170);g.lineTo(420,95);g.moveTo(385,60);g.lineTo(420,95);g.stroke();g.beginPath();g.arc(395,38,17,0,7);g.fill();
 g.fillStyle='#55585c';g.fillRect(4,262,248,62);g.fillStyle='#e9e7de';g.font='bold 52px Arial';g.fillText('PAYANT',128,295);
 g.strokeStyle='#dcb040';g.lineWidth=9;g.setLineDash([26,18]);g.strokeRect(268,268,232,104);g.setLineDash([]);g.beginPath();g.moveTo(272,272);g.lineTo(385,368);g.lineTo(498,272);g.moveTo(272,368);g.lineTo(385,272);g.lineTo(498,368);g.stroke();
 g.fillStyle='#4f9a80';g.fillRect(4,390,248,118);g.fillStyle='#e9e7de';for(let i=0;i<5;i++)g.fillRect(14+i*50,392,28,16);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})}
const UV={30:[0,.5,.5,1],velo:[.53,.56,1,1],payant:[0,.36,.5,.49],liv:[.52,.26,1,.49],vert:[0,.005,.5,.24]};
function marquages(scene){const Q={p:[],u:[],i:[]},So=new Sols(scene),pose=(k,s,t,l,w,an=0)=>{const z=UV[k],a=Math.atan2(UY,UX)+an,c=Math.cos(a),d=Math.sin(a),[x,y]=XY(s,t);if(type(x,y)!==1)return;const o=Q.p.length/3;for(const[u,v]of[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]]){const X=x+c*u-d*v,Y=y+d*u+c*v;Q.p.push(X,relief(X,Y)+.03,-Y)}Q.u.push(z[0],z[1],z[2],z[1],z[2],z[3],z[0],z[3]);Q.i.push(o,o+1,o+2,o,o+2,o+3)};
 const ax=s=>-1.15+(s>450?.3:0),pass=s=>s>204&&s<212||s>308&&s<322||s>468&&s<477;
 for(let s=158;s<556;s+=.9){if(pass(s)||s>552)continue;for(const c of[-1,1]){const[x,y]=XY(s,ax(s)+c*1.72);if(type(x,y)===1)So.trait('blanc',x,y,Math.atan2(UY,UX),.48,.12,.024)}}
 for(const s of[181,228,262,346,395,446,500,535])for(const c of[-1,1])pose('payant',s+c*3,ax(s)+c*2.05,2.3,.5,c>0?0:PI);
 for(const s of[214,303,326,478,541])pose('30',s,ax(s),3.6,2.5,-PI/2);for(const s of[300,483,546])pose('velo',s,ax(s)-1,1.7,1.5,-PI/2);
 for(const[s,c]of[[223,-1],[258,1],[352,-1],[374,-1],[486,1],[535,-1]])pose('liv',s,ax(s)+c*2.75,7,1.9);
 for(const[s,t]of[[206,3.4],[472,-4.6]])pose('vert',s,t,3.6,1.9,PI/2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q.u,2));g.setIndex(Q.i);g.computeVertexNormals();const m=new T.Mesh(g,atlas());m.receiveShadow=true;m.renderOrder=1;scene.add(m);return So}
// square de la place Catinat : allées rouges, pelouses, haies, grille, bancs
function square(K,So,r){const s0=131.5,s1=150.5,t0=-43,t1=-13,P=(s,t,h)=>{const[x,y]=XY(s,t);return[x,y,relief(x,y)+h]},q=(k,a,b,c,d,h)=>{for(let s=a;s<b;s+=3)for(let t=c;t<d;t+=3){const e=Math.min(b,s+3),f=Math.min(d,t+3);So.q(k,[P(s,f,h),P(s,t,h),P(e,t,h),P(e,f,h)],2)}};q('rouge',s0,s1,t0,t1,.2);q('herbe',s0+.6,s0+6,t0+.6,t1-.6,.215);q('herbe',s1-6,s1-.6,t0+.6,t1-.6,.215);
 const a=Math.atan2(UY,UX),bo=(k,s,t,h,ls,lt,e,c)=>{const[x,y]=XY(s,t);K.centre(x,y);K[k].boite(x,relief(x,y)+.18+h,-y,ls,e,lt,c,a)};
 const C=[[s0,t0,s1,t0],[s1,t0,s1,t1],[s1,t1,s0,t1],[s0,t1,s0,t0]];C.forEach(([a0,b0,a1,b1],k)=>{const L=hyp(a1-a0,b1-b0),n=Math.round(L/.16);for(let i=0;i<=n;i++){const z=i/n,s=a0+(a1-a0)*z,t=b0+(b1-b0)*z;if(k===2&&Math.abs(z-.5)<.09)continue;bo('M',s,t,.62,.025,.025,1.2,'#1d2124');if(i%5===0&&i<n){const ve=a0===a1;bo('S',s+(ve?(s===s0?.55:-.55):.4),t+(ve?.4:(t===t0?.55:-.55)),.45,ve?.7:.85,ve?.85:.7,.9+r()*.12,['#3f5c26','#4a6a2c','#36501f'][i%3])}}const[x0,y0]=XY(a0,b0),[x1,y1]=XY(a1,b1);if(k===2){const A_=XY(a0+(a1-a0)*.41,t1),B_=XY(a0+(a1-a0)*.59,t1);ajouteSeg(x0,y0,A_[0],A_[1],-1,1.4,1);ajouteSeg(B_[0],B_[1],x1,y1,-1,1.4,1)}else ajouteSeg(x0,y0,x1,y1,-1,1.4,1);for(const h of[.12,1.16])for(let i=0;i<L;i+=2){const z=(i+1)/L;if(z>1||k===2&&Math.abs(z-.5)<.12)continue;bo('M',a0+(a1-a0)*z,b0+(b1-b0)*z,h,a0===a1?.04:2,a0===a1?2:.04,.04,'#1d2124')}});
 for(const t of[-38,-31,-24,-18])for(const s of[138.3,143.7]){bo('S',s,t,.45,.5,1.7,.07,'#a5653a');bo('S',s+(s<141?-.25:.25),t,.75,.06,1.7,.4,'#a5653a');for(const d of[-.7,.7])bo('M',s,t+d,.22,.4,.06,.44,'#2c2f33')}}
export function batir13(scene,portes,TXs,mats){const t=new Textes(2048,4096,64);TXs.push(t);const G=[],c=new Map(),K=(k,po=320)=>{if(!c.has(k)){const b=new Bati(scene,t,po);b.r=graine(k*7+9);c.set(k,b);G.push(b)}return c.get(k)};
 LI.sort((a,b)=>(a.cote||0)-(b.cote||0));LI.forEach((f,i)=>{const k=K(Math.floor(f.s/62)+(f.t>0?0:100)),z=Math.min(sol(f.x+f.nx,f.y+f.ny),relief(f.a[0],f.a[1])+.18,relief(f.c[0],f.c[1])+.18)-.05,m=new Mur(k,f.a,f.c,z),r=graine((f.x*31+f.y*17)|0),q=f.q;
  if(q.sp){({midas:()=>midas(m,f.H),vauban:()=>bureaux(m,f.H,'#e6e9ee',r,f.L>60),vauban2:()=>bureaux(m,f.H,'#d3d6dc',r),residence:()=>residence(m,f.H,r),skurpel:()=>skurpel(m,f.H,r)})[q.sp]();return}
  const P=facade(m,f.H,q,r,f.cote);if(f.p&&q.g.k){const o=m.p(P.d||0,1.1);portes.push({t:q.g.k,nom:(q.g.nom||'Commerce').replace(/^BOUL.*/,'Boulangerie')+', rue Colbert',x:o[0],y:o[1],a:m.t,z:sol(o[0],o[1])})}
  // pâtisserie d'angle
  if(q.coin==='BOULANGERIE'&&f.cote&&f.L>4){const o=m.p(P.d||0,1.1);portes.push({t:'boulangerie',nom:'Cœur d\'épis, angle du boulevard Vauban',x:o[0],y:o[1],a:m.t,z:sol(o[0],o[1])})}});
 eglise(K(900,1600));const So=marquages(scene);square(K(901),So,graine(5));So.fin();for(const b of G)b.fin(mats);return G}
