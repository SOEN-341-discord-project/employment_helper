const postingForm = document.getElementById("postingForm");
const postingList = document.getElementById("postingList");
const postingMessage = document.getElementById("postingMessage");
const dashboardMessage = document.getElementById("dashboardMessage");
const recruiterContent = document.getElementById("recruiterContent");
const savePosting = document.getElementById("savePosting");
const cancelEdit = document.getElementById("cancelEdit");
const refreshDashboard = document.getElementById("refreshDashboard");
const applicantList = document.getElementById("applicantList");
const applicantMessage = document.getElementById("applicantMessage");
const applicantsTitle = document.getElementById("applicantsTitle");
const postingFilter = document.getElementById("postingFilter");
const applicantFilters = document.getElementById("applicantFilters");
const applicantStatus = document.getElementById("applicantStatus");
const applicantFrom = document.getElementById("applicantFrom");
const applicantTo = document.getElementById("applicantTo");
let editingJobId = null; // null means the form is creating a new posting.
let selectedJob = null; // The posting whose applicants are currently displayed.
let applicantRequest = 0;
const statuses = ["Applied", "Under Review", "Interview", "Offered", "Rejected"];

// Use the same statuses for filtering and for updating an application.
for (const status of statuses) {
  const option = makeText("option", status);
  option.value = status;
  applicantStatus.appendChild(option);
}

// Create a normal button and connect its click to a function.
function makeButton(text, onClick) {
  const button = makeText("button", text);
  button.type = "button"; // These buttons must not submit the posting form.
  button.addEventListener("click", onClick);
  return button;
}

// Return the form to its original "create" mode.
function resetPostingForm() {
  postingForm.reset();
  editingJobId = null;
  document.getElementById("formTitle").textContent = "Create a posting";
  savePosting.textContent = "Publish posting";
  cancelEdit.hidden = true;
}

// Fill the existing form with a posting, ready for editing.
function editPosting(job) {
  editingJobId = job.id;
  for (const field of ["title", "company", "location", "category", "job_type", "description", "requirements"]) {
    postingForm.elements[field].value = job[field];
  }
  // Restore the saved calendar date, or clear the input for an undated posting.
  postingForm.elements.closing_date.value = job.closing_date ?? "";
  document.getElementById("formTitle").textContent = "Edit posting";
  savePosting.textContent = "Save changes";
  cancelEdit.hidden = false;
  postingMessage.textContent = "Editing: " + job.title;
  postingForm.elements.title.focus();
}

async function loadDashboard() {
  refreshDashboard.disabled = true;
  dashboardMessage.textContent = "Loading your postings...";
  try {
    const jobs = await apiRequest("/api/recruiter/jobs");
    recruiterContent.hidden = false;
    postingList.replaceChildren();
    for (const job of jobs) {
      const card = makeText("article", "", "panel");
      card.dataset.postingState = job.is_active ? "open" : "archived";
      card.appendChild(makeText("h2", job.title));
      card.appendChild(makeText("p", job.company + " · " + job.location, "muted small"));
      card.appendChild(makeText("span", job.is_active ? "Open" : "Archived", "status-badge"));
      card.appendChild(makeText("p", job.category + " · " + job.job_type, "small"));

      const controls = makeText("div", "", "button-row");
      controls.appendChild(makeButton("Edit", function () { editPosting(job); }));
      controls.appendChild(makeButton("View applicants", function () {
        loadApplicants(job);
        applicantsTitle.focus();
      }));
      const availability = makeButton(job.is_active ? "Archive posting" : "Restore posting", async function () {
        availability.disabled = true;
        try {
          // Reuse the existing active flag so archived postings keep their applications.
          await apiRequest("/api/recruiter/jobs/" + job.id, "PATCH", { is_active: !job.is_active });
          await loadDashboard();
        } catch (error) {
          dashboardMessage.textContent = error.message;
        } finally {
          availability.disabled = false;
        }
      });
      controls.appendChild(availability);
      card.appendChild(controls);
      postingList.appendChild(card);
    }
    filterPostings();
  } catch (error) {
    // The server denies access if this account is not in the recruiters table.
    recruiterContent.hidden = true;
    dashboardMessage.textContent = error.message;
  } finally {
    refreshDashboard.disabled = false;
  }
}

