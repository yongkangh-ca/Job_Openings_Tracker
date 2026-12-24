// Small helpers for the tests: test(), the checks, and a fake downloader.

const tests = [];

function test(name, run) {
  tests.push({ name, run });
}

function checkEqual(actual, expected, hint = '') {
  const [actualText, expectedText] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (actualText !== expectedText) {
    throw new Error(`${hint} expected ${expectedText} but got ${actualText}`);
  }
}

async function checkFails(promise) {
  const hasFailed = await promise.then(() => false, () => true);
  if (!hasFailed) throw new Error('expected an error, but there was none');
}

// Stands in for makeDownloader(). Each answer is used for the URLs that contain its key.
function makeFakeDownloader(answers) {
  const requestedUrls = [];
  const getText = async (url) => {
    requestedUrls.push(url);
    const urlPart = Object.keys(answers).find((part) => url.includes(part));
    if (urlPart === undefined) throw new DownloadError('Cannot reach the job board.');
    const answer = answers[urlPart];
    return typeof answer === 'string' ? answer : JSON.stringify(answer);
  };
  return { requestedUrls, getText, getJson: async (url) => JSON.parse(await getText(url)) };
}
