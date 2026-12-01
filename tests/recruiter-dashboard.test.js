// Run this file with npm test. Each test sets up sample data, performs an
// action, and uses assertions to check what the dashboard shows afterward.

// These tools come with Node.js.
// test runs each case. assert fails a test when the result differs from what we expect.
const test = require("node:test");
const assert = require("node:assert/strict");
// fs reads files, path builds file paths, and vm runs JavaScript in a separate context.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { countByStatus, countByWeek, summarize } = require("../server/Dashboardstats");

// Read the real dashboard code from the client folder. __dirname is this test file's folder.
const dashboardCode = fs.readFileSync(
  path.join(__dirname, "../client/recruiter.js"),
  "utf8"
);

// Node.js does not provide browser elements. This object acts like a basic
// button, select menu, or card so the real dashboard code can run in the test.
function element(text = "") {
  return {
    // children holds elements inside this one. dataset holds values such as an applicant's status.
    children: [],
    dataset: {},
    // handlers stores functions for browser events such as clicks and changes.
    handlers: {},
    textContent: text,
    value: "",
    hidden: false,
    // The seeker dashboard styles its bars and appends several elements to each history card.
    style: {},
    append(...children) {
      for (const child of children) { this.appendChild(child); }
    },
    appendChild(child) {
      // Record both directions so the child knows which element contains it.
      child.parentElement = this;
      this.children.push(child);
    },
    replaceChildren() {
      // Clear the old list before the dashboard renders it again.
      for (const child of this.children) { child.parentElement = null; }
      this.children = [];
    },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    // The dashboard calls these browser methods. These tests don't use their effects.
    setAttribute() {},
    focus() {}
  };
}

async function startDashboard() {
  // Create fresh elements and data for every test so one test cannot affect the next.
  const elements = {};
  const document = {
    getElementById(id) {
      // Keep one object per ID. Looking up the same ID later returns the same object.
      if (!elements[id]) { elements[id] = element(); }
      return elements[id];
    },
    createElement() { return element(); }
  };
  document.getElementById("postingFilter").value = "all";

  // is_active is true for an open posting and false for an archived posting.
  const job = { id: 1, title: "Developer", is_active: true };
  // Avery and Blake share a date. Avery and Casey share a status.
  // This makes it easy to see whether each filter works independently.
  const applications = [
    { id: 1, applicant_name: "Avery", status: "Applied", created_at: "2026-11-08T12:00:00" },
    { id: 2, applicant_name: "Blake", status: "Interview", created_at: "2026-11-08T12:00:00" },
    { id: 3, applicant_name: "Casey", status: "Applied", created_at: "2026-11-09T12:00:00" }
  ];

  // Every applicant URL the dashboard requests, so tests can check the filters it sent.
  const requests = [];
  // Supply sample data so the tests can run without a server or Supabase.
  async function apiRequest(url, method, body) {
    // Return a copy of the posting, like a fresh response from the server.
    if (url === "/api/recruiter/jobs") { return [{ ...job }]; }
    if (url.startsWith("/api/recruiter/jobs/1/applications")) {
      // Act like the server: remember the URL, then return only the matching applicants.
      requests.push(url);
      const query = new URL(url, "http://test").searchParams;
      return applications.filter(application =>
        (!query.has("status") || application.status === query.get("status")) &&
        (!query.has("from") || new Date(application.created_at) >= new Date(query.get("from"))) &&
        (!query.has("to") || new Date(application.created_at) < new Date(query.get("to")))
      );
    }
    if (url === "/api/recruiter/jobs/1" && method === "PATCH") {
      // PATCH changes the sample posting, just like Archive or Restore would on the server.
      job.is_active = body.is_active;
      return { ...job };
    }
    throw new Error("Unexpected request: " + url);
  }

  // Give the real script access to our stand-ins for the browser and shared helpers.
  const context = vm.createContext({
    document,
    makeText: (_tag, text) => element(text),
    showDate: date => new Date(date).toLocaleDateString(),
    apiRequest,
    URLSearchParams // The sandbox only has what we give it, and recruiter.js now uses this.
  });
  // Run the actual dashboard script in the test environment.
  await vm.runInContext(dashboardCode, context);
  // Load the posting's applications, as if the recruiter had clicked View applicants.
  await vm.runInContext("loadApplicants({ id: 1, title: 'Developer' })", context);
  elements.requests = requests;
  return elements;
}

