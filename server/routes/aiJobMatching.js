
const express = require("express");
const router = express.Router();
const supabase = require("../config/supabase");
const { PDFParse } = require("pdf-parse");
const axios = require("axios");
const { buildJobMatchingPrompt, validateMatches } = require("../aiJobMatchingPrompt");



// Check if the user is logged in
router.use(async (req, res, next) => {
  try {
    const token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({
        error: "You are not logged in."
      });
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({
        error: "Invalid login."
      });
    }

    req.user = data.user;
    next();
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

// Generate personalized job recommendations
router.post("/", async (req, res) => {
  try {
    // Retrieve the user's saved resume
    const { data: profile, error: profileError } = await supabase
      .from("career_profiles")
      .select("resume_path")
      .eq("id", req.user.id)
      .maybeSingle();

    if (profileError) throw profileError;

    if (!profile || !profile.resume_path) {
      return res.status(404).json({
        error: "Please upload a resume first."
      });
    }

    // Retrieve active job postings
    const { data: jobs, error: jobsError } = await supabase
      .from("jobs")
      .select("*")
      .eq("is_active", true)
      .order("posted_at", { ascending: false })
      .limit(30);

    if (jobsError) throw jobsError;

    if (!jobs.length) {
      return res.json({ matches: [] });
    }

    // Download the resume
    const { data: resumeFile, error: downloadError } =
      await supabase.storage
        .from("resumes")
        .download(profile.resume_path);

    if (downloadError) throw downloadError;

    const resumeBuffer = Buffer.from(
      await resumeFile.arrayBuffer()
    );

    // Extract text from the PDF
    const parser = new PDFParse({ data: resumeBuffer });

    let pdfData;

    try {
      pdfData = await parser.getText();
    } finally {
      await parser.destroy();
    }

    if (!pdfData.text || !pdfData.text.trim()) {
      return res.status(400).json({
        error: "Unable to read your resume."
      });
    }

    // Remove duplicate job postings before AI analysis
    const uniqueJobs = jobs.filter((job, index, self) =>
    index === self.findIndex((other) =>
    other.title === job.title &&
    other.company === job.company &&
    other.location === job.location &&
    other.description === job.description &&
    other.requirements === job.requirements &&
    other.job_type === job.job_type
     )
    );
    const prompt = buildJobMatchingPrompt(
      uniqueJobs,
      pdfData.text
    );

    // Send the prompt to Gemini
    const geminiResponse = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json"
        }
      },
      {
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Content-Type": "application/json"
        },
        timeout: 60000
      }
    );

    const aiText =
      geminiResponse.data.candidates[0].content.parts[0].text;

    const matches = validateMatches(
      JSON.parse(aiText),
      uniqueJobs
    );

    res.json({
      message: "AI job matches generated successfully.",
      matches: matches
    });

  } catch (error) {
    console.error("AI job matching failed.");

    res.status(500).json({
      error: "Unable to generate job matches. Please try again."
    });
  }
});

module.exports = router;