function filterPostings() {
  const filter = postingFilter.value;
  let visible = 0;
  for (const card of postingList.children) {
    card.hidden = filter !== "all" && card.dataset.postingState !== filter;
    if (!card.hidden) { visible++; }
  }
  dashboardMessage.textContent = visible
    ? "Showing " + visible + " of " + postingList.children.length + " postings."
    : "No " + (filter === "all" ? "" : filter + " ") + "postings to show.";
}

postingFilter.addEventListener("change", filterPostings);

postingForm.addEventListener("submit", async function (event) {
  event.preventDefault(); // Save with JavaScript rather than reloading the page.
  if (savePosting.disabled) { return; }
  savePosting.disabled = true;
  cancelEdit.disabled = true;
  postingMessage.textContent = "Saving posting...";

  // FormData reads the named fields. fromEntries puts them in a plain object.
  const job = Object.fromEntries(new FormData(postingForm));
  const url = editingJobId ? "/api/recruiter/jobs/" + editingJobId : "/api/recruiter/jobs";
  const method = editingJobId ? "PATCH" : "POST";
  try {
    const savedJob = await apiRequest(url, method, job);
    resetPostingForm();
    postingMessage.textContent = "Posting saved successfully.";
    await loadDashboard();
    if (selectedJob && selectedJob.id === savedJob.id) {
      await loadApplicants(savedJob);
    }
  } catch (error) {
    postingMessage.textContent = error.message;
  } finally {
    savePosting.disabled = false;
    cancelEdit.disabled = false;
  }
});

cancelEdit.addEventListener("click", function () {
  resetPostingForm();
  postingMessage.textContent = "";
});

async function loadApplicants(job) {
  if (selectedJob?.id !== job.id) {
    applicantStatus.value = "";
    applicantFrom.value = "";
    applicantTo.value = "";
  }
  selectedJob = job;
  const request = ++applicantRequest;
  applicantsTitle.textContent = "Applicants · " + job.title;
  applicantMessage.textContent = "Loading applicants...";
  applicantList.replaceChildren();

  try {
    const filters = readApplicantfilters();
    const url = "/api/recruiter/jobs/" + job.id + "/applications" + (filters ? "?" + filters : "");
    const applications = await apiRequest(url);
    // An older response must not replace the list from a newer request.
    if (request !== applicantRequest) { return; }
    for (const application of applications) {
      applicantList.appendChild(makeApplicantCard(application));
    }
    applicantFilters.hidden = false;
    showApplicantCount(applications.length, filters !== "");
  } catch (error) {
    if (request === applicantRequest) { applicantMessage.textContent = error.message; }
  }
}
//Inputs become URL notes ie from, to status
//Dates auto converted

function readApplicantfilters() {
  const params = new URLSearchParams();
  if (applicantStatus.value) {
    params.set("status", applicantStatus.value);
  }

  if (applicantFrom.value){
    params.set("from", new Date (applicantFrom.value + "T00:00:00").toISOString());

  }

  if (applicantTo.value) {
    const end = new Date(applicantTo.value + "T00:00:00");
    end.setDate(end.getDate() + 1);
    params.set("to", end.toISOString());
  }
  return params.toString();

}

function showApplicantCount(count, filtered) {
  if (count > 0) {
    applicantMessage.textContent = "Showing " + count + " application" + (count === 1 ? "" : "s") + ".";
  }
  else if (filtered) {
    applicantMessage.textContent = "No applications matsch these filteres";
  }
  else { 
    applicantMessage.textContent = "No applications for this posting yet";
  }
}

function reloadApplicants() { 
  if (selectedJob) {
    loadApplicants(selectedJob);
  }
}

