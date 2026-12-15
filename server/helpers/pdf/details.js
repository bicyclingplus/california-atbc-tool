import {
  moneyFmt,
  addHeading1,
  doTable,
  numFmt,
} from './common.js';

const mapProjectType = {
  infrastructure: 'Infrastructure',
  'non-infrastructure': 'Non-Infrastructure',
  both: 'Infrastructure and Non-Infrastructure',
};

const mapProjectSubType = {
  'pedestrian-only': 'Pedestrian Only',
  'bike-only': 'Bicyclist Only',
  both: 'Pedestrian and Bicyclist',
};

const mapTransitType = {
  hubs: 'Connections to major transit hub(s)',
  stops: 'Connections to transit stops',
  none: 'No transit connections',
};

const safetyTable = (doc, project) => {
  const headers = [
    "Mode",
    "Outcome",
    "Location",
    "Outcomes",
    "Years",
  ];

  const modes = [
    "bicycling",
    "walking",
  ];

  const outcomes = [
    "crash",
    "injury",
    "death",
  ];

  const locations = [
    "intersection",
    "roadway",
  ];

  const data = [headers];

  const modeMap = {
    "bicycling": "Bike",
    "walking": "Pedestrian",
  };

  const outcomeMap = {
    "crash": "Crashes",
    "injury": "Injuries",
    "death": "Deaths",
  };

  const locationMap = {
    "intersection": "Intersections",
    "roadway": "Roadways",
  };

  for(const mode of modes) {
    for(const outcome of outcomes) {
      for(const location of locations) {
        data.push([
          modeMap[mode],
          outcomeMap[outcome],
          locationMap[location],
          numFmt(project.details.safety[mode][outcome][location]),
          numFmt(project.details.safety[mode].years[location]),
        ]);
      }
    }
  }

  doc.fontSize(8);
  doTable(doc, data);
  doc.fontSize(12);
};

const details = (doc, project) => {

  const name_text = project.details.name || 'Not Provided';
  const developer_text = project.details.developer || 'Not Provided';
  const cost_text = project.details.cost > 0
    ?
    moneyFmt(project.details.cost)
    :
    'Not Provided';

  const timeframe_text_suffix = project.details.timeframe > 1 ? 'years' : 'year';
  const timeframe_text = `${project.details.timeframe} ${timeframe_text_suffix}`;
  const type_text = mapProjectType[project.details.type];
  const sub_type_text = mapProjectSubType[project.details.subtype];
  const transit_type = mapTransitType[project.details.transit];

  addHeading1(doc, "Project Details", false);

  doc.text(`Project ID: ${project["_id"]}`);
  doc.text(`Project Created: ${project.details.date}`);

  doc.text(`Project County: ${project.details.county}`);
  doc.text(`Project Name: ${name_text}`);
  doc.text(`Project Developer: ${developer_text}`);
  doc.text(`Project Cost: ${cost_text}`);
  doc.text(`Cost Estimate Year: ${project.details.costYear}`);
  doc.text(`Project Time Frame: ${timeframe_text}`);
  doc.text(`Expected Opening Year: ${project.details.year}`);
  doc.text(`Project Type: ${type_text}`);

  if(project.details.type !== 'non-infrastructure') {
    doc.text(`Active Travel Type: ${sub_type_text}`);
    doc.text(`Transit Type: ${transit_type}`);
    doc.text('Safety:');
    safetyTable(doc, project);
  }

};

export default details;
