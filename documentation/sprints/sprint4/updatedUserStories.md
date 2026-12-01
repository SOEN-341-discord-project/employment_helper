# User Stories

## AI-Generated User Stories

### US-01 — Account Registration

As a new user, I want to register as a job seeker or recruiter so that I can access the features for my account type.

**Tasks:**

- Task 1.01: Provide a choice between Job seeker and Recruiter.
- Task 1.02: Validate the name, email, password, and account type.
- Task 1.03: Register the account through Supabase Auth.
- Task 1.04: Display registration feedback and email confirmation instructions when required.

**Acceptance Tests:**

- AT-01.01: Registration succeeds with valid details for both account types. **Passed.**
- AT-01.02: Invalid registration details and unsupported account types are rejected. **Passed.**

### US-02 — User Login

As a registered user, I want to log in securely and maintain my session so that I can access my account and its information.

**Tasks:**

- Task 2.01: Verify login details through Supabase Auth.
- Task 2.02: Reject incorrect login details.
- Task 2.03: Save the session tokens and expiry for the current tab.
- Task 2.04: Renew the session when the access token expires.
- Task 2.05: Return the user to login when session renewal is rejected.
- Task 2.06: Clear saved login information and end session renewal when the user logs out.
- Task 2.07: Require authentication for protected requests.

**Acceptance Tests:**

- AT-02.01: Correct login details allow access, and a valid session renews without requiring another login. **Passed.**
- AT-02.02: Incorrect login details are rejected, logout clears saved tokens, and unauthenticated requests and renewal after logout are rejected. **Passed.**

### US-03 — Profile Management

As a job seeker or recruiter, I want to manage my personal and professional information so that my profile stays up to date.

**Tasks:**

- Task 3.01: Load the logged-in user's profile.
- Task 3.02: Allow users to edit their name, contact email, skills, location, and work preferences.
- Task 3.03: Allow both account types to save a profile without uploading a resume first.
- Task 3.04: Display the correct account-type heading.
- Task 3.05: Validate profile information before saving.
- Task 3.06: Restrict profile updates to the logged-in user's own profile.
- Task 3.07: Explain that changing the contact email does not change the login email.

**Acceptance Tests:**

- AT-03.01: Both account types can save and update their profiles without a resume, and saved values remain after refreshing. **Passed.**
- AT-03.02: A user cannot modify another user's profile by submitting a different user ID, and unauthenticated updates are rejected. **Passed.**

### US-04 — Resume Upload and Management

As a job seeker, I want to upload, replace, view, and download my resume so that I can manage the document used for job applications.

**Tasks:**

- Task 4.01: Accept PDF and Word files up to 5 MB.
- Task 4.02: Reject unsupported and oversized files.
- Task 4.03: Display the saved resume's filename.
- Task 4.04: Provide temporary viewing and downloading links.
- Task 4.05: Allow replacement of the saved resume.
- Task 4.06: Preserve the saved resume when other profile information changes.
- Task 4.07: Restrict access through the profile routes to the resume's owner.

**Acceptance Tests:**

- AT-04.01: A supported resume can be uploaded, viewed, and downloaded, while unsupported and oversized files are rejected. **Passed.**
- AT-04.02: Replacing a resume updates the saved document, editing profile information preserves it, and another account cannot access it through the profile routes. **Passed.**

### US-05 — Job Posting Creation

As a recruiter, I want to publish a job posting with its title, description, requirements, location, category, job type, and optional closing date so that I can attract suitable applicants.

**Tasks:**

- Task 5.01: Provide a form for creating job postings.
- Task 5.02: Validate the required posting information.
- Task 5.03: Allow an optional closing date and reject invalid dates.
- Task 5.04: Associate the posting with the logged-in recruiter.
- Task 5.05: Display active postings in job search.

**Acceptance Tests:**

- A recruiter can create a valid posting, and it appears in job search.
- Missing required information and invalid closing dates are rejected.

### US-06 — Job Search and Filtering

As a job seeker, I want to search for jobs by keyword and filter results by location or category so that I can find relevant opportunities.

**Tasks:**

- Task 6.01: Display available active job postings.
- Task 6.02: Search job information, including descriptions and requirements.
- Task 6.03: Filter postings by location and category.
- Task 6.04: Clear previous results before displaying new search results.
- Task 6.05: Display full job descriptions, requirements, and available closing dates.
- Task 6.06: Provide a clear message when no jobs match.

**Acceptance Tests:**

