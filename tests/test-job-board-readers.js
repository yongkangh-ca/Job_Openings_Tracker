// Checks the readers with small copies of real job board answers.

const read = (reader, answers, settings = {}) =>
  readOpenings({ reader, board: 'acme', ...settings }, makeFakeDownloader(answers));

const makeGreenhouseJob = (title, place, content = '') => ({
  title,
  content,
  location: { name: place },
  absolute_url: 'https://example.com/job',
  first_published: '2026-12-06T10:00:00-05:00',
});

const makeAdpPage = (jobCount, totalNumber) => ({
  meta: { totalNumber },
  jobRequisitions: Array.from({ length: jobCount }, () => ({
    requisitionTitle: 'Developer',
    postDate: '2026-12-01T10:00:00',
    customFieldGroup: {
      stringFields: [{ nameCode: { codeValue: 'ExternalJobID' }, stringValue: '77' }],
    },
    requisitionLocations: [{ nameCode: { shortName: ' St. John&apos;s, NL, CA' } }, { nameCode: {} }],
  })),
});

const COLLAGE_PAGE = `
<div class="ATS"><div class="ATS-posting"><h1 class="ATS-department">Technology</h1><ul><li>
<a class="clearfix table" href="https://secure.collage.co/jobs/acme/7">
<div><div class="ATS-position-title">QA &amp; Test Developer</div></div>
<div><span class="jumbo ATS-commitment-and-location">Full Time<span class="ATS-bullet-point"></span>St.
John&#39;s, NL<span class="ATS-bullet-point"></span>Hybrid</span></div></a></li></ul></div></div>`;

test('the Verafin filter checks title, place and description', async () => {
  const jobs = [
    makeGreenhouseJob('Developer - Verafin', 'Toronto'),
    makeGreenhouseJob('Analyst', 'St. John\u2019s'),
    makeGreenhouseJob('Manager', 'Toronto', '&lt;p&gt;Join the Verafin team&lt;/p&gt;'),
    makeGreenhouseJob('Trader', 'New York'),
  ];
  const { keepOnly } = COMPANIES.find((company) => company.name === 'Nasdaq Verafin');
  const openings = await read(readGreenhouse, { 'boards/acme': { jobs } }, { keepOnly });
  checkEqual(openings.map((opening) => opening.title), ['Developer - Verafin', 'Analyst', 'Manager']);
});

test('Ashby skips unlisted jobs and marks remote ones', async () => {
  const job = { title: 'Dev', location: 'Canada', isRemote: true, jobUrl: 'https://x' };
  const answer = { jobs: [job, { ...job, isListed: false }] };
  const openings = await read(readAshby, { 'job-board/acme': answer });
  checkEqual(openings.map((opening) => opening.location), ['Canada, Remote']);
});

test('ADP reads every page', async () => {
  const answers = { '$skip=20': makeAdpPage(3, 23), '$skip=0': makeAdpPage(20, 23) };
  const openings = await read(readAdp, answers);
  checkEqual(openings.length, 23);
  checkEqual(openings[0].location, "St. John's, NL, CA");
  checkEqual(openings[0].url.includes('jobId=77'), true);
});

test('ADP gives an error when jobs are missing', () =>
  checkFails(read(readAdp, { '$skip=0': makeAdpPage(0, 5) })));

test('Collage reads title, place, department and link', async () => {
  const [opening] = await read(readCollage, { 'jobs/acme': COLLAGE_PAGE });
  checkEqual(
    [opening.title, opening.location, opening.department, opening.url],
    ['QA & Test Developer', "St. John's, NL, Hybrid", 'Technology', 'https://secure.collage.co/jobs/acme/7'],
  );
});

test('Collage gives an error when the page is something else', () =>
  checkFails(read(readCollage, { 'jobs/acme': '<html>Please wait</html>' })));

test('Silicon Harbour keeps only the asked company, from every page', async () => {
  const job = { title: 'Dev', companyName: 'acme', url: 'https://x', createdAt: '2026-12-01' };
  const answers = {
    'offset=100': { data: [job], pagination: { hasMore: false } },
    'offset=0': { data: [job, { ...job, companyName: 'other' }], pagination: { hasMore: true } },
  };
  const openings = await read(readSiliconHarbour, answers);
  checkEqual(openings.map((opening) => opening.dateWord), ['Listed', 'Listed']);
});

test('every company has a reader and a unique name', () => {
  checkEqual(COMPANIES.filter((company) => typeof company.reader !== 'function'), []);
  checkEqual(new Set(COMPANIES.map((company) => company.name)).size, COMPANIES.length);
});
