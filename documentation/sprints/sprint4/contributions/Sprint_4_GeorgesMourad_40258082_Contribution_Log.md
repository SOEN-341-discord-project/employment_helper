# Sprint 4 Contribution Log — Georges

## Feature 4 — Job-Specific Generative AI Resume Feedback

- Improved the AI resume feedback feature to compare the user's saved resume with a selected job posting.
- Added a job selection dropdown using the available job postings.
- Updated the AI feedback to include strengths for the selected job, missing or weak areas, and recommendations.
- Added instructions to keep the AI feedback based only on information from the resume and job posting.

## User Stories and Acceptance Tests

- Continued work on US-10 Generative AI Resume Feedback.
- Added unit tests for the AI prompt and validation instructions.
- Created and tested AT-10.03 and AT-10.04.
- Ran the automated test suite successfully with 10 tests passing.

## Time and Supporting Evidence

- Job-specific AI resume feedback implementation and testing — 3 hours.
- Unit tests and acceptance tests — 1 hour.
- Main commit: `4b00a1a`.
- Pull Request: #61

---

## Personalized AI Job Matching — Second AI Feature

- Implemented personalized job recommendations based on the user's saved resume.
- Integrated Google Gemini to compare the resume with active job postings.
- Added AI match scores, personalized explanations, and missing skills.
- Limited recommendations to five jobs, ranked by match score.
- Implemented duplicate job filtering and AI response validation.
- Integrated the feature into the existing job listings page.

## Testing and Validation

- Added 10 unit tests for the AI job matching feature.
- Tested invalid scores, duplicate recommendations, unknown job IDs, and empty results.
- Manually tested personalized recommendations using a sample resume.
- Ran the complete automated test suite successfully with 20 tests passing.

## Time and Supporting Evidence

- Backend implementation and Gemini integration — 1 hour.
- Frontend implementation and styling — 1 hour.
- Unit testing, debugging, and manual validation — 2 hour.
- Main commit: `92824cf`
- Pull Request: #67

**Second AI feature total time — 4 hours**

**Total Sprint 4 contribution time — 8 hours**