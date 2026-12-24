// Downloads pages and JSON from job boards.
//
// Only job boards that allow it can be read from a browser. They say so with an
// answer header called CORS (a rule for which websites may read an answer).
// job-board-readers.js uses the downloader; tests replace it with a fake one.

const DOWNLOAD_TIMEOUT_SECONDS = 30;

// The message of this error is shown on the page
class DownloadError extends Error {}

async function downloadText(url) {
  let response;
  let text;
  try {
    // "no-cache" asks the job board if its answer changed, so the list is never old
    response = await fetch(url, {
      cache: 'no-cache',
      credentials: 'omit',
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_SECONDS * 1000),
    });
    text = await response.text();
  } catch {
    throw new DownloadError('Cannot reach the job board. Open the careers page, or refresh later.');
  }
  if (!response.ok) {
    throw new DownloadError(
      `The job board answered with error ${response.status}. Open the careers page instead.`,
    );
  }
  return text;
}

// Make one downloader for each refresh. It remembers its downloads, so the many
// companies that share Silicon Harbour cause only one request.
function makeDownloader() {
  const textsByUrl = new Map();
  const getText = (url) => {
    if (!textsByUrl.has(url)) textsByUrl.set(url, downloadText(url));
    return textsByUrl.get(url);
  };
  return { getText, getJson: async (url) => JSON.parse(await getText(url)) };
}
