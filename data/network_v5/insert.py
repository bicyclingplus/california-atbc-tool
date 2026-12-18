import ijson
import json
import os
from pymongo import MongoClient, IndexModel, GEOSPHERE

file_date = "2026_10_22"

client = MongoClient("mongodb://bctool:phev@localhost:27017")
dbname = client['bctool']

print('Starting ways')

goodprops = [
    "edge_uid",
    "source",
    "target",
    "functional",
    "bicycle_exposure_class",
    "pedestrian_exposure_class",
    "pred_bike_vol",
    "pred_ped_vol",
    "urban",
    # "length_ft",
    # "infra_type",
]

collection_name = dbname['ways']
collection_name.drop_indexes()
collection_name.delete_many({})

print('truncated')

way_files = [
    f"{file_date}_links.geojson",
]

batch_size = 1e6

for file in way_files:

    batch = []

    with open(os.path.join('input', file), "rb") as f:
        for feature in ijson.items(f, "features.item", use_float=True):

            newprops = {}
            for p in feature['properties']:
                if p in goodprops:
                    newprops[p] = feature['properties'][p]
            feature['properties'] = newprops

            batch.append(feature)

            if len(batch) == batch_size:
                print(f"Inserting {len(batch)}")
                collection_name.insert_many(batch)
                batch = []

        print(f"Inserting {len(batch)}")
        collection_name.insert_many(batch)

indexes = [
    IndexModel([('geometry', GEOSPHERE)]),
    IndexModel('properties.edge_uid', unique=True),
    IndexModel('properties.source'),
    IndexModel('properties.target'),
]

collection_name.create_indexes(indexes)

print('Starting intersections')

goodprops = [
    "node_id",
    "functional",
    "bicycle_exposure_class",
    "pedestrian_exposure_class",
    "pred_bike_vol",
    "pred_ped_vol",
    "legs",
    "urban",
    # "infra_type",
]

collection_name = dbname['intersections']
collection_name.drop_indexes()
collection_name.delete_many({})

print('truncated')

intersection_files = [
    f'{file_date}_nodes.geojson',
]

batch_size = 1e6

for file in intersection_files:

    batch = []

    with open(os.path.join('input', file), "rb") as f:
        for feature in ijson.items(f, "features.item", use_float=True):

            newprops = {}
            for p in feature['properties']:
                if p in goodprops:
                    newprops[p] = feature['properties'][p]
            feature['properties'] = newprops

            batch.append(feature)

            if len(batch) == batch_size:
                print(f"Inserting {len(batch)}")
                collection_name.insert_many(batch)
                batch = []

        print(f"Inserting {len(batch)}")
        collection_name.insert_many(batch)

indexes = [
    IndexModel([('geometry', GEOSPHERE)]),
    IndexModel('properties.node_id', unique=True),
]

collection_name.create_indexes(indexes)

print('Starting blocks')

goodprops = [
    "pred_bike_vol_newpath",
    "pred_ped_vol_newpath",
    "alpha_bike_link_crash",
    "alpha_bike_link_injury",
    "alpha_bike_link_death",
    "alpha_bike_int3_crash",
    "alpha_bike_int3_injury",
    "alpha_bike_int3_death",
    "alpha_bike_int4_crash",
    "alpha_bike_int4_injury",
    "alpha_bike_int4_death",
    "alpha_ped_link_crash",
    "alpha_ped_link_injury",
    "alpha_ped_link_death",
    "alpha_ped_int3_crash",
    "alpha_ped_int3_injury",
    "alpha_ped_int3_death",
    "alpha_ped_int4_crash",
    "alpha_ped_int4_injury",
    "alpha_ped_int4_death",
]

collection_name = dbname['blocks']
collection_name.drop_indexes()
collection_name.delete_many({})

print('truncated')

blocks_files = [
    f"{file_date}_context_blocks.geojson",
]

batch_size = 1e4

for file in blocks_files:

    batch = []

    with open(os.path.join('input', file), "rb") as f:
        for feature in ijson.items(f, "features.item", use_float=True):

            newprops = {}
            for p in feature['properties']:
                if p in goodprops:
                    newprops[p] = feature['properties'][p]
            feature['properties'] = newprops

            batch.append(feature)

            if len(batch) == batch_size:
                print(f"Inserting {len(batch)}")
                collection_name.insert_many(batch)
                batch = []

        print(f"Inserting {len(batch)}")
        collection_name.insert_many(batch)


indexes = [
    IndexModel([('geometry', GEOSPHERE)]),
]

collection_name.create_indexes(indexes)
