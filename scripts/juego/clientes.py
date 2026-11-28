# Clientes: A) van a donde hay stock  B) cada cliente puede tener un gusto (piloto=trofeos, arquitecto=maquetas, otros al azar)
import sys, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
a = s.index('function spawnCustomer(){'); b = s.index('  const wish=', a)
s = s[:a] + """function spawnCustomer(){
  const shelves=shelfIds();
  const r=Math.random(); let look=r<0.08?specialLook('piloto'):r<0.16?specialLook('arq'):randomLook();
  const vip=!look.custom&&Math.random()<0.08; if(vip) look={model:'female-c',size:1.06,gait:1.1,vip:true};
  // Gusto del cliente: el piloto busca trofeos, el arquitecto maquetas y a la mitad del resto le encanta algo
  const hay=it=>shelves.some(id=>OBJ[id].item===it);
  let fav=r<0.08?(hay('dorado')&&Math.random()<0.5?'dorado':'trofeo'):r<0.16?'maqueta':(Math.random()<0.5&&shelves.length?OBJ[rnd(shelves)].item:null);
  if(fav&&!hay(fav)) fav=null;
  const crowd=id=>customers.filter(c=>c.state==='shop'&&c.wish.slice(c.wi).some(w=>w.sh===OBJ[id])).length;
  const dm=id=>(DEMAND[id]||0)-Math.min.apply(null,shelves.map(k=>DEMAND[k]||0));
  // Stock: el estante lleno atrae, el vacío casi no
  const stock=id=>{ const o=OBJ[id]; return o.count>0?1.2+1.6*Math.min(1,o.count/Math.max(1,o.cap)):-1.4; };
  const sc={}; shelves.forEach(id=>{ sc[id]=crowd(id)*2+dm(id)*0.9-stock(id)-(fav&&OBJ[id].item===fav?3:0)+Math.random()*0.8; });
  const pick=shelves.slice().sort((a,b)=>sc[a]-sc[b]).slice(0,Math.random()<0.45&&shelves.length>1?2:1).sort((a,b)=>crowd(a)-crowd(b));
  pick.forEach(id=>{DEMAND[id]=(DEMAND[id]||0)+1;});
""" + s[b:]
# quitar las líneas viejas de look y vip (ya se calculan arriba)
c = s.index('function spawnCustomer(){'); d = s.index('function updateCustomers(')
blk = s[c:d]
viejo_look = "  const r=Math.random(); let look=r<0.08?specialLook('piloto'):r<0.16?specialLook('arq'):randomLook();\n  const vip=!look.custom&&Math.random()<0.08; if(vip) look={model:'female-c',size:1.06,gait:1.1,vip:true};\n"
assert blk.count(viejo_look) == 2, blk.count(viejo_look)
i = blk.rindex(viejo_look); blk = blk[:i] + blk[i+len(viejo_look):]
blk = blk.replace("look,vip};", "look,vip,fav};", 1)
m = re.search(r"  if\(Math\.random\(\)<0\.3\) setTimeout\(\(\)=>\{ if\(cu\.state==='shop'\) say\(cu,vip\?'Estoy apurado':('[^']*'\+ITEMS\[wish\[0\]\.sh\.item\]\.name\+'\?')\); \},1500\);", blk)
assert m, 'linea say'
blk = blk[:m.start()] + ("  const frase=fav?(r<0.08?'Vengo por un trofeo':r<0.16?'Busco una maqueta':'Me encantan los '+ITEMS[fav].name):" + m.group(1) + ";\n"
  "  if(Math.random()<(fav?0.6:0.3)) setTimeout(()=>{ if(cu.state==='shop') say(cu,vip?'Estoy apurado':frase); },1500);") + blk[m.end():]
assert 'look,vip,fav}' in blk
s = s[:c] + blk + s[d:]
# Estante vacío: se cambia al de su gusto o al que tenga más stock (antes era uno al azar)
v = "c.wish[c.wi]={sh:rnd(alt),n:Math.max(1,w.n),slot:-1,sw:1};"
assert s.count(v) == 1
s = s.replace(v, "alt.sort((a,b)=>((b.item===c.fav?99:0)+b.count)-((a.item===c.fav?99:0)+a.count)); c.wish[c.wi]={sh:alt[0],n:Math.max(1,w.n),slot:-1,sw:1};")
open(p, 'w', encoding='utf-8').write(s); print('ok')
