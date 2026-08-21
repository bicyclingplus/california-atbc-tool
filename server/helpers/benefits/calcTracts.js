import * as turf from "@turf/turf";
// import * as polyclip from "polyclip-ts"
import GeoJSONReader from 'jsts/org/locationtech/jts/io/GeoJSONReader.js'
import GeoJSONWriter from 'jsts/org/locationtech/jts/io/GeoJSONWriter.js'
import GeometryFactory from 'jsts/org/locationtech/jts/geom/GeometryFactory.js'
import UnaryUnionOp from 'jsts/org/locationtech/jts/operation/union/UnaryUnionOp.js'
import {
  MongoClient
} from 'mongodb';
import util from 'util';

const jsts_union = (geojson) => {
  const reader = new GeoJSONReader();
  const writer = new GeoJSONWriter();
  const factory = new GeometryFactory();
  const geometries = geojson.features.map(el => reader.read(el.geometry));
  const collection = factory.createGeometryCollection(geometries);
  const union = UnaryUnionOp.union(collection);
  const geometry = writer.write(union);
  return turf.feature(geometry);
};

const calc = async (
  userSegments,
  userIntersections,
  reach,
) => {
  const {
    selectedWays,
    selectedIntersections,
  } = reach;

  // create combined feature collection
  // with the four types of features
  // const features = turf.truncate(
  //   turf.featureCollection([
  //     ...selectedWays,
  //     ...selectedIntersections,
  //     ...userSegments,
  //     ...userIntersections,
  //   ]),
  //   {precision: 6}
  // );

  const features = turf.featureCollection([
    ...selectedWays,
    ...selectedIntersections,
    ...userSegments,
    ...userIntersections,
  ]);

  // polyclip.setPrecision(1e-13);

  // figure out which tracts intersect with the bike buffer
  let bike_buffer = turf.buffer(features, 1.00, {units: 'miles'});

  // console.log(util.inspect(features, { showHidden: true, depth: null, colors: true }));
  // process.exit();

  // console.log(JSON.stringify(bike_buffer));

  // the buffer will be a a polygon for each feature,
  // merge into a single polygon
  bike_buffer = jsts_union(bike_buffer);

  // console.log(JSON.stringify(bike_buffer));
  // process.exit();

  // query on the simpler geometry of the bounding box
  const bike_bbox = turf.bbox(bike_buffer);
  const bike_bbox_poly = turf.bboxPolygon(bike_bbox);

  let client;

  try {

    client = new MongoClient(process.env.MONGO_URI);

    const all_tracts = await client
      .db('bctool')
      .collection('tracts')
      .find({
        geometry: {
          "$geoIntersects": {
            "$geometry": bike_bbox_poly.geometry,
          }
        },
      })
      .toArray();

    // figure out which tracts are within the bike buffer
    const bike_tracts = [];

    for(const tract of all_tracts) {

      // const collection = turf.truncate(
      //   turf.featureCollection([tract, bike_buffer]),
      //   {precision: 6}
      // );

      const collection = turf.featureCollection([tract, bike_buffer]);

      if(turf.intersect(collection) !== null) {
        bike_tracts.push(tract);
      }
    }

    // since the walk buffer is smaller, just calculate which
    // bike tracts also intersect the walk buffer
    let walk_buffer = turf.buffer(features, 0.25, {units: 'miles'});
    walk_buffer = jsts_union(walk_buffer);

    const walk_tracts = [];

    for(const tract of bike_tracts) {

      // const collection = turf.truncate(
      //   turf.featureCollection([tract, walk_buffer]),
      //   {precision: 6}
      // );

      const collection = turf.featureCollection([tract, walk_buffer]);

      if(turf.intersect(collection) !== null) {
        walk_tracts.push(tract);
      }
    }

    return {
      bike: bike_tracts,
      walk: walk_tracts,
    }
  }
  finally {
    await client?.close();
  }
}

export default calc;
