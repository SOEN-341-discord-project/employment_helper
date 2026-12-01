# Contribution Log — Amer Abou Ahmad

## User Authentication and Profile Management

- Improved registration validation for names, emails, passwords, and account types.
- Added automatic session renewal so users can continue using protected pages when their login token expires.
- Updated the logout button to end the current session and clear the saved login information.
- Updated profile management so job seekers and recruiters can save their information before uploading a résumé.
- Added separate profile headings for recruiters and job seekers.
- Clarified that changing the profile’s contact email does not change the login email.
- Kept the existing résumé upload, replacement, viewing, and downloading functionality.
- Added clear comments to explain the new code.

## User Stories and Acceptance Tests

- Worked on functionality related to **US-01 — Account Registration**, **US-02 — User Login**, **US-03 — Profile Management**, and **US-04 — Resume Upload**.
- Added checks for valid registration, incorrect login details, session renewal, and logout.
- Tested saving profiles for both account types without a résumé.
- Tested résumé uploading, replacement, viewing, and downloading.
- Tested that users cannot edit another user’s profile or access their résumé.

## Automated Tests and CI

- Added 10 automated tests for authentication, profile management, résumé management, and browser session handling.
- Made the new tests compatible with the existing `npm test` command used by CI.
- Ran the complete test suite locally and verified that all 18 tests passed using simulated Supabase data.
- Checked the client and server JavaScript files for syntax errors.

## Time and Supporting Evidence

- Registration and session management — approximately 3 hours.
- Profile and résumé management updates — approximately 2 hours.
- Automated tests and verification — approximately 2 hours.
- Code comments and installation instructions — approximately 1 hour.
- Supporting files: `server/routes/auth.js`, `client/session.js`, `server/routes/profile.js`, and `tests/auth-profile.test.js`.

**Estimated total time — 8 hours.**

**NOTE:** These hours are estimates. Testing used simulated Supabase data; live Supabase checks are listed in the installation instructions.