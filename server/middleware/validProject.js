import {
  MongoClient,
  ObjectId,
} from 'mongodb';

import calcReach from '../helpers/benefits/calcReach.js';

const validProject = async (req, res, next) => {
  let client;

  try {

    client = new MongoClient(process.env.MONGO_URI);

    const project = await client
      .db('bctool')
      .collection('projects')
      .findOne({
        '_id': new ObjectId(req.params.projectId),
      });

    if(!project) {
      return res.status(404).json({
        'message': 'Project not found',
      });
    }

    const reach = await calcReach(
      project.scope.segments,
      project.scope.intersections,
      project.scope.userSegments,
      project.scope.userIntersections,
    );

    project.scope.segments = reach.selectedWays;
    project.scope.intersections = reach.selectedIntersections;

    if(!req.locals) req.locals = {};
    req.locals.project = project;
    next();
  }
  catch (e) {

    if(e.name === 'BSONError') {
      return res.status(400).json({
        'message': 'Invalid project id',
      });
    }

    throw(e);
  }
  finally {
    await client?.close();
  }
}

export default validProject;
