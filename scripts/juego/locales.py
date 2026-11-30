# Locales: las partidas viejas (de antes de la v37) que ya pasaron al local 2 o más no tenían guardados los locales anteriores,
# así que el botón para cambiar de local no aparecía. Ahora todos los locales del 1 al actual cuentan como abiertos
# (los que no tienen datos guardados arrancan de cero).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
viejo = "function localList(){ return Object.keys(S.locs||{}).map(Number).concat([S.local]).sort((a,b)=>a-b); }"
nuevo = "function localList(){ const a=Object.keys(S.locs||{}).map(Number); for(let i=1;i<=(S.local||1);i++) a.push(i); return Array.from(new Set(a)).sort((x,y)=>x-y); }"
assert s.count(viejo) == 1, 'localList no encontrada'
s = s.replace(viejo, nuevo)
open(p, 'w', encoding='utf-8').write(s); print('ok locales')
