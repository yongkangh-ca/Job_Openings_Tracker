# Notes for helpers

- Read `README.md` first. The website is only the `dashboard/` folder: plain scripts, no packages.
- Do not use JavaScript modules: browsers refuse them when the page is opened as a file.
- Every change must pass `Run tests.bat` (`tests/run-tests.ps1`). New tests go in `tests/test-*.js`,
  and each new test file needs a line in `tests/tests.html`.
- After a change to a reader, also run `tools/check-job-boards.ps1` (live check).
- A reader must throw an error when an answer looks wrong, never return an empty list.
- A new job board service must allow reading from a browser (CORS), and its address must be added
  to the Content-Security-Policy in `dashboard/index.html`.
- Text from job boards is untrusted. In `dashboard/dashboard.js` use `textContent` and `setLink`.
- Do not work around bot protection or CORS. Use `readSiliconHarbour` or the check-by-hand list.
- The page is public on Render. Do not add private data to it.
