// server/index.js
require("dotenv").config();

const multer = require("multer");
const express = require("express");
const formidable = require("formidable");
const PORT = process.env.PORT || 3001;
const path = require('path');
const crypto = require('crypto');
const authRoutes = require("./routes/auth");
const app = express();
const profileRoutes = require("./routes/profile");
const jobRoutes = require("./routes/jobs");
const aiFeedbackRoutes = require("./routes/aiFeedback");
const aiJobMatchingRoutes = require("./routes/aiJobMatching");
// Features 3 and 4: applications and recruiter posting management.
const applicationRoutes = require("./routes/applications");
const recruiterRoutes = require("./routes/recruiter");

const dashboardRoutes = require("./routes/dashboard");
const notificationRouter = require("./routes/notifications");


app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "client", "index.html"));
});


app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, "..", "client"),
        { extensions: ["html"] }
    )
);

// Authentication routes handle registration, login, renewal, and logout.
app.use("/api", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/recruiter", recruiterRoutes);
//sprint-3-feature-2
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai-feedback", aiFeedbackRoutes);
app.use("/api/ai-job-matching", aiJobMatchingRoutes);
app.use("/api/notifications", notificationRouter);

const diskstorage = multer.diskStorage({

  destination: (req,file, cb) => {
    cb(null,'./uploads/');
  },


  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + crypto.randomBytes(6).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});
const upload = multer({storage: multer.memoryStorage() });

app.get("/api", (req, res) => {
    res.json({ message: "Hello from server!" });
});




app.post("/upload", upload.single('avatar'), (req,res) =>{
  res.json({
    message: 'File saved to disk',
    path: req.file.path,
    filename: req.file.file.filename,
  })
  if (!req.file){
    return res.status(400).json({ error: 'No file uploaded' });    
  }


  console.log('File received:', {
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });

  res.json({
    message: 'File uploaded successfully',
    filename: req.file.originalname,
    size: req.file.size,
  });
});

app.get("/file", (req,res) => {

})

app.get("/fileupload", (req,res) => {

})

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});



