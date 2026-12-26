// node outils/boutique/capture.js dossier [scene,...] : captures 1920 x 1080 de la version anglaise
const D=process.argv[2]; process.env.RENDU='plein';process.env.ENTREE='en/index.html';
const L=(process.argv[3]||'charge,camp,marais,mort,carcasse,volcan,meme,comptoir,armes,bataille').split(',');
require(require('path').join(__dirname,'..','..','tests','_outils.js'))(async p=>{for(const q of L){ await p.reload(); await p.waitForTimeout(900); await p.evaluate(q=>{
 OPT.vus=new Proxy({},{get:()=>1}); SAVE.guide=1; SAVE.chasse.n=9; armu().pts=1840; for(const k in ARMES) armu().armes&&(armu().armes[k]=1);
 const reg={charge:['cornes','vallee','clair'],camp:['safari','vallee','clair'],marais:['safari','marais','clair'],volcan:['safari','volcan','clair'],carcasse:['safari','meandres','clair'],meme:['roi','canyon','clair'],cle:['roi','canyon','clair'],mort:['roi','vallee','clair'],comptoir:['safari','vallee','clair'],armes:['safari','vallee','clair']}[q];
 if(!reg)return; Object.assign(REG,{contrat:reg[0],carte:reg[1],meteo:reg[2],taille:'vaste',arme:'fusil',poing:'pistolet',ami:'aucun',vue:'1',diff:'normal'}); demarreChasse(); parts.length=0; const _say=say; say=()=>{};
 const h=CH.h, pose=(u,d,a)=>{let m=null;for(let k=0;k<400;k++){const x=u.x+Math.sin(a+k*.016*(k%2?1:-1))*(d+k%5*.5),z=u.z+Math.cos(a+k*.016*(k%2?1:-1))*(d+k%5*.5);if(!terrainLibre(x,z,.6)||inGrass(x,z))continue;let s=0;for(let t=.08;t<.9;t+=.04){const X=x+(u.x-x)*t,Z=z+(u.z-z)*t;if(nBlock[nav(X,Z)])s+=3;if(inGrass(X,Z))s+=1;for(const v of units)if(v!==u&&v.alive&&Math.hypot(v.x-X,v.z-Z)<v.def.radius+1)s+=2;}s+=Math.abs(k)*.004;if(!m||s<m[2])m=[x,z,s];}h.x=m[0];h.z=m[1];h.y=floorY(h.x,h.z);CH.yaw=Math.atan2(u.x-h.x,u.z-h.z);CH.pitch=-.02;};
 const de=t=>units.filter(u=>u.b&&!u.juv&&t.includes(u.type))[0]||units.find(u=>u.b&&!u.juv&&u.def.radius>1);
 if(q==='charge'){const u=de(['triceratops']);pose(u,11,u.rot+.35);u.b.sensT=1e9;u.b.st='charge';CH.pause=false;}
 if(q==='marais'){const u=de(['parasaurolophus','stegosaurus']);pose(u,14,u.rot+1.2);}
 if(q==='volcan'){const u=de(['allosaurus','ankylosaurus','stegosaurus']);pose(u,13,u.rot+.8);}
 if(q==='meme'){const u=de(['trex']);pose(u,9,u.rot+.5);u.stunT=1e9;}
 if(q==='cle'){const u=de(['trex']);pose(u,10.5,u.rot+.55);u.stunT=1e9;CH.pitch=.16;CH.yaw-=.12;const st=document.createElement('style');st.textContent='#calque,#chasse,#msg,#hud{display:none!important}';document.head.append(st);const _p=placeChasse;placeChasse=function(...a){_p(...a);if(bras)bras.visible=false;};}
 if(q==='carcasse'){const u=de(['stegosaurus','iguanodon','parasaurolophus']);pose(u,7,u.rot+1.3);u.b.dist=48;hurt(u,9999,h);}
 if(q==='camp'){h.x=CH.camp.x+1;h.z=CH.camp.z+9;h.y=floorY(h.x,h.z);CH.yaw=Math.PI;CH.pitch=-.04;}
 if(q==='comptoir'){h.x=CH.camp.x+1;h.z=CH.camp.z+9;h.y=floorY(h.x,h.z);CH.yaw=Math.PI;recit().q.jonah=1;CH.voisin=CH.gens.find(g=>g.k==='jonah');ouvreComptoir('jonah');}
 if(q==='armes'){quitteChasse&&0;showChasse('armes');}
 if(q==='mort'){CH.journal=[];CH.bonus=640;CH.h.alive=false;CH.tueur=units.find(u=>u.type==='trex')||units.find(u=>u.b);montreFin(finChasse(false));}
},q); if(q==='bataille') await p.evaluate(()=>{const B=__battle;B.prepare({player:'hunters',enemy:'dinos',map:'canyon',mode:'elim',weather:'clair',diff:'normal',events:false});document.getElementById('btnAuto').click();B.launch();for(let i=0;i<260;i++)step(.05);});
 await p.waitForTimeout(q==='charge'?700:q==='carcasse'?6500:2200); await p.screenshot({path:D+'/'+q+'.png'}); console.log(q);} },{width:1920,height:1080});
