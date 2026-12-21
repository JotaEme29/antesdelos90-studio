"""Cuenta fotogramas oscuros sueltos (parpadeo) en una carpeta de fotogramas fNNNNN.jpg. Sale con error si hay alguno."""
import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + "/f*.jpg"))
m = [sum(Image.open(f).convert("L").reduce(20).getdata()) / (54 * 96) for f in fs]
bad = [fs[i] for i in range(1, len(m) - 1) if m[i] < min(m[i - 1], m[i + 1]) - 12]
print(f"{len(fs)} fotogramas, {len(bad)} oscuros sueltos", *bad[:20], sep="\n")
sys.exit(1 if bad else 0)
