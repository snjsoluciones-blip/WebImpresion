# En iPhone no se podía escribir el código de la sala: el body tiene user-select:none y el campo #onCode no lo habilitaba.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
viejo = "#onCode{font:inherit;"
if "#onCode{font:inherit;-webkit-user-select:text" in s: print('ya estaba'); sys.exit()
assert s.count(viejo) == 1, '#onCode no encontrado'
s = s.replace(viejo, "#onCode{font:inherit;-webkit-user-select:text;user-select:text;font-size:16px;", 1)
open(p, 'w', encoding='utf-8').write(s); print('ok codigo')
