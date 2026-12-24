# Roadmap

What changed, when, and why. Newest first.

---

### 2026-12-24 19:43 · Add the file that proves the owner to Google

- **What:** `dashboard/google2997a1239b530d13.html`, and a test that it stays there.
- **Why:** The user wants to ask Google to list the page, and Google Search Console first checks
  who owns the site.

### 2026-12-24 19:33 · Let search engines list the page

- **What:** `dashboard/index.html` no longer says "noindex", and has a description for search results.
- **Why:** The page is a public showcase now, so the user wants people to find it.

### 2026-12-24 18:34 · Add more employers around St. John's

- **What:** 7 more companies are read live (30 in total): NordSpace, Celtx, GroundControl, Trudell
  Medical, Intact, NetBenefit and Aker Solutions. New readers: `readRippling` and `readTeamtailor`.
  Kraken Robotics now comes from its own job board. `readCollage` uses Collage's JSON, which has dates.
  44 more employers, like Global Maritime, are links in groups at the end of the page.
- **Why:** The user missed many companies, for example Global Maritime. About 250 company sites were
  checked. Most of the others use job boards that a browser may not read (HiBob, Workday, BambooHR).
- **Also fixed:** the link to Bluedrop was dead, and no careers page was found, so it is gone.

### 2026-12-24 18:25 · Mark jobs that may be closed and check for dead links

- **What:** An opening from Silicon Harbour that was not confirmed for over 3 days now says
  "May be closed" and links to the company's careers page (`dashboard/refresh.js`,
  `dashboard/opening-labels.js`). `tools/check-job-boards.ps1` also tests every link on the page.
- **Why:** The user found a dead link: Genesis had removed its job, but Silicon Harbour still listed
  it. Its daily check of Genesis and Kraken Robotics had stopped on 2026-12-14.
- **Why not hide them:** at least one of the Kraken Robotics jobs was still open on its own site.

### 2026-12-24 18:10 · Show the live page and screenshots in the README

- **What:** `README.md` starts with the address of the live page and two screenshots (`docs/`).
- **Why:** The project is public now, as a showcase, so visitors should see at once what it does.
  Before it became public, the Git history was started again with one commit.

### 2026-12-22 22:24 · Make it a plain website without a server program

- **What:** The Python program is gone. The scripts in `dashboard/` now read the job boards from the
  visitor's browser. `companies.js` replaces `config/companies.json`, and `render.yaml` describes a
  static site. Tests run in a hidden Edge or Chrome (`tests/run-tests.ps1`), and
  `tools/check-job-boards.ps1` checks the live page.
- **Why:** The user wanted a site with only a frontend. It opens with a double-click, and on Render
  it never sleeps.
- **What was lost:** BambooHR does not allow reading from a browser, so Enaimco, Vision33, trophi.ai,
  Sequence Bio, BreatheSuite and ClearRisk now come from Silicon Harbour, which can be incomplete.

### 2026-12-22 22:16 · Show only jobs and links, and make it ready for Render

- **What:** The application status, the notes and the saved file are gone.
  `tracker/openings_store.py` became `tracker/current_openings.py`, which keeps openings in memory.
  A visit starts a refresh when the list is over 30 minutes old; there is no timer any more.
  New `render.yaml` describes a free Render service, and `launch_dashboard.py` uses Render's port.
- **Why:** The user only wants the job list and the links, and wants to put the page on Render.
  A free service there loses its files and sleeps, and without private data it needs no login.
- **What was lost:** jobs without a date (BambooHR and Collage) are never marked as new, because
  that needed a saved history. A job that a company removes is gone at once.

### 2026-12-22 21:33 · Draw the dashboard as Jellybean Row and add an icon

- **What:** The page top is now a picture: Signal Hill, Cabot Tower, the harbour, and a street where
  each house is a company and lit windows show its matching jobs. Clicking a house goes to that
  company. The dark setting shows the same scene at night. Files: `dashboard/` (new `icon.svg` and
  `fonts/`), and `tracker/dashboard_server.py` serves the new files. A new test checks that every
  file the page uses is served.
- **Why:** The user found the first look too stiff and asked for something more artistic, and an icon.
- **Left out on purpose:** the font is kept in the project, so the page still loads nothing from
  other websites.

### 2026-12-22 21:26 · Add a dashboard for job openings in St. John's

- **What:** First version. `config/companies.json` lists 23 companies. `tracker/` reads their job
  boards every 30 minutes, remembers openings, and serves the page in `dashboard/` on this
  computer only. Tests are in `tests/`, a live check is `tools/check_job_boards.py`.
- **Why:** The user wants to see the live openings of good tech companies in St. John's, above all
  Verafin and CoLab, and get applications ready.
- **Left out on purpose:** company sites that block programs are not forced. They come from
  Silicon Harbour (a local job list) or are links to check by hand. Nasdaq's old Workday board is
  not used: Verafin's careers page now points to Greenhouse.
