// Fills the page (index.html) with the openings that refresh.js collects.
//
// All text goes in with textContent, never as HTML, because titles come from
// other websites and could contain code.

// When you come back to a tab with an older list, it is read again
const OLD_AFTER_MINUTES = 30;

// The painted wooden houses of Jellybean Row in St. John's. Each company keeps its color.
const HOUSE_COLORS = [
  '#d8392f', '#f2b42c', '#2b7fc2', '#3b9a62', '#e2688f', '#7a50a5', '#ec7b2d', '#17989b',
];
// The door takes the color of a house further down the street, so it never matches its wall
const DOOR_COLOR_STEP = 3;
// The street climbs and falls like the real ones: how high its hills are, and how long
const STREET_HILL_PIXELS = 34;
const HOUSES_PER_HILL = 13;

const element = (id) => document.getElementById(id);
const companiesShowingHidden = new Set();
const companyStates = makeCompanyStates(COMPANIES);
let isRefreshing = false;
let lastRefreshAt = null;

async function refreshPage() {
  if (isRefreshing) return;
  isRefreshing = true;
  // Draw after each company, so the fast job boards do not wait for the slow ones
  const refresh = refreshAll(companyStates, makeDownloader(), drawPage);
  // The refresh has started and set the progress back to zero, so show that now
  drawPage();
  await refresh;
  isRefreshing = false;
  lastRefreshAt = new Date();
  drawPage();
}

function refreshIfOld() {
  if (document.hidden || lastRefreshAt === null) return;
  const ageInMinutes = (Date.now() - lastRefreshAt) / 60_000;
  if (ageInMinutes > OLD_AFTER_MINUTES) refreshPage();
}

function describeRefresh() {
  if (isRefreshing) {
    const finishedCount = companyStates.filter((state) => state.isFinished).length;
    return `Reading the job boards: ${finishedCount} of ${companyStates.length}`;
  }
  if (companyStates.every((state) => state.error)) {
    return 'Cannot read any job board. Check your internet, then refresh.';
  }
  return `Updated ${lastRefreshAt.toLocaleString()}`;
}

function matchesFilters(opening) {
  const searchText = element('search-text').value.trim().toLowerCase();
  const place = element('place-filter').value;
  const searchedText = `${opening.title} ${opening.companyName} ${opening.location}`.toLowerCase();

  if (!searchedText.includes(searchText)) return false;
  if (element('new-filter').checked && !opening.isNew) return false;
  if (element('type-filter').value === 'tech' && !opening.isTech) return false;
  if (place === 'local') return opening.place === 'local';
  // An opening with an unknown place stays visible, so you can check it yourself
  if (place === 'reachable') return opening.place !== 'elsewhere';
  return true;
}

function drawPage() {
  element('refresh-state').textContent = describeRefresh();
  element('refresh-button').disabled = isRefreshing;

  const openings = companyStates.flatMap((state) => state.openings);
  const matchingOpenings = openings.filter(matchesFilters);
  const newCount = matchingOpenings.filter((opening) => opening.isNew).length;
  element('summary').textContent =
    `${matchingOpenings.length} matching openings, ${newCount} new this week. ` +
    `${openings.length} open in total.`;

  element('street').replaceChildren(...companyStates.map(makeStreetHouse));
  element('company-list').replaceChildren(...companyStates.map(makeCompanySection));
}

function makeHouse(index, litWindowCount) {
  const house = element('house-template').content.cloneNode(true).firstElementChild;
  const doorIndex = index + DOOR_COLOR_STEP;
  house.style.setProperty('--wall-color', HOUSE_COLORS[index % HOUSE_COLORS.length]);
  house.style.setProperty('--door-color', HOUSE_COLORS[doorIndex % HOUSE_COLORS.length]);

  const roofs = [...house.querySelectorAll('.roof')];
  roofs.forEach((roof, roofIndex) => {
    if (roofIndex !== index % roofs.length) roof.remove();
  });
  // A house has five windows, so more than five matching jobs look the same as five
  const windows = [...house.querySelectorAll('.window')];
  windows.slice(0, litWindowCount).forEach((pane) => pane.classList.add('lit'));
  return house;
}

