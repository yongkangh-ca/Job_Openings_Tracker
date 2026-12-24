// Turns each kind of job board into one common list of openings.
//
// Many companies rent their job board from the same few services, so one reader
// per service covers many companies. companies.js says which reader a company
// uses. refresh.js calls readOpenings().
//
// A reader must throw an error when the answer looks wrong. If it returned an
// empty list instead, the page would say that the company has no openings.

const ADP_JOBS_PER_PAGE = 20;
const ADP_API_URL =
  'https://workforcenow.adp.com/mascsr/default/careercenter/public/events/staffing/v1/job-requisitions';
const ADP_PAGE_URL =
  'https://workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html';
// ADP uses this same value for the main career page of every company
const ADP_CAREER_CENTER_ID = '19000101_000001';
const SILICON_HARBOUR_JOBS_PER_PAGE = 100;

async function readOpenings(company, downloader) {
  const openings = await company.reader(company.board, downloader);
  if (!company.keepOnly) return openings;
  return openings.filter((opening) => {
    const searchedText = `${opening.title} ${opening.location} ${opening.description}`;
    return company.keepOnly.test(useStraightApostrophes(searchedText));
  });
}

// Gives every opening the same shape. Only title and url must be there.
function makeOpening(details) {
  const { title, url, location, department, date, dateWord, description, confirmedDate } = details;
  if (!title || !url) throw new Error('An opening has no title or no link.');
  return {
    title: cleanText(title),
    url,
    location: cleanText(location),
    department: cleanText(department),
    publishedAt: parseDate(date),
    dateWord: dateWord ?? 'Posted',
    description: cleanText(description),
    // Only for second-hand openings: when the job list last saw it on the company's own site
    confirmedAt: parseDate(confirmedDate),
  };
}

// Decode HTML codes like &apos; and remove extra spaces.
// DOMParser only reads the text: it never runs code that is inside it.
function cleanText(text) {
  const page = new DOMParser().parseFromString(text ?? '', 'text/html');
  return page.documentElement.textContent.replace(/\s+/g, ' ').trim();
}

function parseDate(dateText) {
  const date = new Date(dateText ?? '');
  return Number.isNaN(date.getTime()) ? null : date;
}

function addRemoteWord(location, isRemote) {
  if (!isRemote || /remote/i.test(location ?? '')) return location;
  return location ? `${location}, Remote` : 'Remote';
}

async function readGreenhouse(board, downloader) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`;
  const { jobs } = await downloader.getJson(url);
  return jobs.map((job) =>
    makeOpening({
      title: job.title,
      url: job.absolute_url,
      location: job.location.name,
      department: (job.departments ?? []).map((department) => department.name).join(', '),
      date: job.first_published,
      description: job.content,
    }),
  );
}

async function readAshby(board, downloader) {
  const { jobs } = await downloader.getJson(`https://api.ashbyhq.com/posting-api/job-board/${board}`);
  return jobs
    .filter((job) => job.isListed !== false)
    .map((job) => {
      const otherPlaces = (job.secondaryLocations ?? []).map((place) => place.location);
      const places = [job.location, ...otherPlaces].filter(Boolean).join('; ');
      return makeOpening({
        title: job.title,
        url: job.jobUrl,
        location: addRemoteWord(places, job.isRemote),
        department: job.department,
        date: job.publishedAt,
      });
    });
}

// ADP sends 20 jobs at a time, so ask for the next page until we have them all
async function readAdp(board, downloader) {
  const jobs = [];
  let totalJobs = null;
  while (totalJobs === null || jobs.length < totalJobs) {
    const query =
      `cid=${board}&ccId=${ADP_CAREER_CENTER_ID}&lang=en_CA&locale=en_CA` +
      `&$top=${ADP_JOBS_PER_PAGE}&$skip=${jobs.length}`;
    const page = await downloader.getJson(`${ADP_API_URL}?${query}`);
    totalJobs = page.meta.totalNumber;
    if (typeof totalJobs !== 'number') throw new Error('ADP did not say how many jobs it has.');
    if (page.jobRequisitions.length === 0 && jobs.length < totalJobs) {
      throw new Error('ADP sent fewer jobs than it promised.');
    }
    jobs.push(...page.jobRequisitions);
  }
  return jobs.map((job) => makeAdpOpening(job, board));
}

