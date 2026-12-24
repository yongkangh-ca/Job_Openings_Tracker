# Runs all tests in a hidden browser. They need no internet.
#
# Example:  powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1

$openPageScript = "$PSScriptRoot\..\tools\open-page-in-hidden-browser.ps1"

# Both pages are opened at the same time, because starting a browser is the slow part
$testsJob = Start-Job { & $args[0] $args[1] -Offline } -ArgumentList $openPageScript, "$PSScriptRoot\tests.html"
$pageJob = Start-Job { & $args[0] $args[1] -Offline } -ArgumentList $openPageScript, "$PSScriptRoot\..\dashboard\index.html"
$testsHtml = [string] (Receive-Job $testsJob -Wait -AutoRemoveJob)
$pageHtml = [string] (Receive-Job $pageJob -Wait -AutoRemoveJob)

$hasFailed = $false
function Write-Result([bool] $isPassed, [string] $testName) {
    if ($isPassed) { "PASS $testName" }
    else { "FAIL $testName"; $script:hasFailed = $true }
}

# 1. The tests of the scripts
$results = [Net.WebUtility]::HtmlDecode([regex]::Match($testsHtml, '(?s)<pre id="results">(.*?)</pre>').Groups[1].Value)
$results
Write-Result ($results -match 'Finished: [1-9]\d* tests, 0 failed') 'all script tests ran and passed'

# 2. The real page without internet: it must still show every company and explain the problem
$companyCount = [regex]::Matches((Get-Content "$PSScriptRoot\..\dashboard\companies.js" -Raw), '\breader: read').Count
$houseCount = [regex]::Matches($pageHtml, 'class="street-house"').Count
$errorCount = [regex]::Matches($pageHtml, '<p class="company-error">Cannot reach the job board').Count
Write-Result ($companyCount -gt 0 -and $houseCount -eq $companyCount) 'the page shows a house for every company'
Write-Result ($errorCount -eq $companyCount) 'without internet, every company shows a clear message'
Write-Result ($pageHtml -match 'Cannot read any job board') 'without internet, the top of the page says so'

# 3. Google Search Console looks for this file to check who owns the site
$googleFileName = 'google2997a1239b530d13.html'
$googleFileText = [string] (Get-Content "$PSScriptRoot\..\dashboard\$googleFileName" -Raw -ErrorAction SilentlyContinue)
Write-Result ($googleFileText.Trim() -eq "google-site-verification: $googleFileName") 'Google can check who owns the site'

if ($hasFailed) { 'SOME TESTS FAILED'; exit 1 }
'ALL TESTS PASSED'
