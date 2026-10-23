import json
import os

def props(infilepath, outfilepath):

    if not os.path.exists(outfilepath):

        print(f"loading {infilepath}")

        uprops = []
        injson = json.load(open(infilepath))

        print("analyzing")

        for f in injson["features"]:

            for k in f['properties'].keys():
                if k not in uprops:
                    uprops.append(k)

        with open(outfilepath, 'w') as outfile:
            for p in uprops:
                outfile.write(f"{p}\n")

    else:
        print(f"skipping {infilepath}")

file_date = "2026_10_22"

wayfile = f"input/{file_date}_links.geojson"
intfile = f"input/{file_date}_nodes.geojson"
blockfile = f"input/{file_date}_context_blocks.geojson"

wayout = 'output/wayprops.txt'
intout = 'output/intprops.txt'
blockout = "output/blockprops.txt"

props(wayfile, wayout)
props(intfile, intout)
props(blockfile, blockout)