function makeAdpOpening(job, board) {
  const idField = job.customFieldGroup.stringFields.find(
    (field) => field.nameCode.codeValue === 'ExternalJobID',
  );
  const places = (job.requisitionLocations ?? []).map((place) => place.nameCode?.shortName?.trim());
  return makeOpening({
    title: job.requisitionTitle,
    url:
      `${ADP_PAGE_URL}?cid=${board}&ccId=${ADP_CAREER_CENTER_ID}` +
      `&jobId=${encodeURIComponent(idField.stringValue)}&lang=en_CA&selectedMenuKey=CurrentOpenings`,
    location: places.filter(Boolean).join('; '),
    date: job.postDate,
  });
}

async function readCollage(board, downloader) {
  const { positions } = await downloader.getJson(`https://api.collage.co/v1/positions/${board}`);
  return positions.map((position) =>
    makeOpening({
      title: position.title,
      url: position.hostedUrl,
      location: position.location,
      department: position.department,
      date: position.createdDate,
      dateWord: 'Listed',
    }),
  );
}

// Rippling repeats a job for each of its places, so put those together again
async function readRippling(board, downloader) {
  const jobs = await downloader.getJson(
    `https://api.rippling.com/platform/api/ats/v1/board/${board}/jobs`,
  );
  const jobsById = Map.groupBy(jobs, (job) => job.uuid);
  return [...jobsById.values()].map((sameJobs) =>
    makeOpening({
      title: sameJobs[0].name,
      url: sameJobs[0].url,
      location: sameJobs.map((job) => job.workLocation?.label).filter(Boolean).join('; '),
      department: sameJobs[0].department?.label,
    }),
  );
}

// Teamtailor career sites have an RSS feed (a list of news in XML). The board is the site's address.
async function readTeamtailor(siteUrl, downloader) {
  const feedText = await downloader.getText(`${siteUrl}/jobs.rss`);
  const feed = new DOMParser().parseFromString(feedText, 'application/xml');
  if (!feed.querySelector('rss > channel')) throw new Error('This is not a Teamtailor job feed.');
  return [...feed.querySelectorAll('item')].map((item) => {
    const readTag = (parent, tag) => parent.getElementsByTagNameNS('*', tag)[0]?.textContent.trim();
    const places = [...item.getElementsByTagNameNS('*', 'location')].map((place) =>
      [readTag(place, 'city'), readTag(place, 'country')].filter(Boolean).join(', '),
    );
    return makeOpening({
      title: readTag(item, 'title'),
      url: readTag(item, 'link'),
      location: addRemoteWord(places.join('; '), readTag(item, 'remoteStatus') === 'fully'),
      department: readTag(item, 'department'),
      date: readTag(item, 'pubDate'),
    });
  });
}

// Silicon Harbour is a community list of tech jobs in St. John's. We use it for
// companies whose own job board cannot be read from a browser.
async function readSiliconHarbour(companyName, downloader) {
  const openings = [];
  let offset = 0;
  let hasMore = true;
  while (hasMore) {
    const page = await downloader.getJson(
      `https://siliconharbour.dev/api/jobs?limit=${SILICON_HARBOUR_JOBS_PER_PAGE}&offset=${offset}`,
    );
    const companyJobs = page.data.filter((job) => job.companyName === companyName);
    openings.push(...companyJobs.map(makeSiliconHarbourOpening));
    offset += SILICON_HARBOUR_JOBS_PER_PAGE;
    hasMore = page.pagination.hasMore;
  }
  return openings;
}

function makeSiliconHarbourOpening(job) {
  return makeOpening({
    title: job.title,
    url: job.url || job.detailUrl,
    location: addRemoteWord(job.location, /^remote$/i.test(job.workplaceType ?? '')),
    department: job.department,
    // Without a posting date, use the day Silicon Harbour found the job
    date: job.postedAt || job.createdAt,
    dateWord: job.postedAt ? 'Posted' : 'Listed',
    // Silicon Harbour checks every company daily. This date stops when its check of a company fails.
    confirmedDate: job.updatedAt,
  });
}