- Searching and combining filters displays matching postings.
- Opening a posting displays its description and requirements.
- A search with no matches clears previous results and displays a message.

### US-07 — Job Application Submission

As a job seeker, I want to apply for a posted job using my uploaded resume so that the recruiter can consider me for the position.

**Tasks:**

- Task 7.01: Submit an application using the logged-in user's saved information and resume.
- Task 7.02: Prevent duplicate applications to the same posting.
- Task 7.03: Require a saved resume before applying.
- Task 7.04: Display confirmation after successful submission.

**Acceptance Tests:**

- A valid application is saved under the correct posting, and confirmation appears.
- A duplicate application is rejected.
- An application without a saved resume is rejected.

### US-08 — Application Status Tracking

As a job seeker, I want to view my application history and each application's status so that I can track my progress.

**Tasks:**

- Task 8.01: Display the logged-in user's past and ongoing applications.
- Task 8.02: Show Applied, Under Review, Interview, Offered, and Rejected statuses.
- Task 8.03: Display application dates and available job information.
- Task 8.04: Keep applications visible when related job information is unavailable.
- Task 8.05: Provide application totals, a status breakdown, and activity over time.
- Task 8.06: Allow filtering application history by status without changing the overall totals.

**Acceptance Tests:**

- A recruiter’s saved status change appears on the applicant's tracking page.
- Applications remain visible when their related job information is unavailable.
- Filtering history displays matching applications while overall totals remain unchanged.

### US-09 — Saved Jobs

As a job seeker, I want to save interesting job postings so that I can easily return to them and apply later.

**Tasks:**

- Task 9.01: Allow users to save a posting.
- Task 9.02: Display the logged-in user's saved postings.
- Task 9.03: Allow users to remove saved postings.

**Acceptance Tests:**

- Saving a posting adds it to the user's saved list.
- Removing a saved posting removes it from that list.

### US-10 — Generative AI Resume Feedback

As a job seeker, I want to receive AI-generated feedback on my resume for a selected job posting so that I can improve how clearly it presents my relevant qualifications.

**Tasks:**

- Task 10.01: Allow the user to select a job posting.
- Task 10.02: Compare the saved resume with the selected posting.
- Task 10.03: Provide strengths, gaps, and suggested improvements.
- Task 10.04: Instruct the AI to use only the supplied resume and job information.
- Task 10.05: Display clear errors for missing inputs and service failures.
- Task 10.06: Test prompt instructions and review the relevance of generated feedback.

**Acceptance Tests:**

- Selecting a job and using a readable saved resume produces feedback related to that posting.
- Missing inputs produce a clear message.
- The prompt instructs the AI not to invent qualifications or experience.

## Team Generated User Stories and Features

### US-11 — Real Job Postings

As a job seeker, I want to see postings collected from legitimate sources so that I can find real opportunities.

**Tasks:**

- Task 11.01: Collect postings from identified sources.
- Task 11.02: Preserve relevant posting details and source information.
- Task 11.03: Check imported postings for missing information and duplicates.

**Acceptance Tests:**

- An imported posting displays its job information and source.
- Duplicate or incomplete imported records are handled appropriately.

### US-12 — Personalized Jobs and Common Requirements

As a job seeker, I want job recommendations based on my qualifications, with relevant and missing skills identified, so that I can find suitable opportunities and understand which skills to improve.

**Tasks:**

- Task 12.01: Compare the user's saved resume with active job postings.
- Task 12.02: Return up to five recommendations ranked by match score.
- Task 12.03: Display an explanation and missing skills for each recommendation.
- Task 12.04: Validate scores and reject unknown job IDs.
- Task 12.05: Remove duplicate recommendations.
- Task 12.06: Handle empty results, unreadable resumes, and service failures.
- Task 12.07: Identify requirements shared across recommended jobs.

**Acceptance Tests:**

- Valid recommendations reference available postings and appear in score order.
- Invalid scores and unknown job IDs are rejected, and duplicate recommendations are removed.
- Empty results and missing or unreadable resumes produce clear feedback.

### US-13 — Insight Info

As a job seeker, I want to see how many people applied to a position and how long it has been posted so that I can better understand each opportunity.

**Tasks:**

- Task 13.01: Display the posting date or posting age.
- Task 13.02: Display the number of submitted applications.
- Task 13.03: Update the application count when an application is submitted.

**Acceptance Tests:**

- A posting displays its posting age and application count.
- Submitting an application updates the count correctly.

### US-14 — Friendly UI

