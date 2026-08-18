import {
	getProject,
	postProject,
	getProjectPDF,
} from '../controllers/projects.js';

import validInputs from '../middleware/validInputs.js';
import validProject from '../middleware/validProject.js';

export default (app) => {
	app.get('/api/projects/:projectId', validProject, getProject);
	app.get('/api/projects/pdf/:projectId', validProject, getProjectPDF);
	app.post('/api/projects', validInputs, postProject);
};
