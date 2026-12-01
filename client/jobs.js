// stuff from the page that we need
const searchForm = document.getElementById("searchForm");
const clearButton = document.getElementById("clearButton");
const message = document.getElementById("message");
const jobList = document.getElementById("jobList");


// asks the server for jobs, filters are optional
async function loadJobs() {

  // the form boxes (.value is whatever the user typed)
  const keyword = searchForm.elements.keyword.value.trim();
  const location = searchForm.elements.location.value.trim();
  const category = searchForm.elements.category.value;

  // building the url, if a box is empty we just dont add it
  const params = new URLSearchParams();
  if (keyword) { params.append("keyword", keyword); }
  if (location) { params.append("location", location); }
  if (category) { params.append("category", category); }

  message.textContent = "Loading jobs...";
  jobList.innerHTML = "";

  try {
    const response = await fetch("/api/jobs?" + params.toString());
    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.error || "Error. Try again.";
      return;
    }

    showJobs(data);

  } catch (err) {
    // fetch fails if the server is off
    message.textContent = "Cannot load jobs because of server error.";
  }
}


// puts every job on the page
function showJobs(jobs) {

  // empty the list first so old results dont stay
  jobList.innerHTML = "";

  if (jobs.length === 0) {
    message.textContent = "No jobs match your search. Try different words.";
    return;
  }

  if (jobs.length === 1) {
    message.textContent = "1 job found";
  } else {
    message.textContent = jobs.length + " jobs found";
  }

  for (let i = 0; i < jobs.length; i++) {
    jobList.appendChild(makeJobCard(jobs[i]));
  }
}


// makes one job card, details/summary is the dropdown (click once to open)
function makeJobCard(job) {

  const card = document.createElement("details");
  card.className = "job";

  // the part that is always showing
  const summary = document.createElement("summary");

  const title = document.createElement("h2");
  title.className = "job-title";
  title.textContent = job.title;

  const company = document.createElement("p");
  company.className = "job-company";
  company.textContent = job.company + ", " + job.location;

  const tags = document.createElement("div");
  tags.className = "job-tags";
  tags.appendChild(makeTag(job.category));
  tags.appendChild(makeTag(job.job_type));

  summary.appendChild(title);
  summary.appendChild(company);
  summary.appendChild(tags);

  // the part that shows after the click
  const details = document.createElement("div");
  details.className = "job-details";

  const descTitle = document.createElement("h3");
  descTitle.textContent = "Description";

  const description = document.createElement("p");
  description.textContent = job.description;

  const reqTitle = document.createElement("h3");
  reqTitle.textContent = "Requirements";

  // requirements are saved as one line each in the database
  // so we split them up to make a list
  const reqList = document.createElement("ul");
  const reqLines = job.requirements.split("\n");

  for (let i = 0; i < reqLines.length; i++) {
    const line = reqLines[i].trim();
    if (line !== "") {
      const item = document.createElement("li");
      item.textContent = line;
      reqList.appendChild(item);
    }
  }

  const posted = document.createElement("p");
  posted.className = "job-posted";
  posted.textContent = "Posted " + new Date(job.posted_at).toLocaleDateString();

  details.appendChild(descTitle);
  details.appendChild(description);
  details.appendChild(reqTitle);
  details.appendChild(reqList);
  details.appendChild(posted);

  // Show the calendar date as stored so time zone conversion cannot shift the deadline.
  const deadline = document.createElement("p");
  deadline.className = "job-posted";
  deadline.textContent = job.closing_date ? "Apply by " + job.closing_date : "No deadline listed";
  details.appendChild(deadline);

  // Feature 3: apply to this job using the résumé saved in the profile.
  const applyNote = document.createElement("p");
  applyNote.textContent = "Applying shares your saved name, email, and résumé with this employer.";
  details.appendChild(applyNote);
  const applyButton = document.createElement("button");
  applyButton.type = "button";
  applyButton.className = "save";
  applyButton.textContent = "Apply with saved résumé";
  const applyMessage = document.createElement("p");
  applyMessage.setAttribute("role", "status");
  applyButton.addEventListener("click", async function () {
    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      window.location.href = "login.html";
      return;
    }

    applyButton.disabled = true; // Prevent repeated clicks while saving.
    applyMessage.textContent = "Submitting application...";
    try {
      const response = await authenticatedFetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: token },
        body: JSON.stringify({ job_id: job.id })
      });
      const data = await response.json();
      if (!response.ok) {
        // A duplicate stays disabled; other failures allow a retry.
        applyButton.disabled = response.status === 409;
        applyMessage.textContent = data.error || "Unable to apply. Try again.";
        return;
      }
      applyButton.textContent = "Applied";
      applyMessage.textContent = data.message;
    } catch (error) {
      applyButton.disabled = false;
      applyMessage.textContent = "Unable to reach the server. Try again.";
    }
  });
  details.appendChild(applyButton);
  details.appendChild(applyMessage);

  card.appendChild(summary);
  card.appendChild(details);

  return card;
}


// small gray label like "Software"
function makeTag(text) {
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = text;
  return tag;
}


// search button (or pressing enter)
searchForm.addEventListener("submit", function (event) {
  event.preventDefault();   // stops the page from reloading
  loadJobs();
});

// clear button, empties the boxes and shows everything again
clearButton.addEventListener("click", function () {
  searchForm.reset();
  loadJobs();
});

// show all the jobs when the page first opens
loadJobs();

// Sprint 4: AI-powered job matching
const aiMatchButton = document.getElementById("aiMatchButton");
const aiMatchMessage = document.getElementById("aiMatchMessage");
const aiMatchResults = document.getElementById("aiMatchResults");

aiMatchButton.addEventListener("click", async function () {
  const token = sessionStorage.getItem("accessToken");

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  aiMatchButton.disabled = true;
  aiMatchMessage.textContent = "Analyzing your resume and matching jobs...";
  aiMatchResults.replaceChildren();

  try {
    const response = await authenticatedFetch(
      "/api/ai-job-matching",
      {
        method: "POST"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      aiMatchMessage.textContent =
        data.error || "Unable to generate matches.";
      return;
    }

    if (!data.matches.length) {
      aiMatchMessage.textContent =
        "No suitable jobs found for your resume.";
      return;
    }

    aiMatchMessage.textContent =
      data.matches.length + " personalized job matches found.";

    data.matches.forEach(function (match) {
      const card = document.createElement("div");
      card.className = "ai-match-card";

      const score = document.createElement("h3");
      score.className = "ai-match-score";
      score.textContent = match.matchScore + "% AI match";

      const reason = document.createElement("p");
      reason.textContent = "Why you match: " + match.reason;

      const missing = document.createElement("p");
      missing.textContent = match.missingSkills.length
        ? "Missing skills: " + match.missingSkills.join(", ")
        : "No missing skills identified.";

      card.appendChild(score);
      card.appendChild(reason);
      card.appendChild(missing);
      card.appendChild(makeJobCard(match.job));

      aiMatchResults.appendChild(card);
    });

  } catch (error) {
    aiMatchMessage.textContent =
      "Unable to generate job matches. Please try again.";
  } finally {
    aiMatchButton.disabled = false;
  }
});
