import os
import csv
import json

date = "2026_10_22"

output = {
    "roadway": {},
    "intersection": {},
}

functional_mapping = {
    "local road": "local",
    "minor road": "minor_road",
    "major road": "major_road",
}

with open(os.path.join("input", f"{date}_appendix_a_links.csv")) as infile:
    reader = csv.reader(infile)
    headers = next(reader)

    for r in reader:

        mode = r[0].lower()
        urban = r[3].lower()
        functional = functional_mapping[r[2].lower()]
        exposure = r[1].lower()

        outcomes = {
            "crash": float(r[5]),
            "injury": float(r[6]),
            "death": float(r[7]),
        }

        o = output["roadway"]

        if mode not in o:
            o[mode] = {}

        if urban not in o[mode]:
            o[mode][urban] = {}

        if functional not in o[mode][urban]:
            o[mode][urban][functional] = {}

        o[mode][urban][functional][exposure] = outcomes

with open(os.path.join("input", f"{date}_appendix_a_nodes.csv")) as infile:
    reader = csv.reader(infile)
    headers = next(reader)

    for r in reader:

        mode = r[0].lower()
        legs = r[4].lower()
        urban = r[3].lower()
        functional = functional_mapping[r[2].lower()]
        exposure = r[1].lower()

        outcomes = {
            "crash": float(r[6]),
            "injury": float(r[7]),
            "death": float(r[8]),
        }

        o = output["intersection"]

        if mode not in o:
            o[mode] = {}

        if legs not in o[mode]:
            o[mode][legs] = {}

        if urban not in o[mode][legs]:
            o[mode][legs][urban] = {}

        if functional not in o[mode][legs][urban]:
            o[mode][legs][urban][functional] = {}

        o[mode][legs][urban][functional][exposure] = outcomes

json.dump(output, open(os.path.join('output', 'alpha_lookup.json'), 'w'))
