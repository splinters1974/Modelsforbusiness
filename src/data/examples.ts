import solar from '../assets/examples/solar.png';
import energy from '../assets/examples/energy.png';
import revenue from '../assets/examples/revenue.png';
import pipeline from '../assets/examples/pipeline.png';
import commission from '../assets/examples/commission.png';

/**
 * Examples of tools built. The images are generated previews: on-screen text
 * may differ slightly from the working tools and all data shown is made up.
 * Never present these as client case studies or as exact calculation records.
 */
export const examples = [
  {
    id: 'solar',
    tone: 'sand',
    name: 'UK Solar Calculator',
    short: 'Solar calculator',
    image: solar,
    what: 'Estimates rooftop solar size, savings and payback from a postcode, roof dimensions and electricity price, with buy-outright and power purchase agreement options.',
    decision: 'Which roofs are worth a survey, and should we buy or sign a PPA?',
    built: ['Inputs grouped in plain steps', 'Live savings and payback', '25-year cash position chart'],
    alt: 'Preview of a commercial solar calculator: roof size, location and energy use inputs on the left, estimated yearly saving, payback in years and a 25-year net position bar chart on the right.',
  },
  {
    id: 'energy',
    tone: 'sky',
    name: 'Energy analysis',
    short: 'Energy analysis',
    image: energy,
    what: 'Turns a year of half-hourly meter data into consumption, cost, base load and peak demand, and shows how much a site uses when it should be shut.',
    decision: 'Where is this site wasting energy, and what should we fix first?',
    built: ['Reads a meter data file in the browser', 'Measured and estimated figures labelled', 'Site summary PDF and Excel export'],
    alt: 'Preview of an energy analysis dashboard for a sample site with made-up data: tiles for annual electricity, cost, peak half-hour and base load, and a ring chart splitting energy into base load and open hours.',
  },
  {
    id: 'revenue',
    tone: 'mint',
    name: 'Revenue dashboard',
    short: 'Revenue dashboard',
    image: revenue,
    what: 'Holds a locked annual plan by area and quarter, lets the team enter achieved revenue as the year runs, and shows each area against plan.',
    decision: 'Are we ahead or behind plan, and in which part of the business?',
    built: ['Plan locked, actuals editable', 'Quarter and area views', 'CSV and print-ready output'],
    alt: 'Preview of a 2027 revenue dashboard: budget and contracted plan tiles, quarterly performance bars against plan, and performance by sector.',
  },
  {
    id: 'pipeline',
    tone: 'slate',
    name: 'Pipeline analysis',
    short: 'Pipeline analysis',
    image: pipeline,
    what: 'Loads a CRM opportunity export privately in the browser, maps the columns, checks data quality and gives one view of this year and next year by salesperson and stage.',
    decision: 'Is there enough real pipeline behind the forecast?',
    built: ['CRM export mapped in seconds', 'Data quality checks before analysis', 'Filters by person, region and stage'],
    alt: 'Preview of a pipeline analysis tool: a file drop area for a CRM export, column mapping drop-downs, filters and a data quality summary of rows parsed and skipped.',
  },
  {
    id: 'commission',
    tone: 'clay',
    name: 'Commission calculator',
    short: 'Commission calculator',
    image: commission,
    what: 'Works out the commission allowance to build into a project\'s costs from the contract value and approved gross margin.',
    decision: 'How much commission should we price into this project?',
    built: ['Two inputs, one clear answer', 'Assumptions stated beside the result', 'Copy the figure straight into a cost plan'],
    alt: 'Preview of a project commission calculator: project value and approved gross margin inputs with a slider, and the total project commission shown on the right.',
  },
];

export const EXAMPLE_NOTE =
  'Illustrative previews of tools we have built. All data shown is made up, and on-screen text may differ slightly from the working tools.';
