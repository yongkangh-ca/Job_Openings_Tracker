// Decides if an opening is a tech job, if a person in St. John's can do it, if it is new,
// and if it may be closed already.
//
// These are simple word rules, so they are sometimes wrong. The page always
// shows how many openings its filters hide, so nothing disappears silently.

const NEW_FOR_DAYS = 7;
// Silicon Harbour confirms openings daily; a few missed days can be a weekend or a small problem
const UNCONFIRMED_AFTER_DAYS = 3;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const TECH_WORDS = new RegExp(
  '\\b(software|developer|programmer|engineer|devops|cloud|firmware|fpga|data|machine learning' +
    '|ai|qa|tester|test automation|cyber\\w*|network|systems? admin\\w*|system|systems' +
    '|technical|technology support|computer|web|ux|ui|product designer|product manager' +
    '|information technology|it|architect|full[- ]stack|front[- ]?end|back[- ]?end|scala' +
    '|business analyst)\\b',
  'i',
);
// These titles can contain a tech word, but the job itself is something else
const NOT_TECH_WORDS = new RegExp(
  '\\b(sales|account executive|account director|business development|marketing|recruiter' +
    '|legal|counsel|mechanical|aircraft|flight|avionics|air combat|maintenance|strategy lead' +
    '|customer success|accountant)\\b',
  'i',
);
const LOCAL_WORDS = /\b(st\.? john'?s|saint john's|mount pearl|newfoundland|NL)\b/i;
const OPEN_TO_CANADA_WORDS = /\b(canada|north america)\b/i;

function isTechTitle(title) {
  return TECH_WORDS.test(title) && !NOT_TECH_WORDS.test(title);
}

// Some pages write "St. John's" with a curly apostrophe (U+2019)
function useStraightApostrophes(text) {
  return text.replaceAll('\u2019', "'");
}

// Returns 'local', 'remote', 'elsewhere' or 'unknown'
function findPlace(location) {
  const place = useStraightApostrophes(location).trim();
  if (['', 'flexible'].includes(place.toLowerCase())) return 'unknown';
  if (LOCAL_WORDS.test(place)) return 'local';
  if (/remote/i.test(place)) {
    // "US, Remote" or "Remote - Sydney" is not open to a person who lives in Canada
    const namesNoPlace = /^[ ,-]*remote[ ,-]*$/i.test(place);
    if (namesNoPlace || OPEN_TO_CANADA_WORDS.test(place)) return 'remote';
  }
  return 'elsewhere';
}

function isUnconfirmedDate(confirmedAt, now) {
  return confirmedAt !== null && now - confirmedAt > UNCONFIRMED_AFTER_DAYS * MILLISECONDS_PER_DAY;
}

function isNewDate(publishedAt, now) {
  return publishedAt !== null && now - publishedAt <= NEW_FOR_DAYS * MILLISECONDS_PER_DAY;
}
