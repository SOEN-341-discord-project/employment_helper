const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const jobsPageCode = fs.readFileSync(path.join(__dirname, "../client/jobs.js"), "utf8");

const jobs = [
  { id: 1, title: "Data Analyst", company: "Numbers Inc", location: "Toronto", category: "Data",
    job_type: "Full-time", description: "Build reports.", requirements: "SQL", posted_at: "2026-11-20" },
  { id: 2, title: "Frontend Developer", company: "Web Company", location: "Montreal", category: "Software",
    job_type: "Internship", description: "Build web pages.", requirements: "HTML\n\n  CSS  ", posted_at: "2026-11-21" }
];

function makeElement(tagName) {
  return {
    tagName: tagName,
    children: [],
    handlers: {},
    textContent: "",
    value: "",
    appendChild(child) { this.children.push(child); },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    setAttribute() {},
    set innerHTML(text) { this.children = []; }
  };
}

function waitForPage() {
  return new Promise(resolve => setImmediate(resolve));
}

async function openJobsPage() {
  const elements = {};
  const document = {
    getElementById(id) {
      if (!elements[id]) { elements[id] = makeElement("div"); }
      return elements[id];
    },
    createElement(tagName) { return makeElement(tagName); }
  };
  document.getElementById("searchForm").elements = {
    keyword: makeElement("input"),
    location: makeElement("input"),
    category: makeElement("select")
  };

  const requestedUrls = [];
  async function fakeFetch(url) {
    requestedUrls.push(url);
    const foundJobs = url.includes("keyword=") ? [jobs[1]] : jobs;
    return { ok: true, json: async () => foundJobs };
  }

  const page = vm.createContext({ document: document, fetch: fakeFetch, URLSearchParams: URLSearchParams });
  vm.runInContext(jobsPageCode, page);
  await waitForPage();
  return { page: page, elements: elements, requestedUrls: requestedUrls };
}

test("Unit: the listings show one card per job and a message when nothing is found", async () => {
  const { page, elements } = await openJobsPage();

  page.showJobs(jobs);
  assert.equal(elements.message.textContent, "2 jobs found");
  assert.equal(elements.jobList.children.length, 2);

  page.showJobs([]);
  assert.equal(elements.message.textContent, "No jobs match your search. Try different words.");
  assert.equal(elements.jobList.children.length, 0);
});

test("Unit: a job card shows the full description and the requirements as a list", async () => {
  const { page } = await openJobsPage();

  const card = page.makeJobCard(jobs[1]);
  const summary = card.children[0];
  const details = card.children[1];

  assert.equal(summary.children[0].textContent, "Frontend Developer");
  assert.equal(summary.children[1].textContent, "Web Company, Montreal");
  assert.equal(details.children[1].textContent, "Build web pages.");

  const requirements = details.children[3].children.map(item => item.textContent);
  assert.deepEqual(requirements, ["HTML", "CSS"]);
});

test("Acceptance: a job seeker sees the listings, searches with filters and reads a job's description", async () => {
  const { elements, requestedUrls } = await openJobsPage();
  assert.equal(elements.message.textContent, "2 jobs found");

  const form = elements.searchForm.elements;
  form.keyword.value = "developer";
  form.location.value = "Montreal";
  form.category.value = "Software";
  elements.searchForm.handlers.submit({ preventDefault() {} });
  await waitForPage();

  assert.equal(requestedUrls.at(-1), "/api/jobs?keyword=developer&location=Montreal&category=Software");
  assert.equal(elements.message.textContent, "1 job found");

  const card = elements.jobList.children[0];
  assert.equal(card.children[0].children[0].textContent, "Frontend Developer");
  assert.equal(card.children[1].children[1].textContent, "Build web pages.");
});
