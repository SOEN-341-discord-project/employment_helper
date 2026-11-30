const test = require("node:test");
const assert = require("node:assert/strict");
const { buildPrompt } = require("../server/aiFeedbackPrompt");

test("AI feedback prompt includes the selected job and resume", () => {
  const job = {
    title: "Junior Web Developer",
    company: "Example Company",
    description: "Looking for a developer with HTML, CSS and JavaScript skills."
  };

  const resumeText = "Student with HTML, CSS, JavaScript and Git experience.";

  const prompt = buildPrompt(job, resumeText);

  assert.ok(prompt.includes("Junior Web Developer"));
  assert.ok(prompt.includes("Example Company"));
  assert.ok(prompt.includes("HTML, CSS and JavaScript"));
  assert.ok(prompt.includes(resumeText));
});

test("AI feedback prompt tells Gemini not to invent candidate information", () => {
  const job = {
    title: "Developer",
    company: "Test Company",
    description: "JavaScript required."
  };

  const resumeText = "Student with HTML and CSS experience.";

  const prompt = buildPrompt(job, resumeText);

  assert.ok(prompt.includes("Only use information from the resume and the job posting."));
  assert.ok(prompt.includes("Do not assume the candidate has skills or experience"));
  assert.ok(prompt.includes("STRENGTHS FOR THIS JOB"));
  assert.ok(prompt.includes("MISSING OR WEAK AREAS"));
  assert.ok(prompt.includes("RECOMMENDATIONS"));
});