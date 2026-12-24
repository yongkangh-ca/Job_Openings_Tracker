// Checks the word rules for tech jobs, places and dates, with titles from real job boards.

test('tech titles are found', () => {
  const titles = [
    'Software Developer', 'Senior Full Stack Software Developer -FedRAMP', 'DevOps Engineer',
    'FPGA Designer', 'Member of Technical Staff', 'IT Network Administrator',
    'Software Development Student',
  ];
  for (const title of titles) checkEqual(isTechTitle(title), true, title);
});

test('other titles are not tech', () => {
  const titles = [
    'Business Development Representative', 'Sales Engineer', 'Legal Counsel',
    'Aircraft Maintenance Engineers - Flight Line', 'Stores Clerk',
  ];
  for (const title of titles) checkEqual(isTechTitle(title), false, title);
});

test('places are sorted into groups', () => {
  const expectedPlaces = {
    "St. John's, NL": 'local', 'St. John\u2019s': 'local', 'Halifax, NS, CA; St. Johns, NL, CA': 'local',
    'Mount Pearl, NL': 'local', 'North America, Remote': 'remote', 'Canada and US Remote': 'remote',
    Remote: 'remote', 'US, Remote': 'elsewhere', 'Remote - Sydney': 'elsewhere',
    Toronto: 'elsewhere', '': 'unknown', Flexible: 'unknown',
  };
  for (const [location, place] of Object.entries(expectedPlaces)) {
    checkEqual(findPlace(location), place, location);
  }
});

test('an opening is new for seven days, and never without a date', () => {
  const now = new Date('2026-12-22T00:00:00Z');
  checkEqual(isNewDate(new Date('2026-12-16T00:00:00Z'), now), true);
  checkEqual(isNewDate(new Date('2026-12-14T00:00:00Z'), now), false);
  checkEqual(isNewDate(null, now), false);
});

test('an opening is unconfirmed after three days, but not when nobody gives a date', () => {
  const now = new Date('2026-12-24T00:00:00Z');
  checkEqual(isUnconfirmedDate(new Date('2026-12-14T00:00:00Z'), now), true);
  checkEqual(isUnconfirmedDate(new Date('2026-12-23T00:00:00Z'), now), false);
  checkEqual(isUnconfirmedDate(null, now), false);
});
