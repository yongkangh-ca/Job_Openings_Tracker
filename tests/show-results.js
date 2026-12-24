// Runs all tests and writes the result on the page, where run-tests.ps1 reads it.

async function runTests() {
  const lines = [];
  let failedCount = 0;
  for (const { name, run } of tests) {
    try {
      await run();
      lines.push(`PASS ${name}`);
    } catch (error) {
      failedCount += 1;
      lines.push(`FAIL ${name}: ${error.message}`);
    }
  }
  lines.push(`Finished: ${tests.length} tests, ${failedCount} failed`);
  document.getElementById('results').textContent = lines.join('\n');
}

runTests();
