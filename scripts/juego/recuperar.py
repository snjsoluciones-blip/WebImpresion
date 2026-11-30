# Link para recuperar un local perdido: ?recuperar=<código>. El código es JSON en base64url: {"local":1,"money":1298,"un":["amp1",...]}
# Solo agrega el local si no es el actual y si no tiene ya más mejoras guardadas. Se usa una vez y se borra de la dirección.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
viejo = "function load(){ try{ const j=JSON.parse(localStorage.getItem(KEY)); if(j&&j.un&&typeof j.money==='number') return j; }catch(e){} return null; }"
nuevo = ("function recuperarLocal(j){ try{ const q=new URLSearchParams(location.search).get('recuperar'); if(!q) return;"
 " history.replaceState(null,'',location.pathname);"
 " const d=JSON.parse(decodeURIComponent(escape(atob(q.replace(/-/g,'+').replace(/_/g,'/'))))); const n=Number(d.local);"
 " if(!n||!Array.isArray(d.un)) return; if(n===j.local){ if(Object.keys(j.un||{}).length>=d.un.length) return; j.money=Math.max(Number(j.money)||0,Number(d.money)||0); j.paid={}; d.un.forEach(k=>{ j.un[String(k)]=1; }); localStorage.setItem(KEY,JSON.stringify(j)); return; } j.locs=j.locs||{}; const cur=j.locs[n];"
 " if(cur&&Object.keys(cur.un||{}).length>=d.un.length) return; const f=fresh(n); f.money=Math.max(0,Number(d.money)||0);"
 " d.un.forEach(k=>{ f.un[String(k)]=1; }); j.locs[n]=f; localStorage.setItem(KEY,JSON.stringify(j)); }catch(e){} }\n"
 "function load(){ try{ const j=JSON.parse(localStorage.getItem(KEY)); if(j&&j.un&&typeof j.money==='number'){ recuperarLocal(j); return j; } }catch(e){} return null; }")
assert s.count(viejo) == 1, 'load no encontrada'
s = s.replace(viejo, nuevo)
open(p, 'w', encoding='utf-8').write(s); print('ok recuperar')
