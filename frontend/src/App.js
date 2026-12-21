import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import OTPVerify from "./pages/OTPVerify";
import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import TNPDashboard from "./pages/TNPDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import StudentProfileForm from "./pages/StudentProfileForm";
import FacultyProfileForm from "./pages/FacultyProfileForm";
import TNPProfileForm from "./pages/TNPProfileForm";
import RecruiterProfileForm from "./pages/RecruiterProfileForm";
import FileUploadPage from "./pages/FileUpload";
import LoginHistory from "./pages/LoginHistory";
import ModificationHistory from "./pages/ModificationHistory";
import AuditReport from "./pages/AuditReport";
import InviteManagement from "./pages/InviteManagement";
import AcceptInvite from "./pages/AcceptInvite";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ExpertiseForm from "./pages/ExpertiseForm";
import ProficiencyStandards from "./pages/ProficiencyStandards";
import DocumentUpload from "./pages/DocumentUpload";
import ExpertiseScore from "./pages/ExpertiseScore";
import SkillQuiz from "./pages/SkillQuiz";
import SkillMap from "./pages/SkillMap";
import BadgeSystem from "./pages/BadgeSystem";
import SkillGapPage from "./pages/SkillGapPage";
import AssessmentPage from "./pages/AssessmentPage";
import SkillVectorPage from "./pages/SkillVectorPage";
import RecommendationPage from "./pages/RecommendationPage";
import ProgressDashboard from "./pages/ProgressDashboard";
import ReadinessPage from "./pages/ReadinessPage";
import BenchmarkPage from "./pages/BenchmarkPage";
import AlertPage from "./pages/AlertPage";
import ReportPage from "./pages/ReportPage";
import SemesterDashboard from "./pages/SemesterDashboard";
import JobRoleManagement from "./pages/JobRoleManagement";
import Recommendations from "./pages/Recommendations";
import GapAnalysis from "./pages/GapAnalysis";
import AIPlacementPredictor from "./pages/AIPlacementPredictor";
import PlacementEligibility from "./pages/PlacementEligibility";
import AILabFilter from "./pages/AILabFilter";
import CybersecurityExpertSearch from "./pages/CybersecurityExpertSearch";
import RecruitmentHub from "./pages/RecruitmentHub";
import JobBoard from "./pages/JobBoard";
import JobManagement from "./pages/JobManagement";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-otp" element={<OTPVerify />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
        <Route path="/tnp-dashboard" element={<TNPDashboard />} />
        <Route path="/recruiter-dashboard" element={<RecruiterDashboard />} />
        <Route path="/student-profile" element={<StudentProfileForm />} />
        <Route path="/faculty-profile" element={<FacultyProfileForm />} />
        <Route path="/tnp-profile" element={<TNPProfileForm />} />
        <Route path="/recruiter-profile" element={<RecruiterProfileForm />} />
        <Route path="/file-upload" element={<FileUploadPage />} />
        <Route path="/login-history" element={<LoginHistory />} />
        <Route path="/modification-history" element={<ModificationHistory />} />
        <Route path="/audit-report" element={<AuditReport />} />
        <Route path="/invite-management" element={<InviteManagement />} />
        <Route path="/accept-invite" element={<AcceptInvite />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/expertise-form" element={<ExpertiseForm />} />
        <Route path="/expertise-score" element={<ExpertiseScore />} />
        <Route path="/skill-quiz" element={<SkillQuiz />} />
        <Route path="/skill-map" element={<SkillMap />} />
        <Route path="/badges" element={<BadgeSystem />} />
        <Route path="/skillgap" element={<SkillGapPage />} />
        <Route path="/assessment" element={<AssessmentPage />} />
        <Route path="/skillvector" element={<SkillVectorPage />} />
        <Route
          path="/course-recommendations"
          element={<RecommendationPage />}
        />
        <Route path="/progress" element={<ProgressDashboard />} />
        <Route path="/readiness" element={<ReadinessPage />} />
        <Route path="/benchmark" element={<BenchmarkPage />} />
        <Route path="/alerts" element={<AlertPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/semester" element={<SemesterDashboard />} />
        <Route path="/job-roles" element={<JobRoleManagement />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/gap-analysis" element={<GapAnalysis />} />
        <Route path="/ai-predictor" element={<AIPlacementPredictor />} />
        <Route
          path="/placement-eligibility"
          element={<PlacementEligibility />}
        />
        <Route path="/ai-lab-filter" element={<AILabFilter />} />
        <Route
          path="/cybersecurity-experts"
          element={<CybersecurityExpertSearch />}
        />
        <Route path="/recruitment-hub" element={<RecruitmentHub />} />
        <Route path="/jobs" element={<JobBoard />} />
        <Route path="/job-management" element={<JobManagement />} />

        <Route
          path="/proficiency-standards"
          element={<ProficiencyStandards />}
        />
        <Route path="/document-upload" element={<DocumentUpload />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
