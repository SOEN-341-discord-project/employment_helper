const express = require("express");
const formidable = require("formidable");
const fs = require("fs");
const router = express.Router();
const supabase = require("../config/supabase");
const { requireUser } = require("../middleware/account");


// Every profile route uses the verified login, never an ID sent by the browser.
// The shared middleware accepts raw tokens and Bearer tokens and prevents caching.
router.use(requireUser);
router.get("/", async function (req, res) {
  try {
    const result = await supabase
      .from("career_profiles")
      .select("*")
      .eq("id", req.user.id)
      .maybeSingle();

    if (result.error) {throw result.error; }

    // Read the stored role instead of trusting editable account metadata.
    const recruiter = await supabase.from("recruiters")
      .select("user_id").eq("user_id", req.user.id).maybeSingle();
    if (recruiter.error) { throw recruiter.error; }
    res.json({
      profile: result.data,
      accountType: recruiter.data ? "recruiter" : "job_seeker",
      // These defaults help a new user fill in their first profile.
      user: { fullName: req.user.user_metadata?.full_name || "", email: req.user.email }
    });

   } catch (error) {
    console.error("Profile loading error:", error);
    res.status(500).json({ error: "Profile doesn't seem to load." });
  }
});




// GET /api/profile/resume-links
// The login check above runs before this route, just like the other routes.
router.get("/resume-links", async function (req, res) {
  // These private, temporary links should not be cached by the browser.
  res.set("Cache-Control", "no-store");

  try {
    // Read the file path from the logged-in user's own profile.
    // We do not accept another user's ID or a file path from the browser.
    const result = await supabase
      .from("career_profiles")
      .select("resume_name, resume_path")
      .eq("id", req.user.id)
      .maybeSingle();

    if (result.error) {
      throw result.error;
    }

    const profile = result.data;
    if (!profile || !profile.resume_path) {
      return res.status(404).json({ error: "No saved résumé found." });
    }

    // A signed URL lets the browser access a private file temporarily.
    // 3600 seconds is one hour. Refreshing the profile gets fresh links.
    const view = await supabase.storage
      .from("resumes")
      .createSignedUrl(profile.resume_path, 3600);

    if (view.error) {
      throw view.error;
    }

    // The download option asks the browser to save the file.
    // Use the original filename rather than the timestamp used in Storage.
    const download = await supabase.storage
      .from("resumes")
      .createSignedUrl(profile.resume_path, 3600, {
        download: profile.resume_name || "resume.pdf"
      });

    if (download.error) {
      throw download.error;
    }

    res.json({
      viewUrl: view.data.signedUrl,
      downloadUrl: download.data.signedUrl
    });
  } catch (error) {
    console.error("Résumé links error:", error);
    res.status(500).json({ error: "Unable to open the saved résumé. Try refreshing the page." });
  }
});

//form checking

router.post("/", function (req, res) {


  const form = formidable.formidable({
  maxFileSize: 5 * 1024 * 1024,
  maxFiles: 1
});


   //req the resume and our fields
  form.parse(req, async function (err, fields, files) {
    const resume = files?.resume?.[0];
    let uploadedResume = "";

    try {
      if (err) {
        return res.status(400).json({
          error: "Error reading form."
        });
      }
      const profile = {
        id: req.user.id,
        name: fields.fullName?.[0],
        email: fields.email?.[0],
        skills: fields.skills?.[0],
        location: fields.location?.[0],
        preference_work: fields.workPreference?.[0],
        hours_work: fields.workHours?.[0],
        contract: fields.contractType?.[0]
      };

      const requiredFields = [
        "name", "email", "skills", "location",
        "preference_work", "hours_work", "contract"
      ];

      for (const field of requiredFields) {
        if (typeof profile[field] !== "string") {
          return res.status(400).json({
            error: "Fill the form."
          });
        }

        profile[field] = profile[field].trim();

        if (profile[field] === "" || profile[field].length > 100) {
          return res.status(400).json({
            error: "Ensure there's less than 100 chars ."
          });
        }
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
        return res.status(400).json({
          error: "Invalid email format."
        });
      }
      const time = ["any", "full-time", "part-time"];
      const preferences = ["any", "on-site", "hybrid", "remote"];
      const contracts = [
        "any", "permanent", "contract", "temporary", "internship"
      ];

      if (
        !preferences.includes(profile.preference_work) ||
        !time.includes(profile.hours_work) ||
        !contracts.includes(profile.contract)
      ) {
        return res.status(400).json({
          error: "Select valid preferences."
        });
      }
      const previousUserFormData = await supabase
        .from("career_profiles")
        .select("resume_name, resume_path")
        .eq("id", req.user.id)
        .maybeSingle();

      if (previousUserFormData.error) {
        throw previousUserFormData.error;   // database lookup failed
      }

      if (resume) {
        const extension = (resume.originalFilename || "")
          .split(".").pop().toLowerCase();

        if (!["pdf", "doc", "docx"].includes(extension)) {
          return res.status(400).json({
            error: "Only PDF and Word please."
          });
        }


 //amers code
 const fileBuffer = fs.readFileSync(resume.filepath);

        const fileName =
          req.user.id + "/" + Date.now() + "." + extension;

        const { data, error } = await supabase.storage
          .from("resumes")
          .upload(fileName, fileBuffer, {
            contentType: resume.mimetype
          });

        if (error) {
          throw error;
        }

        uploadedResume = data.path;
        profile.resume_name = resume.originalFilename;
        profile.resume_path = data.path;
//amers code






      } else if (previousUserFormData.data && previousUserFormData.data.resume_path) {
        profile.resume_name = previousUserFormData.data.resume_name;
        profile.resume_path = previousUserFormData.data.resume_path;
      }
      // A résumé is optional when saving either account type's profile.
      // Job applications still require one in the existing application route.

      profile.updated_at = new Date().toISOString();

      const saved = await supabase
        .from("career_profiles")
        .upsert(profile)
        .select()
        .single();

      if (saved.error) {
        throw saved.error;
      }

      uploadedResume = "";

      res.json({
        message: "Profile saved successfully!",
        profile: saved.data
      });

    } catch (error) {
      console.error(error);

      if (uploadedResume !== "") {
        await supabase.storage.from("resumes").remove([uploadedResume]);
      }

      res.status(500).json({ error: "Unable to save your profile." });

    } finally {
      if (resume) {
        try {
          fs.unlinkSync(resume.filepath);
        } catch (error) {
          console.error("Unable to remove temporary file:", error);
        }
      }
    }
  });
});

module.exports = router;
