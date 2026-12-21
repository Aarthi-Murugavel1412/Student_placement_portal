const express = require("express");
const router = express.Router();
const JobListing = require("../models/JobListing");
const JobApplication = require("../models/JobApplication");
const User = require("../models/User");
const { mongoose: StudentProfile } = require("../models/StudentProfile");
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");

// 1. CREATE job listing (Recruiter only)
router.post(
  "/create",
  authMiddleware,
  roleMiddleware("recruiter", "tnp_officer"),
  async (req, res) => {
    const { title, company, description, requirements, salary_range, location, job_type } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({ message: "Title, company, and description are required" });
    }

    try {
      const newJob = new JobListing({
        title,
        company,
        description,
        requirements: requirements || [],
        salary_range,
        location,
        job_type: job_type || "Full-time",
        created_by: req.user.id,
      });

      await newJob.save();
      res.status(201).json({ message: "Job listing created successfully!", job: newJob });
    } catch (err) {
      console.error("Create job error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// 2. GET all open job listings (All roles)
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const jobs = await JobListing.find({ status: "Open" })
      .populate("created_by", "full_name email")
      .sort({ created_at: -1 });

    res.status(200).json({ message: "Job listings fetched successfully!", jobs });
  } catch (err) {
    console.error("Fetch all jobs error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 3. GET jobs posted by the current recruiter
router.get(
  "/recruiter",
  authMiddleware,
  roleMiddleware("recruiter", "tnp_officer"),
  async (req, res) => {
    try {
      const jobs = await JobListing.find({ created_by: req.user.id }).sort({ created_at: -1 });
      res.status(200).json({ message: "Recruiter job listings fetched successfully!", jobs });
    } catch (err) {
      console.error("Fetch recruiter jobs error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// 4. APPLY for a job (Student only)
router.post(
  "/:id/apply",
  authMiddleware,
  roleMiddleware("student"),
  async (req, res) => {
    const jobId = req.params.id;
    const { cover_letter } = req.body;

    try {
      // Check if job exists and is open
      const job = await JobListing.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: "Job listing not found" });
      }
      if (job.status !== "Open") {
        return res.status(400).json({ message: "This job listing is closed" });
      }

      // Check if student has already applied
      const existingApp = await JobApplication.findOne({ job_id: jobId, student_id: req.user.id });
      if (existingApp) {
        return res.status(400).json({ message: "You have already applied for this job" });
      }

      // Optional: Check if student has a profile and is placement eligible
      const studentProfile = await StudentProfile.findOne({ user_id: req.user.id });
      if (!studentProfile) {
        return res.status(400).json({ message: "Please complete your student profile before applying." });
      }

      const newApplication = new JobApplication({
        job_id: jobId,
        student_id: req.user.id,
        cover_letter: cover_letter || "",
      });

      await newApplication.save();
      res.status(201).json({ message: "Applied for job successfully!", application: newApplication });
    } catch (err) {
      console.error("Job apply error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// 5. GET all applications for a specific job (Recruiter only)
router.get(
  "/:id/applications",
  authMiddleware,
  roleMiddleware("recruiter", "tnp_officer"),
  async (req, res) => {
    const jobId = req.params.id;

    try {
      // Verify recruiter owns this job
      const job = await JobListing.findById(jobId);
      if (!job) {
        return res.status(404).json({ message: "Job listing not found" });
      }
      if (job.created_by.toString() !== req.user.id) {
        return res.status(403).json({ message: "Access denied. You do not own this job listing." });
      }

      const applications = await JobApplication.find({ job_id: jobId })
        .populate("student_id", "full_name email")
        .sort({ applied_at: -1 });

      // We also want to map and decrypt student profile info for the recruiter to review
      const enrichedApplications = await Promise.all(
        applications.map(async (app) => {
          const profile = await StudentProfile.findOne({ user_id: app.student_id._id });
          let studentDetails = {};
          if (profile) {
            const decrypted = profile.getDecrypted();
            studentDetails = {
              department: profile.department,
              arrears: profile.arrears,
              cgpa: decrypted.cgpa,
              phone: decrypted.phone,
              is_placement_eligible: profile.is_placement_eligible,
            };
          }
          return {
            _id: app._id,
            status: app.status,
            cover_letter: app.cover_letter,
            applied_at: app.applied_at,
            updated_at: app.updated_at,
            student: {
              _id: app.student_id._id,
              full_name: app.student_id.full_name,
              email: app.student_id.email,
              ...studentDetails,
            },
          };
        })
      );

      res.status(200).json({
        message: "Applications fetched successfully!",
        applications: enrichedApplications,
      });
    } catch (err) {
      console.error("Fetch job applications error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// 6. UPDATE application status (Recruiter only)
router.put(
  "/applications/:appId/status",
  authMiddleware,
  roleMiddleware("recruiter", "tnp_officer"),
  async (req, res) => {
    const { appId } = req.params;
    const { status } = req.body;

    const allowedStatus = ["Applied", "Shortlisted", "Interviewing", "Offered", "Rejected"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid application status" });
    }

    try {
      const application = await JobApplication.findById(appId).populate("job_id");
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Verify recruiter owns this job
      if (application.job_id.created_by.toString() !== req.user.id) {
        return res.status(403).json({ message: "Access denied. You do not own the job listing for this application." });
      }

      application.status = status;
      application.updated_at = Date.now();
      await application.save();

      res.status(200).json({ message: `Application status updated to ${status}!`, application });
    } catch (err) {
      console.error("Update application status error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// 7. GET all applications submitted by the current student
router.get(
  "/student/applications",
  authMiddleware,
  roleMiddleware("student"),
  async (req, res) => {
    try {
      const applications = await JobApplication.find({ student_id: req.user.id })
        .populate("job_id")
        .sort({ applied_at: -1 });

      res.status(200).json({ message: "Student applications fetched!", applications });
    } catch (err) {
      console.error("Fetch student applications error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
