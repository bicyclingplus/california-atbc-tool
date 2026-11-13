import os
import csv
import json

inputpath = os.path.join(*[
    "../",
    "emissions",
    "input",
    "EMFAC_BCtool_format.csv"
])

counts = {}

with open(inputpath) as infile:
    reader = csv.reader(infile)
    headers = next(reader)
    for r in reader:

        cat = r[headers.index("Vehicle Category")]

        if cat != "LDA":
            continue

        county = r[headers.index("Region")]

        if county not in counts:
            counts[county] = {}


        year = r[headers.index("Calendar Year")]

        if year not in counts[county]:
            counts[county][year] = {
                "Gasoline": 0,
                "Diesel": 0,
                "Plug-in Hybrid": 0,
                "Total": 0,
            }

        fuel = r[headers.index("Fuel")]
        vmt = float(r[headers.index("Total VMT")])

        counts[county][year]["Total"] += vmt

        # skips ev and fcev
        # these are always zero, so not needed
        if fuel in counts[county][year]:
            counts[county][year][fuel] += vmt

lookup = {}

for county in counts:

    if county not in lookup:
        lookup[county] = {}

    for year in counts[county]:

        if year not in lookup[county]:
            lookup[county][year] = {}

        for fuel in counts[county][year]:
            if fuel == "Total":
                continue

            lookup[county][year][fuel] = (
                counts[county][year][fuel]
                /
                counts[county][year]["Total"]
            )


outputpath = os.path.join(*[
    "output",
    "fleet_makeup.json"
])

json.dump(lookup, open(outputpath, "w"))

