import os
import csv
import json

input_file = 'gbd_switrs_safety_by_age_sex.csv'
output_file = 'bike_ped_burden.json'

data = {}
transformed = {}

# load csv to dictionary
with open(os.path.join('input', input_file)) as infile:
    reader = csv.reader(infile)
    headers = next(reader)

    for r in reader:

        cause = r[headers.index('cause')]
        age = r[headers.index('age')]
        sex = r[headers.index('sex')]
        measure = r[headers.index('measure')]
        val = float(r[headers.index('val')])

        if cause not in data:
            data[cause] = {}

        if age not in data[cause]:
            data[cause][age] = {}

        if sex not in data[cause][age]:
            data[cause][age][sex] = {}

        data[cause][age][sex][measure] = val

# precalculate lookup dictionary for backend
for cause in data:
    for age in data[cause]:
        for sex in data[cause][age]:

            if cause not in transformed:
                transformed[cause] = {}

            if age not in transformed[cause]:
                transformed[cause][age] = {}

            ylds_key = "YLDs (Years Lived with Disability)"
            ylds = data[cause][age][sex][ylds_key]

            # assume incidence of zero if a row did not exist
            # for a paticular cause/age/sex
            try:
                incidence = data[cause][age][sex]["Incidence"]
            except KeyError:
                incidence = 0

            # default to zero in the case of division by zero
            yld_per_case = ylds / incidence if incidence > 0 else 0

            w_sam = data[cause][age][sex]["w_sam"]

            transformed[cause][age][sex] = {
                'yld_per_case': yld_per_case,
                'w_sam': w_sam
            }

# json.dump(transformed, open(os.path.join('output', output_file), 'w'))

totals = {}

for cause in transformed:

    total = 0

    for age in transformed[cause]:
        for sex in transformed[cause][age]:

            w_sam = transformed[cause][age][sex]["w_sam"]
            yld_per_case = transformed[cause][age][sex]["yld_per_case"]

            total += w_sam * yld_per_case

    totals[cause] = total


print("const MODE_SHARE_YLD_PER_INJURY = {")
print(f"    bike: {totals["Cyclist road injuries"]},")
print(f"    walk: {totals["Pedestrian road injuries"]},")
print("};")

