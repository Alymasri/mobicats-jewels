import oxipng, glob, sys, os
from concurrent.futures import ProcessPoolExecutor
files = sorted(glob.glob(sys.argv[1] + "/*.png"))
def run(f):
    oxipng.optimize(f, level=2)
    return f
with ProcessPoolExecutor(os.cpu_count() or 2) as ex:
    for i, f in enumerate(ex.map(run, files)):
        if i % 50 == 0: print(i, len(files), flush=True)
print("done", flush=True)
