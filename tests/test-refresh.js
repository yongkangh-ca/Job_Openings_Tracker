// Checks what happens when all companies are read together.

const ACME = { name: 'Acme', reader: readAshby, board: 'acme' };
const OTHER = { name: 'Other', reader: readAshby, board: 'other' };
const makeAshbyJob = (title, publishedAt) => ({ title, publishedAt, jobUrl: 'https://x' });

test('newest openings come first and undated ones last', async () => {
  const states = makeCompanyStates([ACME]);
  const jobs = [
    makeAshbyJob('No date'),
    makeAshbyJob('August', '2026-08-01T10:00:00Z'),
    makeAshbyJob('December', '2026-12-20T10:00:00Z'),
  ];
  await refreshAll(states, makeFakeDownloader({ acme: { jobs } }), () => {});
  checkEqual(states[0].openings.map((opening) => opening.title), ['December', 'August', 'No date']);
});

test('a broken job board keeps its old openings and does not stop the others', async () => {
  const states = makeCompanyStates([ACME, OTHER]);
  const answer = { jobs: [makeAshbyJob('Developer')] };
  await refreshAll(states, makeFakeDownloader({ acme: answer, other: answer }), () => {});
  let finishedCount = 0;
  await refreshAll(states, makeFakeDownloader({ other: { jobs: [] } }), () => { finishedCount += 1; });
  checkEqual(states.map((state) => state.openings.length), [1, 0]);
  checkEqual(states.map((state) => state.error), ['Cannot reach the job board.', '']);
  checkEqual(finishedCount, 2);
});

test('an answer in a new format gives a message, not an empty list', async () => {
  const states = makeCompanyStates([ACME]);
  await refreshAll(states, makeFakeDownloader({ acme: { positions: [] } }), () => {});
  checkEqual(states[0].error.includes('changed its format'), true);
});

test('an opening that nobody confirmed lately links to the careers page', async () => {
  const company = {
    name: 'Acme', reader: readSiliconHarbour, board: 'Acme', careersUrl: 'https://acme/careers',
  };
  const job = { title: 'Dev', companyName: 'Acme', url: 'https://acme/job' };
  const data = [
    { ...job, updatedAt: '2020-01-01T00:00:00Z' },
    { ...job, updatedAt: new Date().toISOString() },
  ];
  const states = makeCompanyStates([company]);
  const answers = { siliconharbour: { data, pagination: { hasMore: false } } };
  await refreshAll(states, makeFakeDownloader(answers), () => {});
  checkEqual(states[0].openings.map((opening) => opening.isUnconfirmed), [true, false]);
  checkEqual(
    states[0].openings.map((opening) => opening.url),
    ['https://acme/careers', 'https://acme/job'],
  );
});
