import sys, re
p = sys.argv[1]
s = open(p, encoding="utf-8").read()

a = s.index("/* Tung Tung Tung Sahur")
b = s.index("function animSahur")
nuevo = r"""/* Personaje secreto propio de SNJ: el Carretel, un carretel de filamento con patitas y llave inglesa */
function makeSahur(){ const g=grp(scene), r={g,sig:null,custom:true,blink:2}; dyn.push(g);
  const PL='#2b2c33', FI='#ff7a1a', FD='#d9600c', DK='#1d1209';
  r.hip=grp(g,0,0.44,0);
  r.legs=[-1,1].map(s=>{ const p=grp(r.hip,s*0.17,0.02,0); capsule(p,PL,0.06,0.3,0,-0.19,0); rb(p,'#ff7a1a',0.16,0.09,0.28,0.035,0,-0.395,0.06,null,true); return p; });
  r.body=grp(r.hip);
  cyl(r.body,PL,0.46,0.46,0.09,0,0.045,0); cyl(r.body,PL,0.46,0.46,0.09,0,1.47,0);
  cyl(r.body,FI,0.37,0.37,1.34,0,0.76,0);
  for(let i=0;i<9;i++) cyl(r.body,FD,0.375,0.375,0.018,0,0.14+i*0.15,0);
  cyl(r.body,'#111216',0.12,0.12,0.02,0,1.52,0);
  r.eyes=[-1,1].map(s=>{ const e=grp(r.body,s*0.15,1.02,0.34); add(e,G.sph,M(DK),0,0,-0.004,0.148,0.13,0.05); add(e,G.sph,M('#ffffff'),0,0,0.012,0.13,0.112,0.05); add(e,G.sph,M('#1a0f08'),0,0,0.045,0.058,0.052,0.03); add(e,G.sph,M('#ffffff'),0.02,0.018,0.07,0.015,0.013,0.008); return e; });
  [-1,1].forEach(s=>{ const b=rb(r.body,DK,0.17,0.03,0.04,0.012,s*0.15,1.2,0.37); b.rotation.z=-s*0.15; });
  rb(r.body,DK,0.2,0.035,0.03,0.014,0,0.76,0.37);
  r.arms=[-1,1].map(s=>{ const p=grp(r.body,s*0.42,0.98,0); capsule(p,PL,0.045,0.44,0,-0.24,0); sph(p,'#ff7a1a',0.075,0,-0.5,0); return p; });
  function llave(par){ const w=grp(par); cyl(w,'#9aa1ab',0.03,0.03,0.62,0,0.31,0,{metalness:0.3,roughness:0.4}); const h=grp(w,0,0.66,0); box(h,'#9aa1ab',0.2,0.09,0.06,0,0,0); box(h,'#9aa1ab',0.06,0.12,0.06,-0.07,0.08,0); box(h,'#9aa1ab',0.06,0.12,0.06,0.07,0.08,0); return w; }
  r.bat=grp(r.arms[1],0,-0.52,0); r.bat.rotation.set(0.35,0,-2.5); llave(r.bat);
  r.batBack=grp(r.body,0.05,0.5,-0.42); r.batBack.rotation.z=0.5; llave(r.batBack); r.batBack.visible=false;
  r.body.scale.set(0.85,1.1,0.85); r.legs.forEach(p=>{p.scale.y=1.5;}); r.hipY=0.66; r.arms.forEach(p=>{p.scale.y=1.2;}); r.stack=grp(g,0,1.0,0.56); r.bag=grp(g); g.scale.setScalar(1.15); return r; }
"""
s = s[:a] + nuevo + s[b:]

s = s.replace('id="pickB" type="button">Tung Tung Sahur</button>', 'id="pickB" type="button">Carretel</button>')
s = s.replace("'¡TUNG TUNG TUNG SAHUR!'", "'¡MODO CARRETEL!'")

left = re.findall(r"(?i)tung", s)
print("tung restantes:", len(left))
open(p, "w", encoding="utf-8").write(s)
