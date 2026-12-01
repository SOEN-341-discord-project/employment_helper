document.getElementById("navbar").innerHTML = `
  <nav class="navbar">
    <a href="jobs.html" title="Job listings" aria-label="Job listings">
      <img src="home.png" >
    </a>
    <a href="profile.html" title="Your profile">
      <img src="profile.png" >
    </a>

    <!-- Features 3 and 4: links to the two new pages. -->
    <a href="applications.html" class="nav-label">My apps</a>
    <a id="recruiterLink" href="recruiter.html" class="nav-label" style="display: none;">Recruiter</a>

    <a href="notifications.html" title="Notifications">
      <img src="notifications.png" >
    </a>

    <a href="login.html" id="logout" title="Log out">
      <img src="logout.png" >
    </a>
  </nav>
`;

const links = document.querySelectorAll(".navbar a");

for (let i = 0; i < links.length; i++) {

  /* if a link path matches currently active path then said link is active*/
  if (links[i].pathname === window.location.pathname) {
    links[i].classList.add("active");
  }
}


async function showRecruiterLink() {
  const token = sessionStorage.getItem("accessToken");
  if (!token) return;

  try {
    let response;

    if (typeof authenticatedFetch === "function") {
      response = await authenticatedFetch("/api/recruiter/access");
    } else {
      response = await fetch("/api/recruiter/access", {
        headers: { Authorization: token }
      });
    }

    if (response.ok) {
      document.getElementById("recruiterLink").style.display = "";
    }
  } catch (error) {
    console.error("Could not check recruiter access:", error);
  }
}

showRecruiterLink();