
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  buildJobMatchingPrompt,
  validateMatches
} = require("../server/aiJobMatchingPrompt");

const jobs = [
  {
    id: "1",
    title: "Frontend Developer",
    company: "Example Company",
    description: "Web development",
    requirements: "HTML, CSS, JavaScript"
  },
  {
    id: "2",
    title: "Backend Developer",
    company: "Test Company",
    description: "Backend development",
    requirements: "Java, SQL"
  }
];

function makeMatch(jobId, matchScore) {
  return {
    jobId,
    matchScore,
    reason: "Relevant programming skills.",
    missingSkills: ["Docker"]
  };
}

test("AI matching prompt includes jobs and resume", () => {
  const resume = "Student with HTML and Java experience.";
  const prompt = buildJobMatchingPrompt(jobs, resume);

  assert.ok(prompt.includes("Frontend Developer"));
  assert.ok(prompt.includes("Backend Developer"));
  assert.ok(prompt.includes(resume));
});

test("AI matching prompt contains grounding instructions", () => {
  const prompt = buildJobMatchingPrompt(jobs, "Student resume");

  assert.ok(prompt.includes("Do not invent skills or experience."));
  assert.ok(prompt.includes("Only recommend jobs from the provided list."));
});

test("Valid job recommendations are accepted", () => {
  const result = validateMatches(
    [makeMatch("1", 95)],
    jobs
  );

  assert.equal(result.length, 1);
  assert.equal(result[0].job.id, "1");
  assert.equal(result[0].matchScore, 95);
});

test("Recommendations are sorted by highest score", () => {
  const result = validateMatches(
    [makeMatch("1", 70), makeMatch("2", 95)],
    jobs
  );

  assert.equal(result[0].matchScore, 95);
  assert.equal(result[1].matchScore, 70);
});

test("Unknown job IDs are rejected", () => {
  const result = validateMatches(
    [makeMatch("999", 90)],
    jobs
  );

  assert.equal(result.length, 0);
});

test("Duplicate job IDs are removed", () => {
  const result = validateMatches(
    [makeMatch("1", 95), makeMatch("1", 90)],
    jobs
  );

  assert.equal(result.length, 1);
});

test("Invalid match scores are rejected", () => {
  const result = validateMatches(
    [
      makeMatch("1", 110),
      makeMatch("2", -10),
      makeMatch("1", 85.5)
    ],
    jobs
  );

  assert.equal(result.length, 0);
});

test("Empty recommendations are handled correctly", () => {
  const result = validateMatches([], jobs);

  assert.deepEqual(result, []);
});

test("Invalid AI response format is rejected", () => {
  assert.throws(() => {
    validateMatches("Invalid response", jobs);
  });
});

test("Recommendations are limited to five jobs", () => {
  const manyJobs = Array.from({ length: 8 }, (_, i) => ({
    id: String(i + 1),
    title: "Developer " + (i + 1)
  }));

  const matches = manyJobs.map((job) =>
    makeMatch(job.id, 90)
  );

  const result = validateMatches(matches, manyJobs);

  assert.equal(result.length, 5);
});
