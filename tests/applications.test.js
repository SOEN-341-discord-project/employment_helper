const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Give the page simple elements it can add cards to.
function element(text = "") {
  return {
    textContent: text,
    children: [],
    dataset: {},

    appendChild(child) {
      this.children.push(child);
    },

    replaceChildren() {
      this.children = [];
    },

    addEventListener() {}
  };
}

test("Applications show even when job is missing", async () => {
  const page = {
    applicationList: element(),
    applicationMessage: element(),
    refreshApplications: element()
  };

    const applications = [
    {
      jobs: null,
      status: "Rejected",
      created_at: "2026-11-01"
    },
    {
      jobs: {
        title: "Engineer",
        company: "Facebook",
        location: "Montreal",
        is_active: true
      },
      status: "Applied",
      created_at: "2026-11-07"
    }
  ];
  // Run your actual page code with the sample applications.
  const file = path.join(__dirname, "../client/applications.js");
  const code = fs.readFileSync(file, "utf8");

  await vm.runInNewContext(code, {
    document: {
      getElementById: id => page[id],
      createElement: () => element()
    },
    apiRequest: async () => applications,
    makeText: (tag, text) => element(text),
    showDate: date => date
  });

  // Compare the cards your page created with the original applications.
  const cards = page.applicationList.children;
  assert.equal(cards.length, applications.length);

  for (let i = 0; i < applications.length; i++) {
    const title = cards[i].children[0].children[0].textContent;
    const status = cards[i].children[1].textContent;

    assert.equal(status, applications[i].status);

    if (applications[i].jobs === null) {
      assert.equal(title, "Job application");
    } else {
      assert.equal(title, applications[i].jobs.title);
    }
  }
});