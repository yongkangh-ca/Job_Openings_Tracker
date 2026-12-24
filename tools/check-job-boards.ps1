# Opens the real page with internet and prints what it found for each company.
#
# Use it after you add a company, or when the page shows an error.
# Example:  powershell -ExecutionPolicy Bypass -File tools\check-job-boards.ps1

$ErrorActionPreference = 'Stop'
$pageHtml = & "$PSScriptRoot\open-page-in-hidden-browser.ps1" "$PSScriptRoot\..\dashboard\index.html"

$companyPattern = '(?s)<h2>(?<name>[^<]+)</h2>\s*<p class="company-count">(?<count>[^<]*)</p>' +
    '.*?<p class="company-error"[^>]*>(?<error>[^<]*)</p>'
$companies = [regex]::Matches($pageHtml, $companyPattern)
$problemCount = 0
foreach ($company in $companies) {
    $problem = $company.Groups['error'].Value
    $count = $company.Groups['count'].Value
    if ($problem -or $count -eq 'Reading...') { $problemCount++ }
    "{0,-26} {1,-18} {2}" -f $company.Groups['name'].Value, $count, $problem
}
if ($companies.Count -eq 0) { 'The page shows no companies. Open it and press F12 to see the error.'; exit 1 }
"$($companies.Count - $problemCount) of $($companies.Count) companies work."
if ($problemCount -gt 0) { exit 1 }
