"""Regenerate with python3 _tools/rail.py mtr_lines_and_stations.csv mtr_lines_fares.csv"""
import csv,json,sys
from collections import defaultdict
from pathlib import Path

def rows(file):
    with open(file,encoding="utf-8-sig") as source:
        yield from list(csv.reader(source))[1:]

stops={"RAC":["Racecourse","馬場"]}
ids={"70":"RAC"}
paths=defaultdict(list)
for line,direction,code,id_,cn,en,sequence in rows(sys.argv[1]):
    if not code: continue
    stops[code]=[en,cn]
    ids[id_]=code
    if direction=="DT": paths[line].append(code)
paths["LMC"]=["LMC","SHS"]
paths["LHP"]=["LHP","TKO"]
paths["RAC"]=["RAC","SHT"]
destinations="KAT TAK UNI WKS TSY SUN TUC HAH CEN HOK".split()
fares=defaultdict(dict)
for _,src,_,dest,price,*rest in rows(sys.argv[2]):
    if ids[dest] in destinations:
        fares[ids[src]][ids[dest]]=float(price)
assert all(len(fares[k])==len(destinations) for k in stops if k not in ("AIR","AWE"))
with Path("rail-data.js").open("w") as out:
    print("// MTR Corporation open data, 29 Dec 2026. Adult Octopus fares in HKD.", file=out)
    for name,data in [("stations",stops),("paths",paths),("fares",fares)]:
        print("export const",name,"=",json.dumps(data,ensure_ascii=False,indent=1).replace("\n  "," ").replace("\n ]","]").replace("\n }","}"),";",file=out)
