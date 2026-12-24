// The companies on the dashboard, in the order they appear. README.md explains how to add one.
//
// reader:     the function in job-board-readers.js that understands this job board
// board:      the company's name or number on that job board
// careersUrl: the page behind the "Careers page" link
// keepOnly:   optional; an opening must contain this text pattern to be shown

const COMPANIES = [
  {
    name: 'Nasdaq Verafin',
    reader: readGreenhouse,
    board: 'nasdaq',
    careersUrl: 'https://job-boards.greenhouse.io/nasdaq?keyword=verafin',
    // Nasdaq lists jobs from all over the world. This keeps the ones for Verafin.
    keepOnly: /verafin|st\.? john'?s/i,
  },
  {
    name: 'CoLab Software',
    reader: readGreenhouse,
    board: 'colabsoftware',
    careersUrl: 'https://www.colabsoftware.com/careers',
  },
  {
    name: 'Verlo',
    reader: readAshby,
    board: 'verlo',
    careersUrl: 'https://jobs.ashbyhq.com/verlo',
  },
  {
    name: 'Spellbook',
    reader: readAshby,
    board: 'spellbook.com',
    careersUrl: 'https://spellbook.com/careers',
  },
  {
    name: 'SiftMed',
    reader: readCollage,
    board: 'siftmed',
    careersUrl: 'https://www.siftmed.ca/jobs',
  },
  {
    name: 'Enaimco',
    reader: readSiliconHarbour,
    board: 'Enaimco',
    careersUrl: 'https://enaimco.bamboohr.com/careers',
  },
  {
    name: 'HeyOrca',
    reader: readCollage,
    board: 'heyorca',
    careersUrl: 'https://www.heyorca.com/careers',
  },
  {
    name: 'Avalon Holographics',
    reader: readAdp,
    board: '384f5e8d-ce48-4dbd-8c5e-fd9601da7e77',
    careersUrl: 'https://avalonholographics.com/careers/',
  },
  {
    name: 'Kraken Robotics',
    reader: readSiliconHarbour,
    board: 'Kraken Robotics',
    careersUrl: 'https://www.krakenrobotics.com/careers/',
  },
  {
    name: 'Focus FS',
    reader: readSiliconHarbour,
    board: 'Focus FS',
    careersUrl: 'https://focusfs.com/careers',
  },
  {
    name: 'Vish',
    reader: readSiliconHarbour,
    board: 'Vish',
    careersUrl: 'https://getvish.com/careers/',
  },
  {
    name: 'Data Farms',
    reader: readSiliconHarbour,
    board: 'Data Farms',
    careersUrl: 'https://datafarms.ca/careers/',
  },
  {
    name: 'Compusult',
    reader: readSiliconHarbour,
    board: 'Compusult',
    careersUrl: 'https://www.compusult.com/careers',
  },
  {
    name: 'Genesis',
    reader: readSiliconHarbour,
    board: 'Genesis',
    careersUrl: 'https://www.genesiscentre.ca/careers',
  },
  {
    name: 'Digital Six Consulting',
    reader: readSiliconHarbour,
    board: 'Digital Six Consulting',
    careersUrl: 'https://digitalsixconsulting.com/current-opportunities/',
  },
  {
    name: 'PAL Aerospace / CarteNav',
    reader: readAdp,
    board: '06351502-0666-4c6f-9a0b-165c5faeab35',
    careersUrl: 'https://workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html?cid=06351502-0666-4c6f-9a0b-165c5faeab35&ccId=19000101_000001&lang=en_CA',
  },
  {
    name: 'Vision33',
    reader: readSiliconHarbour,
    board: 'Vision33',
    careersUrl: 'https://vision33.bamboohr.com/careers',
  },
  {
    name: 'Solace Power',
    reader: readCollage,
    board: 'solacepower',
    careersUrl: 'https://secure.collage.co/jobs/solacepower',
  },
  {
    name: 'trophi.ai',
    reader: readSiliconHarbour,
    board: 'trophi.ai',
    careersUrl: 'https://www.trophi.ai/company/careers/',
  },
  {
    name: 'Sequence Bio',
    reader: readSiliconHarbour,
    board: 'Sequence Bio',
    careersUrl: 'https://www.sequencebio.com/careers',
  },
  {
    name: 'BreatheSuite',
    reader: readSiliconHarbour,
    board: 'BreatheSuite',
    careersUrl: 'https://breathesuite.bamboohr.com/careers',
  },
  {
    name: 'ClearRisk',
    reader: readSiliconHarbour,
    board: 'ClearRisk',
    careersUrl: 'https://clearrisk.bamboohr.com/careers',
  },
  {
    name: 'Government of NL',
    reader: readSiliconHarbour,
    board: 'Government of Newfoundland and Labrador',
    careersUrl: 'https://www.hiring.gov.nl.ca/Competitions/Public',
  },
];

// No program can read the job lists of these companies, so the page only links to them.
const COMPANIES_TO_CHECK_BY_HAND = [
  { name: 'Mysa', careersUrl: 'https://getmysa.com/pages/careers' },
  { name: 'C-CORE', careersUrl: 'https://c-core.ca/working-at-c-core/' },
  { name: 'Rutter', careersUrl: 'https://rutter.ca/careers/' },
  { name: 'Virtual Marine', careersUrl: 'https://www.virtualmarine.ca/careers' },
  { name: 'Genoa Design', careersUrl: 'https://genoadesign.com/careers' },
  { name: 'Bluedrop', careersUrl: 'https://www.bluedrop.com/careers' },
];
