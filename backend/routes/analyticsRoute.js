const express = require("express");
const router = express.Router();
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware");
const User = require("../models/User");
const { mongoose: StudentProfile } = require("../models/StudentProfile");
const JobListing = require("../models/JobListing");
const JobApplication = require("../models/JobApplication");

// GET /api/analytics/overview — TNP Officer only
router.get(
  "/overview",
  authMiddleware,
  roleMiddleware("tnp_officer"),
  async (req, res) => {
    try {
      // Total students
      const totalStudents = await User.countDocuments({ role: "student" });
      const totalRecruiters = await User.countDocuments({ role: "recruiter" });

      // Placement eligible
      const eligibleStudents = await StudentProfile.countDocuments({
        is_placement_eligible: true,
      });

      // Total jobs
      const totalJobs = await JobListing.countDocuments({});
      const openJobs = await JobListing.countDocuments({ status: "Open" });

      // Applications by status
      const applicationStats = await JobApplication.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]);

      const appStatusMap = {};
      applicationStats.forEach((s) => {
        appStatusMap[s._id] = s.count;
      });

      // Department-wise student counts
      const deptStats = await StudentProfile.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
      ]);

      // Department-wise eligible counts
      const deptEligible = await StudentProfile.aggregate([
        { $match: { is_placement_eligible: true } },
        { $group: { _id: "$department", count: { $sum: 1 } } },
      ]);

      const deptEligibleMap = {};
      deptEligible.forEach((d) => (deptEligibleMap[d._id] = d.count));

      const departmentData = deptStats.map((d) => ({
        department: d._id || "Unknown",
        total: d.count,
        eligible: deptEligibleMap[d._id] || 0,
      }));

      // Monthly job postings (last 6 months)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const monthlyJobs = await JobListing.aggregate([
        { $match: { created_at: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: "$created_at" },
              month: { $month: "$created_at" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]);

      const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const monthlyJobData = monthlyJobs.map((m) => ({
        month: monthNames[m._id.month - 1],
        jobs: m.count,
      }));

      // Applications trend (last 6 months)
      const monthlyApps = await JobApplication.aggregate([
        { $match: { applied_at: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: "$applied_at" },
              month: { $month: "$applied_at" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]);

      const monthlyAppData = monthlyApps.map((m) => ({
        month: monthNames[m._id.month - 1],
        applications: m.count,
      }));

      // Top recruiters by job postings
      const topRecruiters = await JobListing.aggregate([
        { $group: { _id: "$company", jobs: { $sum: 1 } } },
        { $sort: { jobs: -1 } },
        { $limit: 5 },
      ]);

      res.status(200).json({
        overview: {
          totalStudents,
          totalRecruiters,
          eligibleStudents,
          totalJobs,
          openJobs,
          totalApplications: Object.values(appStatusMap).reduce((a, b) => a + b, 0),
          offeredCount: appStatusMap["Offered"] || 0,
          shortlistedCount: appStatusMap["Shortlisted"] || 0,
          rejectedCount: appStatusMap["Rejected"] || 0,
          placementRate:
            totalStudents > 0
              ? Math.round(((appStatusMap["Offered"] || 0) / totalStudents) * 100)
              : 0,
        },
        departmentData,
        monthlyJobData,
        monthlyAppData,
        applicationStatusData: Object.entries(appStatusMap).map(([status, count]) => ({
          status,
          count,
        })),
        topRecruiters: topRecruiters.map((r) => ({
          company: r._id || "Unknown",
          jobs: r.jobs,
        })),
      });
    } catch (err) {
      console.error("Analytics error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = router;
