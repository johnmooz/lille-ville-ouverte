// Trajets guidés : un départ, puis des étapes que le GPS enchaîne
import{itineraire,surRue,rueProche,surArete,sol,relief}from'./ville.js';
export const TRAJETS=[
{n:'Colbert → Cessoie',t:'Du 139 rue Colbert à la place de la Cessoie',d:[-1435,-533,'','Rue Colbert'],e:[[-1040,-90,'Boulevard Vauban','Boulevard Vauban'],[-728,599,'Façade de l\'Esplanade','Façade de l\'Esplanade'],[-2560,1316,'Collège Anne Frank, Lambersart'],[-1956,2345,'Place de la Cessoie']]},
{n:'Colbert → Gare Flandres',t:'Du 139 rue Colbert à la gare Lille-Flandres',s_:1.2,d:[-1435,-533,'','Rue Colbert'],e:[[-880,-400,'Rue de Solférino','Rue de Solférino'],[-381,-826,'Rue de Solférino, côté République','Rue de Solférino'],[10,22,'Grand\'Place','Place du Général de Gaulle',1],[405,-35,'Gare Lille-Flandres']]},
{n:'Cessoie → Jeanne d\'Arc',t:'De la place de la Cessoie à la rue Jeanne d\'Arc',d:[-1956,2345,''],e:[[254,2471,'Rue Jeanne d\'Arc, La Madeleine','Rue Jeanne d\'Arc']]},
{n:'Hippodrome → Rocade',t:'De la piscine Marx Dormoy à la rocade par l\'avenue de l\'Hippodrome',d:[-1981,-6,'','Avenue Léo Lagrange'],e:[[-2461,842,'Avenue de l\'Hippodrome','Avenue de l\'Hippodrome'],[-2500,1289,'Collège Anne Frank','Avenue du Maréchal Foch'],[-2227,1833,'Rue du Bourg','Rue du Bourg'],[-1547,1504,'Rue de Lille','Rue de Lille'],[-1363,1272,'La rocade','Rue de Lille']]}];
// point exact sur la chaussée, dans la rue voulue si elle est nommée
const pt=e=>{const r=rueProche(e[0],e[1],0,a=>(a.voit||e[4])&&!a.z&&!a.k&&(!e[3]||a.n===e[3]));if(!r.e)return[e[0],e[1]];const p=surArete(r.e,Math.max(.5,Math.min(r.e.l-.5,r.t)));return[p[0],p[1]]};
const lon=r=>{let s=0;for(let i=1;i<r.length;i++)s+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return s};
const km=m=>(m/1000).toFixed(1).replace('.',',')+' km';
export const TRAJ={
 partirTrajet(i){const T=TRAJETS[i];if(!T)return;if(this.mis){this.annonce('Termine ou abandonne d\'abord la mission en cours.',4);return 0}if(this.mort||this.fd)return 0;if(this.int)this.quitte();
  T.p??=T.e.map(pt);const[x,y]=pt(T.d);this.placer(x,y,0);this.appeler('berline');{const r=itineraire(x,y,...T.p[0],0,T.s_||1.25),v=this.veh,b=r[2]||r[1]||T.p[0],a=Math.atan2(b[1]-y,b[0]-x);if(v){v.x=x;v.y=y;v.a=a;v.z=sol(x,y,relief(x,y)+1);this.traf.l=this.traf.l.filter(o=>o===v||Math.hypot(o.x-x,o.y-y)>9);Object.assign(this.j,{x,y,z:v.z})}this.cam.a=a;this.cam.neuf=1}const P=this.pos();T.s??=T.p.slice(1).map((q,k)=>itineraire(...T.p[k],...q,0,T.s_||1.25));
  const r=itineraire(P.x,P.y,...T.p[0],P.z,T.s_||1.25);this.traj={i,k:0,g:null};this.etape();this.grand(T.t,km(lon(r)+T.s.reduce((a,s)=>a+lon(s),0))+' · '+T.e.map(e=>e[2]).join(' · '),'ok');return 1},
 sensTraj(){return TRAJETS[this.traj.i].s_||1.25},
 etape(){const q=this.traj,T=TRAJETS[q.i],p=T.p[q.k];this.gps=q.g={x:p[0],y:p[1]};this.tracer()},
 // suite du tracé après l'étape en cours, pour voir tout le trajet sur la carte
 resteTrajet(){const q=this.traj;if(!q)return[];if(this.gps!==q.g){this.traj=null;return[]}return TRAJETS[q.i].s.slice(q.k).flatMap(s=>s.slice(1))},
 // étape atteinte : vrai s'il en reste une autre
 etapeFaite(){const q=this.traj;if(!q||this.gps!==q.g){this.traj=null;return false}const T=TRAJETS[q.i],n=T.e[q.k][2];if(++q.k<T.e.length){this.annonce(`${n} : étape ${q.k} sur ${T.e.length}. Prochaine : ${T.e[q.k][2]}`,5);this.etape();return true}this.traj=null;this.grand('Arrivée',n,'ok');return false}};
