# St. John's tech jobs

One page with the live job openings of 30 tech companies in St. John's, NL, and links to apply.

It also links to the careers pages of 44 more employers in the area.

**Open it: https://st-johns-tech-jobs.onrender.com**

![The page by day: a street of colorful houses below Signal Hill](docs/screenshot-day.png)

The street is Jellybean Row, the painted wooden houses of St. John's. Each house is a company, and
its lit windows show how many of its jobs match the filters. With a dark system setting, night falls:

![The same page at night, with lights in the windows](docs/screenshot-night.png)

It is a plain website (HTML, CSS and JavaScript). There is no server program and nothing to install:
your browser reads the public job boards itself.

## Use it

Open the address above, or double-click `dashboard/index.html` on your computer. The page reads all job boards each time you
open it, when you click **Refresh now**, and when you come back to a tab older than 30 minutes.

- By default you see tech jobs in NL, or remote jobs open to Canada. These are simple word
  rules (`dashboard/opening-labels.js`) and can be wrong. Each company shows how many jobs are hidden.
- "New" means posted in the last 7 days. Rippling (Kraken Robotics) gives no date, so its jobs are never new.
- **May be closed** means that Silicon Harbour has not confirmed the job for over 3 days. Its link
  then goes to the company's careers page, because the page of a closed job is often gone.
- The street at the top is Jellybean Row: each house is a company, and each lit window is a
  matching job (five at most). The dark setting of Windows turns it into a night scene.

## Put it on Render

1. On https://dashboard.render.com choose **New**, then **Blueprint**, and pick this repository.
   Render reads `render.yaml` and makes a free static site.
2. Click **Apply**, and open the address that Render shows.

A static site never sleeps. Anyone with the address can see it; it holds only public job openings.

## Where the openings come from

| Reader in `dashboard/companies.js` | Source |
|---|---|
| `readGreenhouse`, `readAshby`, `readAdp`, `readCollage`, `readRippling`, `readTeamtailor` | The company's own official job board |
| `readSiliconHarbour` | siliconharbour.dev, a local job list. It can be late or incomplete |

A browser may only read a job board that allows it. BambooHR does not (checked in December 2026),
so companies that use it, like Enaimco, come from Silicon Harbour.
Nasdaq Verafin uses Nasdaq's Greenhouse board. The old Workday board is nearly empty.

## Add a company

1. Open its careers page and click a job. The address shows the service, for example
   `job-boards.greenhouse.io/colabsoftware` means `readGreenhouse` with board `colabsoftware`.
   For ADP, the board is the `cid` value. For Silicon Harbour, it is the exact company name there.
2. Add it to `dashboard/companies.js`. If no reader fits, add its link to
   `COMPANIES_TO_CHECK_BY_HAND` in the same file.
3. Run `tools/check-job-boards.ps1`.

## Tools and tests

- `Run tests.bat` runs all tests in a hidden browser (Edge or Chrome). No internet needed.
- `powershell -ExecutionPolicy Bypass -File tools\check-job-boards.ps1` opens the real page,
  prints what it found for each company, and reports dead links.
- `tools/open-page-in-hidden-browser.ps1` is the helper that both of them use.
- Git runs all tests before each commit. Turn this on once per copy of the project:
  `git config core.hooksPath .githooks`

`dashboard/google2997a1239b530d13.html` proves to Google Search Console who owns the site. Do not delete it.

The title font is Caprasimo, free under the license in `dashboard/fonts/OFL.txt`.
