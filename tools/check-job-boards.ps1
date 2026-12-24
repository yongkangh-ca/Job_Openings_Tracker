# Opens the real page with internet, prints what it found for each company, and tests the links.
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

# Test every link on the page. Some sites refuse programs (403, 406, 429) but work for people,
# so only a page that is gone, or a site that does not answer, counts as a dead link.
$urls = [regex]::Matches($pageHtml, 'href="(https?://[^"]+)"') |
    ForEach-Object { [Net.WebUtility]::HtmlDecode($_.Groups[1].Value) } | Sort-Object -Unique
$curlConfigFile = Join-Path $env:TEMP "job-links-$([Guid]::NewGuid()).txt"
try {
    $urls | ForEach-Object { "url = `"$_`""; 'output = "NUL"' } | Set-Content $curlConfigFile -Encoding ASCII
    # curl.exe is part of Windows 11. It writes "404 https://..." for each link.
    $answers = @(curl.exe --silent --location --parallel --max-time 20 --user-agent 'Mozilla/5.0' `
        --write-out '%{http_code} %{url}\n' --config $curlConfigFile)
}
finally { Remove-Item $curlConfigFile -ErrorAction SilentlyContinue }
$deadLinks = @($answers | Where-Object { $_ -match '^(404|410|000) ' })
$deadLinks | ForEach-Object { "DEAD LINK $_" }
"$($answers.Count - $deadLinks.Count) of $(@($urls).Count) links work or refuse programs."
if ($problemCount -gt 0 -or $deadLinks.Count -gt 0 -or $answers.Count -ne @($urls).Count) { exit 1 }
