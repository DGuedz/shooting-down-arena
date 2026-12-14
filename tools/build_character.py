"""Converte apenas a malha corporal CC0 em estudo de roupa totalmente fechado."""
import json
import math
from pathlib import Path
import argparse
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="Caminho do base.obj CC0 do MakeHuman")
source = parser.parse_args().source
vertices, faces = [], []
group = ""
for line in source.read_text().splitlines():
    parts = line.split()
    if not parts:
        continue
    if parts[0] == "v":
        x, y, z = map(float, parts[1:4])
        vertices.append([x * .108, (y + 8.1676) * .108, z * .108])
    elif parts[0] == "g":
        group = parts[1]
    elif parts[0] == "f" and group == "body":
        polygon = [int(v.split("/")[0])-1 for v in parts[1:]]
        for i in range(1,len(polygon)-1):
            faces.append([polygon[0],polygon[i],polygon[i+1]])
groups = {"skin":[], "cloth":[], "shoes":[]}
for face in faces:
    x,y,z = [sum(vertices[i][a] for i in face)/3 for a in range(3)]
    material = "cloth"
    if y > 1.49 or (abs(x) > .47 and y < 1.12):
        material = "skin"
    if y < .13:
        material = "shoes"
    groups[material].extend(face)
# Espessura da roupa com pregas leves, calculada antes da renderização.
for x in vertices:
    if .13 < x[1] < 1.49 and abs(x[0]) < .47:
        x[0] *= 1.1
        x[2] = x[2] * 1.15 + .006 * math.sin(x[1]*65)
used=sorted({i for g in groups.values() for i in g})
remap={old:new for new,old in enumerate(used)}
asset={"positions":[round(a,5) for i in used for a in vertices[i]],"groups":{k:[remap[i] for i in v] for k,v in groups.items()}}
out=Path(__file__).resolve().parents[1]/"assets/lobby-human.json"
out.write_text(json.dumps(asset,separators=(",",":")))
print(out.stat().st_size)
