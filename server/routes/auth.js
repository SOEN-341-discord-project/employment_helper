const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const supabaseAdmin = require("../config/supabase");
const { requireUser } = require("../middleware/account");
const router = express.Router();

// Each request gets its own Auth client, so users never share a server session.
// Supabase stores and checks passwords; our application never stores them.
function authClient() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
}

// Login responses contain private tokens, so browsers must not cache them.
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Return the same session fields after logging in and after renewing a session.
function sessionData(session) {
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at // Supabase uses seconds since January 1, 1970.
  };
}

router.post("/register", async (req, res) => {
  const { fullName, email, password, accountType = "job_seeker" } = req.body || {};

  // Check again on the server: browser validation can be bypassed.
  if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 100 ||
      typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string") {
    return res.status(400).json({ error: "Enter your name, a valid email, and a password." });
  }
  if (!["job_seeker", "recruiter"].includes(accountType)) {
    return res.status(400).json({ error: "Choose Job seeker or Recruiter." });
  }
  if (password.length < 8 || password.length > 72 || !/\d/.test(password) || !/[!@#$%^&*()]/.test(password)) {
    return res.status(400).json({ error: "Use 8 to 72 characters, a number, and a symbol: ! @ # $ % ^ & * ( )" });
  }

  try {
    const { error } = await authClient().auth.signUp({
      email: email.trim(), password,
      // The existing database trigger assigns the initial recruiter role.
      // Later permission checks still use the recruiters table, not this metadata.
      options: { data: { full_name: fullName.trim(), account_type: accountType } }
    });
    if (error) {
      return res.status(400).json({ error: "Unable to register. Check your details or try logging in." });
    }
    res.status(201).json({ message: "Check your email if confirmation is required, then log in." });
  } catch (error) {
    res.status(503).json({ error: "Unable to reach the account service. Try again." });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  try {
    const { data, error } = await authClient().auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.session) {
      return res.status(401).json({ error: "Unable to log in. Check your details and confirm your email if required." });
    }
    res.json({ message: "Login successful.", ...sessionData(data.session) });
  } catch (error) {
    res.status(503).json({ error: "Unable to reach the account service. Try again." });
  }
});

// The refresh token renews an expired access token without asking for a password.
router.post("/refresh", async (req, res) => {
  const refreshToken = req.body?.refreshToken;
  if (typeof refreshToken !== "string" || !refreshToken) {
    return res.status(401).json({ error: "Please log in again." });
  }
  try {
    const { data, error } = await authClient().auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session) {
      return res.status(401).json({ error: "Your session expired. Please log in again." });
    }
    res.json(sessionData(data.session));
  } catch (error) {
    res.status(503).json({ error: "Unable to renew your session. Try again." });
  }
});

// Verify the token before revoking this session's refresh token in Supabase.
router.post("/logout", requireUser, async (req, res) => {
  try {
    const token = req.headers.authorization.replace(/^Bearer\s+/i, "");
    const { error } = await supabaseAdmin.auth.admin.signOut(token, "local");
    if (error) { throw error; }
    res.json({ message: "Logged out." });
  } catch (error) {
    res.status(503).json({ error: "Unable to log out. Please try again." });
  }
});

module.exports = router;
