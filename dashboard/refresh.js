// Reads all job boards at the same time and keeps the result for each company.
// dashboard.js starts it and draws the results.

// One state per company: its openings, and what went wrong if it could not be read
function makeCompanyStates(companies) {
  return companies.map((company) => ({ company, openings: [], error: '', isFinished: false }));
}

// Calls onCompanyFinished after each company. One broken job board never stops the others.
async function refreshAll(companyStates, downloader, onCompanyFinished) {
  for (const state of companyStates) state.isFinished = false;
  await Promise.all(
    companyStates.map(async (state) => {
      await refreshCompany(state, downloader);
      onCompanyFinished();
    }),
  );
}

async function refreshCompany(state, downloader) {
  try {
    const openings = await readOpenings(state.company, downloader);
    state.openings = sortNewestFirst(openings.map((opening) => addLabels(opening, state.company)));
    state.error = '';
  } catch (error) {
    // The openings from an earlier refresh stay on the page
    console.warn(`Could not read ${state.company.name}:`, error);
    state.error =
      error instanceof DownloadError
        ? error.message
        : 'The job board changed its format. Open the careers page instead.';
  }
  state.isFinished = true;
}

function addLabels(opening, company, now = new Date()) {
  const isUnconfirmed = isUnconfirmedDate(opening.confirmedAt, now);
  return {
    ...opening,
    // The link of a closed job is often dead, but the careers page always tells the truth
    url: isUnconfirmed ? company.careersUrl : opening.url,
    isUnconfirmed,
    companyName: company.name,
    isTech: isTechTitle(opening.title),
    place: findPlace(opening.location),
    isNew: !isUnconfirmed && isNewDate(opening.publishedAt, now),
  };
}

// Openings without a date go to the end
function sortNewestFirst(openings) {
  return openings.toSorted((first, second) => (second.publishedAt ?? 0) - (first.publishedAt ?? 0));
}
