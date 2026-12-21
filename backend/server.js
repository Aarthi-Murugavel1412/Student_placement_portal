const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const connectDB = require("./db");

const registerRoute = require("./routes/registerRoute");
const loginRoute = require("./routes/loginRoute");
const otpRoute = require("./routes/otpRoute");
const studentRoute = require("./routes/studentRoute");
const uploadRoute = require("./routes/uploadRoute");
const facultyRoute = require("./routes/facultyRoute");
const tnpRoute = require("./routes/tnpRoute");
const recruiterRoute = require("./routes/recruiterRoute");
const accessLogRoute = require("./routes/accessLogRoute");
const loginHistoryRoute = require("./routes/LoginHistoryRoute");
const modificationRoute = require("./routes/modificationRoute");
const auditRoute = require("./routes/auditRoute");
const inviteRoute = require("./routes/inviteRoute");
const passwordResetRoute = require("./routes/passwordResetRoute");
const expertiseRoute = require("./routes/expertiseRoute");
const proficiencyRoute = require("./routes/proficiencyRoute");
const documentRoute = require("./routes/documentRoute");
const scoringRoute = require("./routes/scoringRoute");
const quizRoute = require("./routes/quizRoute");
const skillMapRoute = require("./routes/skillMapRoute");
const badgeRoute = require("./routes/badgeRoute");
const skillGapRoute = require("./routes/skillGapRoute");
const assessmentRoute = require("./routes/assessmentRoute");
const skillVectorRoute = require("./routes/skillVectorRoute");
const progressRoute = require("./routes/progressRoute");
const readinessRoute = require("./routes/readinessRoute");
const benchmarkRoute = require("./routes/benchmarkRoute");
const alertRoute = require("./routes/alertRoute");
const reportRoute = require("./routes/reportRoute");
const semesterRoute = require("./routes/semesterRoute");
const jobRoleRoute = require("./routes/jobRoleRoute");
const gapAnalysisRoute = require("./routes/gapAnalysisRoute");
const recommendationRoute = require('./routes/recommendationRoute');
const learningPathRoute = require('./routes/learningPathRoute');
const aiRoute = require('./routes/aiRoute');
const placementRoute = require('./routes/placementRoute');
const jobListingRoute = require('./routes/jobListingRoute');
const analyticsRoute = require('./routes/analyticsRoute');
const announcementRoute = require('./routes/announcementRoute');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", registerRoute);
app.use("/api/auth", loginRoute);
app.use("/api/auth", otpRoute);
app.use("/api/auth", passwordResetRoute);
app.use("/api/student", studentRoute);
app.use("/api/files", uploadRoute);
app.use("/api/faculty", facultyRoute);
app.use("/api/tnp", tnpRoute);
app.use("/api/recruiter", recruiterRoute);
app.use("/api/jobs", jobListingRoute);
app.use("/api/logs", accessLogRoute);
app.use("/api/history", loginHistoryRoute);
app.use("/api/modifications", modificationRoute);
app.use("/api/audit", auditRoute);
app.use("/api/invite", inviteRoute);
app.use("/api/expertise", expertiseRoute);
app.use("/api/proficiency", proficiencyRoute);
app.use("/api/documents", documentRoute);
app.use("/api/scoring", scoringRoute);
app.use("/api/quiz", quizRoute);
app.use("/api/skillgap", skillGapRoute);
app.use("/api/assessment", assessmentRoute);
app.use("/api/skillvector", skillVectorRoute);
app.use("/api/skillmap", skillMapRoute);
app.use("/api/badges", badgeRoute);
app.use("/api/recommendations", recommendationRoute);
app.use("/api/progress", progressRoute);
app.use("/api/readiness", readinessRoute);
app.use("/api/benchmark", benchmarkRoute);
app.use("/api/alerts", alertRoute);
app.use("/api/report", reportRoute);
app.use("/api/semester", semesterRoute);
app.use("/api/jobroles", jobRoleRoute);
app.use("/api/gap", gapAnalysisRoute);
app.use('/api/learningpath', learningPathRoute);
app.use('/api/ai', aiRoute);
app.use('/api/placement', placementRoute);
app.use('/api/analytics', analyticsRoute);
app.use('/api/announcements', announcementRoute);

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});
