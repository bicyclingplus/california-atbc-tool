import csv
import json
import os

input_file = 'PM25_ITHIM_full_interpolated_2020_2050.csv'
output_file = 'air_quality_monetary.json'

data = {}

METRIC_TONS_PER_SHORT_TON = 0.9071847;

with open(os.path.join('input', input_file)) as infile:
	reader = csv.reader(infile)
	headers = next(reader)
	for r in reader:
		year = r[headers.index('year')]
		rate = float(r[headers.index('pm25_mortality_per_ton')])

		# source data is in short tons
		# tool uses metric tons
		# x deaths      1 short ton           x deaths
		# ---------   * ------------------  = ------------
		# 1 short ton   0.90... metric ton    1 metric ton
		rate = rate / METRIC_TONS_PER_SHORT_TON

		data[year] = rate

json.dump(data, open(os.path.join('output', output_file), 'w'))
