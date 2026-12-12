import csv
import json

data = {}

with open("output/A191RD3A086NBEA.csv") as infile:
    reader = csv.reader(infile)
    headers = next(reader)
    for r in reader:
        year = int(r[headers.index("observation_date")].split("-")[0])
        deflator = float(r[headers.index("A191RD3A086NBEA")])

        data[year] = deflator

json.dump(data, open("output/gdp_deflator.json", "w"))
