import json
import os

file_date = "2026_10_22"

# LINKS
infilename = f'{file_date}_links.geojson'
infilepath = os.path.join('input', infilename)
geojson = json.load(open(infilepath))
print(json.dumps(geojson['features'][0]))
# exit()

# NODES
infilename = f'{file_date}_nodes.geojson'
infilepath = os.path.join('input', infilename)
geojson = json.load(open(infilepath))
print(json.dumps(geojson['features'][0]))
# exit()

# BLOCKS
infilename = f'{file_date}_context_blocks.geojson'
infilepath = os.path.join('input', infilename)
geojson = json.load(open(infilepath))
print(json.dumps(geojson['features'][0]))