function makeStreetHouse({ company, openings }, index) {
  const matchCount = openings.filter(matchesFilters).length;
  const link = document.createElement('a');
  link.className = 'street-house';
  link.href = `#company-${index}`;
  link.title = `${company.name}: ${matchCount} matching`;
  link.setAttribute('aria-label', link.title);

  const hillPosition = (index / HOUSES_PER_HILL) * 2 * Math.PI;
  const foundation = document.createElement('span');
  foundation.className = 'foundation';
  foundation.style.height = `${Math.round(((1 - Math.cos(hillPosition)) / 2) * STREET_HILL_PIXELS)}px`;
  link.append(makeHouse(index, matchCount), foundation);
  return link;
}

function makeCompanySection(state, index) {
  const { company, openings, error } = state;
  const section = element('company-template').content.cloneNode(true).firstElementChild;
  const find = (selector) => section.querySelector(selector);
  const matching = openings.filter(matchesFilters);
  const hidden = openings.filter((opening) => !matchesFilters(opening));
  const isShowingHidden = companiesShowingHidden.has(company.name);

  section.id = `company-${index}`;
  find('.company-house').append(makeHouse(index, matching.length));
  find('h2').textContent = company.name;
  find('.company-count').textContent = describeCount(state, matching.length);
  setLink(find('.careers-link'), company.careersUrl);
  find('.company-error').textContent = error;
  find('.company-error').hidden = !error;
  find('.company-source').hidden = company.reader !== readSiliconHarbour;

  const shownOpenings = isShowingHidden ? [...matching, ...hidden] : matching;
  find('.openings').append(...shownOpenings.map(makeOpeningItem));

  const showHiddenButton = find('.show-hidden');
  showHiddenButton.hidden = hidden.length === 0;
  showHiddenButton.textContent = isShowingHidden
    ? 'Hide the ones that do not match'
    : `Show ${hidden.length} that do not match the filters`;
  showHiddenButton.addEventListener('click', () => {
    toggleInSet(companiesShowingHidden, company.name);
    drawPage();
  });
  return section;
}

function describeCount({ openings, error, isFinished }, matchingCount) {
  if (openings.length > 0) return `${matchingCount} of ${openings.length} match`;
  if (error) return 'Could not be read';
  return isFinished ? 'No openings now' : 'Reading...';
}

function makeOpeningItem(opening) {
  const item = element('opening-template').content.cloneNode(true).firstElementChild;
  const find = (selector) => item.querySelector(selector);

  find('.opening-title').textContent = opening.title;
  setLink(find('.opening-title'), opening.url);
  find('.new-badge').hidden = !opening.isNew;
  find('.unconfirmed-badge').hidden = !opening.isUnconfirmed;
  find('.opening-details').textContent = describeOpening(opening);
  return item;
}

function describeOpening(opening) {
  const date = opening.publishedAt
    ? `${opening.dateWord} ${opening.publishedAt.toLocaleDateString()}`
    : '';
  const warning = opening.isUnconfirmed
    ? `Last confirmed ${opening.confirmedAt.toLocaleDateString()}, so the link goes to the careers page`
    : '';
  return [opening.location || 'Place not given', opening.department, date, warning]
    .filter(Boolean)
    .join(' \u00b7 ');
}

function makeCheckByHandGroup([groupName, companies]) {
  const heading = document.createElement('h3');
  heading.textContent = groupName;
  const list = document.createElement('ul');
  list.append(...companies.map(makeCheckByHandItem));
  const group = document.createElement('div');
  group.append(heading, list);
  return group;
}

function makeCheckByHandItem(company) {
  const link = document.createElement('a');
  link.textContent = company.name;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  setLink(link, company.careersUrl);
  const item = document.createElement('li');
  item.append(link);
  return item;
}

// Only allow web addresses: a "javascript:" link from a job board could run code here
function setLink(link, url) {
  if (/^https?:\/\//i.test(url)) link.href = url;
}

function toggleInSet(set, value) {
  if (!set.delete(value)) set.add(value);
}

function startPage() {
  element('check-by-hand').replaceChildren(
    ...Object.entries(COMPANIES_TO_CHECK_BY_HAND).map(makeCheckByHandGroup),
  );
  element('filters').addEventListener('input', drawPage);
  element('filters').addEventListener('submit', (event) => event.preventDefault());
  element('refresh-button').addEventListener('click', refreshPage);
  document.addEventListener('visibilitychange', refreshIfOld);
  refreshPage();
}

startPage();