function visibleApplicants(elements) {
  // Keep only the visible cards. The first child of each card contains the applicant's name.
  return elements.applicantList.children
    .filter(card => !card.hidden)
    .map(card => card.children[0].textContent);
}

test("US-16 archives and restores a posting", async () => {
  const elements = await startDashboard();
  // Look up the current card each time because the dashboard rebuilds it after an update.
  const posting = () => elements.postingList.children[0];
  // The card's last child is the button row. Find the action by its label.
  const action = text => posting().children.at(-1).children.find(button => button.textContent === text);

  // Call the saved click handler to simulate the recruiter clicking Archive.
  await action("Archive posting").handlers.click();
  // Set the menu value and call its change handler to apply the Open filter.
  elements.postingFilter.value = "open";
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, true);

  // The archived posting should appear here. Restoring it should remove it from this view.
  elements.postingFilter.value = "archived";
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, false);
  await action("Restore posting").handlers.click();
  assert.equal(posting().hidden, true);

  // Confirm that the restored posting is visible again under Open.
  elements.postingFilter.value = "open";
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, false);
});

// Filters now reload from the server, so wait for that request to finish.
const settle = () => new Promise(resolve => setImmediate(resolve));

test("US-17 filters applications by status", async () => {
  const elements = await startDashboard();
  // Choose Applied. Blake has Interview and should be left out.
  elements.applicantStatus.value = "Applied";
  elements.applicantStatus.handlers.change();
  await settle();
  assert.match(elements.requests.at(-1), /status=Applied/);
  assert.deepEqual(visibleApplicants(elements), ["Avery", "Casey"]);
});

test("US-17 filters applications by a date range", async () => {
  const elements = await startDashboard();
  // From and To on the same day keep only that day. Casey applied on November 9.
  elements.applicantFrom.value = "2026-11-08";
  elements.applicantTo.value = "2026-11-08";
  elements.applicantTo.handlers.change();
  await settle();
  assert.deepEqual(visibleApplicants(elements), ["Avery", "Blake"]);
});

test("US-17 a From date alone keeps applications on or after it", async () => {
  const elements = await startDashboard();
  elements.applicantFrom.value = "2026-11-09";
  elements.applicantFrom.handlers.change();
  await settle();
  assert.doesNotMatch(elements.requests.at(-1), /to=/);
  assert.deepEqual(visibleApplicants(elements), ["Casey"]);
});

test("US-17 a To date alone keeps applications on or before it", async () => {
  const elements = await startDashboard();
  elements.applicantTo.value = "2026-11-08";
  elements.applicantTo.handlers.change();
  await settle();
  assert.doesNotMatch(elements.requests.at(-1), /from=/);
  assert.deepEqual(visibleApplicants(elements), ["Avery", "Blake"]);
});

test("US-17 combines status and dates and shows the matching count", async () => {
  const elements = await startDashboard();
  // Avery is the only applicant who matches both the status and the date.
  elements.applicantStatus.value = "Applied";
  elements.applicantFrom.value = "2026-11-08";
  elements.applicantTo.value = "2026-11-08";
  elements.applicantTo.handlers.change();
  await settle();
  assert.deepEqual(visibleApplicants(elements), ["Avery"]);
  assert.equal(elements.applicantMessage.textContent, "Showing 1 application.");
});

test("US-17 clears every filter and shows all applications", async () => {
  const elements = await startDashboard();
  // Apply filters first so Clear filters has something to reset.
  elements.applicantStatus.value = "Applied";
  elements.applicantFrom.value = "2026-11-08";
  elements.applicantTo.value = "2026-11-08";
  elements.applicantTo.handlers.change();
  await settle();
  elements.clearApplicantFilters.handlers.click();
  await settle();
  assert.equal(elements.applicantStatus.value, "");
  assert.equal(elements.applicantFrom.value, "");
  assert.equal(elements.applicantTo.value, "");
  assert.match(elements.requests.at(-1), /\/applications$/);
  assert.deepEqual(visibleApplicants(elements), ["Avery", "Blake", "Casey"]);
});

