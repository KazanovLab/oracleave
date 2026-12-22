import csv, json, os, glob, collections

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
SRC  = os.environ.get("PSM_DIR", os.path.join(os.path.dirname(SITE), "ProteaseSpecificityModels-main"))
OUT  = os.path.join(SITE, "data")

def write_js(path, var, obj):
    """The site loads its data with <script> tags so that it works from file:// URLs."""
    with open(path, "w") as fh:
        fh.write("window.%s=" % var)
        json.dump(obj, fh, separators=(",", ":"))
        fh.write(";\n")

CAT = {'A':'Aspartic','C':'Cysteine','G':'Glutamic','M':'Metallo','N':'Asparagine',
       'S':'Serine','T':'Threonine','P':'Mixed','U':'Unknown'}

# --- PWMs ---
POS = ["P3","P2","P1","P1'","P2'","P3'"]
AAS = list("ACDEFGHIKLMNPQRSTVWY")
pwms = {}
for f in sorted(glob.glob(os.path.join(SRC,"PWMs","*_PWM.txt"))):
    code = os.path.basename(f).split("_PWM.txt")[0]
    rows = list(csv.DictReader(open(f)))
    m = {r["AA"]: [round(float(r[p]),4) for p in POS] for r in rows}
    missing = [a for a in AAS if a not in m]
    if missing: print("WARN missing AA", code, missing)
    pwms[code] = [[m.get(a,[0]*6)[i] for a in AAS] for i in range(6)]  # [pos][aa]
write_js(os.path.join(OUT, "pwms.js"), "PWMDATA", {"positions":POS,"aas":AAS,"pwm":pwms})
print("PWMs:", len(pwms))

# --- Proteases ---
prot = collections.OrderedDict()
with open(os.path.join(SRC,"annotations","HomoSapiens_MEROPS_proteases.tsv")) as fh:
    for r in csv.DictReader(fh, delimiter="\t"):
        code, name = r["Code"].strip(), r["Name"].strip()
        if not code: continue
        e = prot.setdefault(code, {"code":code,"name":name,"uniprot":[],"genes":[]})
        u = (r.get("UniProt_ID") or "").strip()
        if u and u not in e["uniprot"]: e["uniprot"].append(u)
        g = (r.get("Ensembl_gene_ID") or "").strip()
        if g and g not in e["genes"]: e["genes"].append(g)

out = []
for code, e in prot.items():
    # MEROPS wraps species names in braces as italic markup; drop the braces.
    name = e["name"].replace("{", "").replace("}", "")
    if code == "S01.247": name += "/TMPRSS2"
    out.append({
        "code": code,
        "name": name,
        "type": CAT.get(code[0], "Unknown"),
        "pwm": code in pwms,
        "uniprot": e["uniprot"][:12],
        "n_uniprot": len(e["uniprot"]),
    })
out.sort(key=lambda x: x["code"])
write_js(os.path.join(OUT, "proteases.js"), "PROTEASES", out)
print("Proteases:", len(out), "with PWM:", sum(1 for p in out if p["pwm"]))
orphan = set(pwms) - set(prot)
print("PWMs without annotation:", sorted(orphan))
print("by type:", collections.Counter(p["type"] for p in out))
