import os
import csv
import json
import math

infiles = [
    {
        "filename": "2026_10_22_appendix_a_links.csv",
        "location_type": "roadway",
    },
    {
        "filename": "2026_10_22_appendix_a_nodes.csv",
        "location_type": "intersection",
    },
]

output = {}

functional_mapping = {
    "local road": "local",
    "minor road": "minor_road",
    "major road": "major_road",
}

for infile in infiles:

    location_type = infile["location_type"]

    with open(os.path.join('input', infile["filename"])) as infile:

        reader = csv.reader(infile)

        headers = next(reader)

        for r in reader:

            mode = r[0].lower()
            exposure_class = r[1].lower()
            functional_class = functional_mapping[r[2].lower()]
            urban_rural = r[3].lower()

            outcomes = {
                'crash': float(r[5]),
                'injury': float(r[6]),
                'death': float(r[7]),
            }

            # add row to the mapping
            if mode not in output:
                output[mode] = {}

                for outcome in outcomes:
                    output[mode][outcome] = {}

            for outcome in outcomes:
                if location_type not in output[mode][outcome]:
                    output[mode][outcome][location_type] = {}

                if exposure_class not in output[mode][outcome][location_type]:
                    output[mode][outcome][location_type][exposure_class] = {}

                if functional_class not in output[mode][outcome][location_type][exposure_class]:
                    output[mode][outcome][location_type][exposure_class][functional_class] = {}

                output[mode][outcome][location_type][exposure_class][functional_class][urban_rural] = outcomes[outcome]

# change mode name
output['bicycling'] = output['bike']
output['walking'] = output['walk']

del output['bike']
del output['walk']

json.dump(output, open(os.path.join('output', 'alpha_lookup.json'), 'w'))
