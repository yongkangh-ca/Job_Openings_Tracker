# Opens a local page in a hidden browser, waits for its downloads, and returns its HTML.
#
# tests\run-tests.ps1 and tools\check-job-boards.ps1 use it. It needs Edge or Chrome;
# every Windows 11 computer has Edge.
#
# Example:  .\tools\open-page-in-hidden-browser.ps1 -PagePath .\dashboard\index.html -Offline

param(
    [Parameter(Mandatory = $true)] [string] $PagePath,
    # Without internet, so that a test never depends on the job boards
    [switch] $Offline
)

$TimeoutSeconds = 45
# The browser's own clock: how long the page may keep working before its HTML is saved
$PageTimeMilliseconds = 40000

$browserPath = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browserPath) { throw 'Edge or Chrome was not found. Install one of them, then try again.' }

$pageUrl = ([Uri] (Resolve-Path $PagePath).Path).AbsoluteUri
# An empty profile folder keeps this apart from the browser you are using
$workFolder = Join-Path $env:TEMP "job-openings-$([Guid]::NewGuid())"
$htmlFile = Join-Path $workFolder 'page.html'
New-Item -ItemType Directory $workFolder | Out-Null

$browserArguments = @(
    '--headless', '--disable-gpu', '--no-first-run', "--user-data-dir=`"$workFolder\profile`""
    "--virtual-time-budget=$PageTimeMilliseconds", '--dump-dom'
)
if ($Offline) { $browserArguments += '--host-resolver-rules="MAP * ~NOTFOUND"' }
$browserArguments += "`"$pageUrl`""

try {
    $browser = Start-Process $browserPath $browserArguments -PassThru -WindowStyle Hidden `
        -RedirectStandardOutput $htmlFile -RedirectStandardError "$workFolder\errors.txt"
    if (-not $browser.WaitForExit($TimeoutSeconds * 1000)) {
        taskkill /PID $browser.Id /T /F | Out-Null
        throw "The browser did not finish $PagePath in $TimeoutSeconds seconds. Try again."
    }
    Get-Content $htmlFile -Raw -Encoding UTF8
}
finally {
    Remove-Item $workFolder -Recurse -Force -ErrorAction SilentlyContinue
}
