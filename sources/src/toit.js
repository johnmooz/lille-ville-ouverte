// Toits issus du relevé laser : un profil de hauteurs [v,z,…] le long d'un axe, découpé dans le contour du bâtiment
import{ShapeUtils,Vector2}from'three';
// hauteur du toit au-dessus du mur de rue, à la distance v de l'angle 0
export function zProfil(k,v){if(!k.length)return 0;if(v<=k[0])return k[1];for(let i=2;i<k.length;i+=2)if(v<=k[i])return k[i-1]+(k[i+1]-k[i-1])*(v-k[i-2])/((k[i]-k[i-2])||1);return k[k.length-1]}
export const vDe=(b,x,y)=>(x-b[5][0][0])*b[6][0]+(y-b[5][0][1])*b[6][1];
export const zToit=(b,x,y)=>b[6]?zProfil(b[6][2],vDe(b,x,y)):0;
// morceaux plans du toit : [points[x,y,z], pente]
export function pans(b){const p=b[5],t=b[6],k=t?t[2]:[],F=ShapeUtils.triangulateShape(p.map(q=>new Vector2(q[0],q[1])),[]),o=[];for(const f of F){const tr=f.map(i=>p[i]);if(!k.length){o.push([tr.map(q=>[q[0],q[1],0]),0]);continue}for(let i=2;i<k.length;i+=2){const a=i===2?-1e9:k[i-2],c=i===k.length-2?1e9:k[i];let P=tr.map(q=>[q[0],q[1],vDe(b,q[0],q[1])]);for(const[l,s]of[[a,1],[c,-1]]){const R=[];for(let j=0;j<P.length;j++){const u=P[j],w=P[(j+1)%P.length],du=(u[2]-l)*s,dw=(w[2]-l)*s;if(du>=0)R.push(u);if(du*dw<0){const q=du/(du-dw);R.push([u[0]+(w[0]-u[0])*q,u[1]+(w[1]-u[1])*q,l])}}P=R}if(P.length<3)continue;const s=(k[i+1]-k[i-1])/((k[i]-k[i-2])||.01);o.push([P.map(q=>[q[0],q[1],zProfil(k,q[2])]),s])}}return o}
// haut d'un mur : points [t,z] de 0 à 1 le long de l'arête
export function crete(b,i){const p=b[5],a=p[i],c=p[(i+1)%p.length],k=b[6]?b[6][2]:[];if(!k.length)return[[0,0],[1,0]];const va=vDe(b,...a),vc=vDe(b,...c),o=[[0,zProfil(k,va)]];if(Math.abs(vc-va)>.05){const l=[];for(let j=2;j<k.length-2;j+=2){const t=(k[j]-va)/(vc-va);if(t>.01&&t<.99)l.push([t,k[j+1]])}l.sort((u,w)=>u[0]-w[0]);o.push(...l)}o.push([1,zProfil(k,vc)]);return o}

// même bâtiment avec un profil allégé (lointain)
export function allege(b){const k=b[6]?b[6][2]:[];if(k.length<6)return b;const P=[];for(let i=0;i<k.length;i+=2)P.push([k[i],k[i+1]]);const f=(P,e)=>{const a=P[0],c=P[P.length-1];let m=0,j=0;for(let i=1;i<P.length-1;i++){const d=Math.abs(P[i][1]-a[1]-(c[1]-a[1])*(P[i][0]-a[0])/((c[0]-a[0])||1));if(d>m){m=d;j=i}}return m>e?[...f(P.slice(0,j+1),e).slice(0,-1),...f(P.slice(j),e)]:[a,c]},q=f(P,1.3),o=b.slice();o[6]=[b[6][0],b[6][1],q.flat(),b[6][3]];return o}
