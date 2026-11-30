// sessionStorage keeps this tab's login until the tab closes or the user logs out.
// Passwords and secret Supabase keys are never stored here.
function saveSession(data) {
  sessionStorage.setItem("accessToken", data.accessToken);
  sessionStorage.setItem("refreshToken", data.refreshToken);
  sessionStorage.setItem("expiresAt", data.expiresAt);
}

function clearSession() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("refreshToken");
  sessionStorage.removeItem("expiresAt");
}

// Several parts of a page can load together. Share one renewal request so they
// do not try to use the same refresh token at the same time.
let renewalRequest = null;
function renewSession() {
  if (renewalRequest) { return renewalRequest; }
  renewalRequest = requestNewSession().finally(() => { renewalRequest = null; });
  return renewalRequest;
}

async function requestNewSession() {
  const refreshToken = sessionStorage.getItem("refreshToken");
  if (!refreshToken) {
    clearSession();
    window.location.href = "login.html";
    throw new Error("Please log in again.");
  }
  const response = await fetch("/api/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken })
  });
  if (response.status === 401) {
    clearSession();
    window.location.href = "login.html";
    throw new Error("Your session expired. Please log in again.");
  }
  // A temporary server or network problem should not erase a valid session.
  if (!response.ok) { throw new Error("Unable to renew your session. Try again."); }
  const data = await response.json();
  saveSession(data); // Supabase also supplies a new refresh token.
}

// Use this helper for requests that require login. Public requests use fetch.
async function authenticatedFetch(url, options = {}) {
  if (!sessionStorage.getItem("accessToken")) {
    window.location.href = "login.html";
    throw new Error("Please log in first.");
  }
  const expiresAt = Number(sessionStorage.getItem("expiresAt"));
  // Renew slightly early. Date.now() uses milliseconds; Supabase uses seconds.
  if (expiresAt && Date.now() / 1000 >= expiresAt - 30) { await renewSession(); }

  // Headers preserves other headers, including Content-Type for JSON requests.
  const headers = new Headers(options.headers);
  headers.set("Authorization", sessionStorage.getItem("accessToken"));
  let response = await fetch(url, { ...options, headers });

  // Retry once if the server says that the access token is no longer valid.
  if (response.status === 401) {
    await renewSession();
    headers.set("Authorization", sessionStorage.getItem("accessToken"));
    response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      clearSession();
      window.location.href = "login.html";
      throw new Error("Please log in again.");
    }
  }
  return response;
}

async function logOut() {
  // Renew first if needed, so the server can identify the session to revoke.
  const response = await authenticatedFetch("/api/logout", { method: "POST" });
  if (!response.ok) { throw new Error("Unable to log out. Please try again."); }
  clearSession();
  window.location.href = "login.html";
}