As a job seeker, I want the website to be easy to understand and navigate so that I can use its features without confusion.

**Tasks:**

- Task US-14.6: Provide a clear landing page with simple navigation.
- Task US-14.6.1: Provide a login button that opens the login page.
- Task US-14.6.2: Provide a create-account button that opens registration.
- Task US-14.6.3: Provide a simple guide explaining how to get started.
- Task 14.07: Keep page styles and navigation consistent.
- Task 14.08: Show role-specific navigation where appropriate.

**Acceptance Tests:**

- The login and create-account buttons open the correct pages.
- Navigation allows users to reach the appropriate pages for their account type.
- The Recruiter navigation link is shown only to recruiter accounts.

### US-15 — Notifications and Preferences

As a job seeker, I want to receive useful notifications and control which updates I receive so that I can follow important events without unnecessary messages.

**Tasks:**

- Task 15.01: Display in-app notifications for application updates.
- Task 15.02: Provide interview invitations and reminders.
- Task 15.03: Provide deadline reminders for eligible job seekers.
- Task 15.04: Allow notifications to be marked as read.
- Task 15.05: Avoid duplicate alerts when the same interview details are saved again.
- Task 15.06: Update or remove reminders when interviews are rescheduled or cancelled.
- Task 15.07: Update or remove deadline reminders when a posting changes or a user applies.
- Task 15.08: Allow users to choose their email and notification preferences.

**Acceptance Tests:**

- Application updates and scheduled interviews generate the appropriate notifications.
- Saving unchanged interview details does not create duplicate alerts.
- Rescheduling or cancelling an interview updates or removes its reminders.
- Eligible seekers receive deadline reminders, while recruiters and users who already applied are excluded.
- Saved notification preferences control which optional updates the user receives.

### US-16 — Manage Job Postings

As a recruiter, I want to view, edit, archive, and restore my own job postings so that I can keep available opportunities up to date.

**Tasks:**

- Task 16.01: Display the logged-in recruiter's postings.
- Task 16.02: Allow the recruiter to edit their postings.
- Task 16.03: Allow the recruiter to archive and restore postings.
- Task 16.04: Prevent recruiters from managing another recruiter's postings.
- Task 16.05: Filter postings by All, Open, or Archived.
- Task 16.06: Allow closing dates to be added, changed, or cleared.

**Acceptance Tests:**

- Editing a posting updates its information in job search.
- Archiving hides the posting from search while keeping its applications available to the recruiter.
- Restoring the posting makes it available in search again.
- The Open and Archived filters display matching postings.
- Omitting the closing date during an update preserves it, while explicitly clearing it removes it.

### US-17 — Review Received Applications

As a recruiter, I want to view applications received for my postings, filter them by status or date range, and open submitted resumes so that I can review candidates.

**Tasks:**

- Task 17.01: Display applications for a selected posting.
- Task 17.02: Display applicant names, emails, and application dates.
- Task 17.03: Allow viewing the resume submitted with each application.
- Task 17.04: Restrict access to the recruiter who owns the posting.
- Task 17.05: Filter applications by status and a From/To date range.
- Task 17.06: Clear the filters and display the matching application count.
- Task 17.07: Update the filtered list after an applicant's status changes.

**Acceptance Tests:**

- An application appears under the correct recruiter's posting.
- The recruiter can open the resume submitted with that application.
- Status and date filters work separately and together.
- A From date includes applications on or after that date.
- A To date includes applications on or before that date.
- Clearing the filters restores all applications for the selected posting.
- After a status change, the list and count reflect the selected filters.
- Another recruiter cannot access the posting's applications.

### US-18 — Update Application Status

As a recruiter, I want to update an application's status so that applicants can follow their progress.

**Tasks:**

- Task 18.01: Provide Applied, Under Review, Interview, Offered, and Rejected status choices.
- Task 18.02: Save status changes only for applications to the recruiter's own postings.
- Task 18.03: Display saved changes on the applicant's tracking page.
- Task 18.04: Allow an interview date and time to be scheduled or changed.
- Task 18.05: Generate notifications for actual status changes.
- Task 18.06: Clear interview details and related alerts when the application leaves Interview status.

**Acceptance Tests:**

- A saved status change appears when the applicant refreshes their applications.
- An unauthorized user cannot change an application's status.
- Scheduling an interview creates the appropriate invitation and reminder.
- Saving the same status and interview details does not duplicate notifications.
- Moving an application out of Interview clears its interview details and related alerts.