const seekerApplications = [
    { id: 1, status: "Applied", created_at: "2026-11-09T09:00:00Z" },   
    { id: 2, status: "Interview", created_at: "2026-11-03T15:30:00Z" }, 
    { id: 3, status: "Rejected", created_at: "2026-11-14T20:00:00Z" },  
    { id: 4, status: "Applied", created_at: "2026-11-08T08:00:00Z" }    
];

// Exercise the seeker's real filter and refresh handlers using the same application fixtures as the totals.
test("job seeker filters application history without changing the totals", async () => {
  const applications = [...seekerApplications];
  const elements = {};
  const document = {
    getElementById(id) { return elements[id] ??= element(); },
    createElement() { return element(); }
  };
  const filter = document.getElementById("historyFilter");
  filter.appendChild(element("All statuses"));
  const context = vm.createContext({
    document,
    makeText: (_tag, text) => element(text),
    showDate: date => date,
    async apiRequest(url) {
      if (url === "/api/applications") { return applications.slice(); }
      assert.equal(url, "/api/dashboard");
      return { summary: summarize(applications), byStatus: countByStatus(applications), byWeek: countByWeek(applications) };
    }
  });
  const source = fs.readFileSync(path.join(__dirname, "../client/dashboard.js"), "utf8");
  await vm.runInContext(source, context);

  assert.deepEqual(filter.children.map(option => option.value),
    ["", "Applied", "Under Review", "Interview", "Offered", "Rejected"]);
  const visibleStatuses = () => elements.historyList.children.map(card => card.children[1].textContent);
  assert.deepEqual(visibleStatuses(), applications.map(application => application.status));

  filter.value = "Interview";
  filter.handlers.change();
  assert.deepEqual(visibleStatuses(), ["Interview"]);
  assert.equal(elements.summaryCards.children[0].children[1].textContent, "4");

  filter.value = "Offered";
  filter.handlers.change();
  assert.deepEqual(visibleStatuses(), []);
  assert.equal(elements.historyMessage.textContent, "No applications match this status.");

  applications[0] = { ...applications[0], status: "Offered" };
  await elements.refreshDashboard.handlers.click();
  assert.deepEqual(visibleStatuses(), ["Offered"]);
  assert.equal(filter.children.length, 6);
  filter.value = "";
  filter.handlers.change();
  assert.deepEqual(visibleStatuses(), applications.map(application => application.status));
});

test("Job seeker dashboard counts each status and builds the summary", () => {
    assert.deepEqual(countByStatus(seekerApplications), {
        Applied: 2,
        "Under Review": 0,
        Interview: 1,
        Offered: 0,
        Rejected: 1
    });

    assert.deepEqual(summarize(seekerApplications), {
        total: 4,
        pending: 2,
        interviews: 1,
        offers: 0,
        rejected: 1
    });
});

test("Job seeker dashboard counts applications per week, oldest week first", () => {
    assert.deepEqual(countByWeek(seekerApplications), [
        { week: "2026-11-01", count: 1 },
        { week: "2026-11-08", count: 3 }
    ]);
});

test("US-16: archiving a posting keeps its applications available and restoring it reopens it", async () => {
  const elements = await startDashboard();
  const posting = () => elements.postingList.children[0];
  const action = text =>
    posting().children.at(-1).children.find(button => button.textContent === text);

  await action("Archive posting").handlers.click();
  elements.postingFilter.value = "open"; //behaviour for when open
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, true);

  elements.postingFilter.value = "archived"; //behaviour for when closed
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, false);

  await action("View applicants").handlers.click();
  await new Promise(resolve => setImmediate(resolve)); //added wait to remedy immediate fail from test
  assert.deepEqual(visibleApplicants(elements), ["Avery", "Blake", "Casey"]); //why not use our team names for the template?

  await action("Restore posting").handlers.click();

  elements.postingFilter.value = "archived";
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, true);

  elements.postingFilter.value = "open";
  elements.postingFilter.handlers.change();
  assert.equal(posting().hidden, false);
})