applicantStatus.addEventListener("change", reloadApplicants);
applicantFrom.addEventListener("change", reloadApplicants);
applicantTo.addEventListener("change", reloadApplicants);

document.getElementById("clearApplicantFilters").addEventListener("click", function() {
  applicantStatus.value = "";
  applicantFrom.value  = "";
  applicantTo.value = "";
  reloadApplicants();
});


function makeApplicantCard(application) {
  const card = makeText("article", "", "panel applicant-card");
  card.dataset.status = application.status;
  card.appendChild(makeText("h2", application.applicant_name));
  card.appendChild(makeText("p", application.applicant_email, "muted small"));
  card.appendChild(makeText("p", "Applied on " + showDate(application.created_at), "muted small"));
  card.appendChild(makeText("p", "Submitted résumé: " + application.resume_name, "small"));
  const notice = makeText("p", "", "small");
  notice.setAttribute("role", "status");

  const viewResume = makeButton("View submitted résumé", async function () {
    // Open a tab during the click so the browser does not block it as a popup.
    const tab = window.open("about:blank", "_blank");
    if (!tab) { notice.textContent = "Allow a new tab to view this résumé."; return; }
    tab.opener = null;
    viewResume.disabled = true;
    try {
      const data = await apiRequest("/api/recruiter/applications/" + application.id + "/resume");
      tab.location.href = data.url;
      notice.textContent = "";
    } catch (error) {
      tab.close();
      notice.textContent = error.message;
    } finally {
      viewResume.disabled = false;
    }
  });
  card.appendChild(viewResume);

  const controls = makeText("div", "", "status-controls");
  const label = makeText("label", "Application status");
  const select = document.createElement("select");
  for (const status of statuses) {
    const option = makeText("option", status);
    option.value = status;
    select.appendChild(option);
  }
  select.value = application.status;
  label.appendChild(select);
  controls.appendChild(label);

    const interviewLabel = makeText("label", "Interview date and time");
  const interviewInput = document.createElement("input");
  interviewInput.type = "datetime-local";

  if (application.interview_at) {
    const savedDate = new Date(application.interview_at);
    // The picker expects local time.
    const localTime = savedDate.getTime() - savedDate.getTimezoneOffset() * 60000;
    interviewInput.value = new Date(localTime).toISOString().slice(0, 16);
  }

  interviewLabel.appendChild(interviewInput);
  controls.appendChild(interviewLabel);

  interviewLabel.hidden = select.value !== "Interview";

  select.addEventListener("change", function () {
    interviewLabel.hidden = select.value !== "Interview";
  });

  const saveStatus = makeButton("Save status", async function () {


    // arman addition
        const changes = { status: select.value };

    if (select.value === "Interview") {
      const interviewDate = new Date(interviewInput.value);

      if (!interviewInput.value || interviewDate <= new Date()) {
        notice.textContent = "Choose a future interview date and time.";
        return;
      }

      changes.interview_at = interviewDate.toISOString();
    } //arman addition 
        saveStatus.disabled = true;
    select.disabled = true;
    interviewInput.disabled = true;

    try {
      const data = await apiRequest("/api/recruiter/applications/" + application.id, "PATCH", changes);
      notice.textContent = data.message;
      card.dataset.status = select.value;

      if (card.parentElement === applicantList && applicantStatus.value && applicantStatus.value !== select.value) {
        card.hidden = true;
        applicantMessage.textContent = data.message;
      }
    } catch (error) {
      notice.textContent = error.message;
    } finally {
      saveStatus.disabled = false;
      select.disabled = false;
      interviewInput.disabled = false;
    }
  });
  controls.appendChild(saveStatus);
  card.appendChild(controls);
  card.appendChild(notice);
  return card;
}

refreshDashboard.addEventListener("click", async function () {
  await loadDashboard();
  if (!recruiterContent.hidden && selectedJob) { await loadApplicants(selectedJob); }
});
loadDashboard();
