const express = require('express');
const router = express.Router();
const PlacementReadiness = require('../models/PlacementReadiness');
const ExpertiseProfile = require('../models/ExpertiseProfile');
const ExpertiseScore = require('../models/ExpertiseScore');
const GapAnalysis = require('../models/GapAnalysis');
const LearningPath = require('../models/LearningPath');
const JobRole = require('../models/JobRole');
const Document = require('../models/Document');
const { authMiddleware } = require('../middleware/authMiddleware');

// ─────────────────────────────────────────────
// AI MODEL: Weighted Scoring Algorithm
// ─────────────────────────────────────────────

const proficiencyToScore = (p) => {
  switch (p) {
    case 'Expert': return 100;
    case 'Advanced': return 75;
    case 'Intermediate': return 50;
    case 'Beginner': return 25;
    default: return 0;
  }
};

const getReadinessLabel = (score) => {
  if (score >= 85) return 'Placement Ready';
  if (score >= 70) return 'High Ready';
  if (score >= 50) return 'Moderate';
  if (score >= 30) return 'Low Ready';
  return 'Not Ready';
};

const getConfidence = (features) => {
  // Confidence based on data completeness
  let confidence = 0;
  if (features.verified_skills > 0) confidence += 25;
  if (features.avg_quiz_score > 0) confidence += 25;
  if (features.evidence_score > 0) confidence += 25;
  if (features.certified_skills > 0) confidence += 15;
  if (features.learning_completion > 0) confidence += 10;
  return Math.min(confidence, 100);
};

// AI Prediction Function
const predictReadiness = (features) => {
  // Weighted scoring model
  const weights = {
    skill_coverage: 0.25,      // % of required skills covered
    proficiency_match: 0.30,   // how well proficiency matches
    quiz_performance: 0.20,    // quiz scores
    evidence_strength: 0.15,   // certifications & documents
    learning_progress: 0.10    // learning path completion
  };

  // Calculate each component
  const skill_coverage = features.must_have_total > 0
    ? (features.must_have_met / features.must_have_total) * 100
    : 0;

  const proficiency_match = features.overall_gap_match;

  const quiz_performance = features.avg_quiz_score;

  const evidence_strength = Math.min(
    (features.certified_skills * 20) + (features.evidence_score * 0.5),
    100
  );

  const learning_progress = features.learning_completion;

  // Weighted final score
  const readiness_score = Math.round(
    (skill_coverage * weights.skill_coverage) +
    (proficiency_match * weights.proficiency_match) +
    (quiz_performance * weights.quiz_performance) +
    (evidence_strength * weights.evidence_strength) +
    (learning_progress * weights.learning_progress)
  );

  return Math.min(readiness_score, 100);
};

// Generate AI insights
const generateInsights = (features, skillComparison, profile) => {
  const strengths = [];
  const weaknesses = [];
  const suggestions = [];

  // Strengths
  if (features.verified_skills > 0) {
    strengths.push(`${features.verified_skills} skills verified through quiz assessment`);
  }
  if (features.certified_skills > 0) {
    strengths.push(`${features.certified_skills} certified skills with documentary evidence`);
  }
  if (features.avg_quiz_score >= 70) {
    strengths.push(`Strong quiz performance with average score of ${features.avg_quiz_score}%`);
  }
  if (features.must_have_met > 0) {
    strengths.push(`${features.must_have_met} mandatory job requirements already met`);
  }
  if (features.learning_completion >= 50) {
    strengths.push(`Good learning path progress at ${features.learning_completion}%`);
  }

  // Weaknesses
  const unmetRequired = features.must_have_total - features.must_have_met;
  if (unmetRequired > 0) {
    weaknesses.push(`${unmetRequired} mandatory skills still below required level`);
  }
  if (features.avg_quiz_score < 60 && features.avg_quiz_score > 0) {
    weaknesses.push(`Quiz performance below 60% needs improvement`);
  }
  if (features.verified_skills === 0) {
    weaknesses.push(`No skills verified through assessment yet`);
  }
  if (features.evidence_score < 30) {
    weaknesses.push(`Limited documentary evidence of skills`);
  }
  if (features.certified_skills === 0) {
    weaknesses.push(`No industry certifications uploaded`);
  }

  // Suggestions
  const lowSkills = skillComparison
    .filter(s => !s.match)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  lowSkills.forEach(skill => {
    suggestions.push(`Focus on improving ${skill.skill_name} — gap of ${skill.gap} points`);
  });

  if (features.avg_quiz_score < 70) {
    suggestions.push('Retake skill quizzes to improve verified proficiency scores');
  }
  if (features.certified_skills === 0) {
    suggestions.push('Upload industry certifications to boost evidence score');
  }
  if (features.learning_completion < 50) {
    suggestions.push('Complete more steps in your personalized learning path');
  }
  if (features.overall_gap_match < 70) {
    suggestions.push('Work on bridging skill gaps identified in gap analysis');
  }

  return {
    strengths: strengths.length > 0 ? strengths : ['Keep building your skill profile!'],
    weaknesses: weaknesses.length > 0 ? weaknesses : ['No major weaknesses detected'],
    suggestions: suggestions.length > 0 ? suggestions : ['Continue your current learning path']
  };
};

// ─────────────────────────────────────────────
// PREDICT placement readiness
// ─────────────────────────────────────────────
router.post('/predict/:jobRoleId', authMiddleware, async (req, res) => {
  try {
    const jobRole = await JobRole.findById(req.params.jobRoleId);
    if (!jobRole) {
      return res.status(404).json({ message: 'Job role not found!' });
    }

    // Get all student data
    const profile = await ExpertiseProfile.findOne({ user_id: req.user.id });
    const scores = await ExpertiseScore.find({ user_id: req.user.id });
    const gapAnalysis = await GapAnalysis.findOne({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });
    const learningPaths = await LearningPath.find({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });
    const documents = await Document.find({
      user_id: req.user.id,
      verification_status: 'verified'
    });

    if (!profile) {
      return res.status(404).json({
        message: 'No expertise profile found! Fill expertise form first.'
      });
    }

    // ── Calculate features ──

    const total_skills = profile.skills.length;
    const verified_skills = profile.skills.filter(s => s.verified).length;
    const certified_skills = profile.skills.filter(s => s.is_certified).length;

    const avg_quiz_score = profile.skills.length > 0
      ? Math.round(
          profile.skills.reduce((sum, s) => sum + (s.quiz_score || 0), 0) /
          profile.skills.length
        )
      : 0;

    const evidence_score = Math.min(
      documents.reduce((sum, d) => sum + d.evidence_score, 0),
      100
    );

    const must_have_met = gapAnalysis
      ? gapAnalysis.skill_gaps.filter(s => s.is_met && s.importance === 'Must Have').length
      : 0;

    const must_have_total = gapAnalysis
      ? gapAnalysis.skill_gaps.filter(s => s.importance === 'Must Have').length
      : jobRole.required_skills.filter(s => s.importance === 'Must Have').length;

    const overall_gap_match = gapAnalysis?.overall_match || 0;

    const years_experience = profile.skills.length > 0
      ? Math.round(
          profile.skills.reduce((sum, s) => sum + (s.years_of_experience || 0), 0) /
          profile.skills.length
        )
      : 0;

    const learning_completion = learningPaths.length > 0
      ? Math.round(
          learningPaths.reduce((sum, p) => sum + p.completion_percentage, 0) /
          learningPaths.length
        )
      : 0;

    const features = {
      total_skills,
      verified_skills,
      avg_quiz_score,
      certified_skills,
      evidence_score,
      must_have_met,
      must_have_total,
      overall_gap_match,
      years_experience,
      learning_completion
    };

    // ── Skill-wise comparison ──
    const skill_comparison = jobRole.required_skills.map(reqSkill => {
      const studentSkill = profile.skills.find(
        s => s.skill_name.toLowerCase() === reqSkill.skill_name.toLowerCase()
      );
      const studentScore_obj = scores.find(
        s => s.skill_name.toLowerCase() === reqSkill.skill_name.toLowerCase()
      );

      const required_score = proficiencyToScore(reqSkill.required_proficiency);
      const student_score = studentScore_obj?.total_score ||
        proficiencyToScore(studentSkill?.proficiency_level) || 0;

      const gap = Math.max(0, required_score - student_score);
      const match = student_score >= required_score;

      return {
        skill_name: reqSkill.skill_name,
        student_score,
        job_required_score: required_score,
        match,
        gap
      };
    });

    // ── AI Prediction ──
    const readiness_score = predictReadiness(features);
    const readiness_label = getReadinessLabel(readiness_score);
    const confidence = getConfidence(features);

    // ── Profile scores ──
    const student_profile_score = Math.round(
      (avg_quiz_score * 0.4) +
      (evidence_score * 0.3) +
      (verified_skills / Math.max(total_skills, 1) * 100 * 0.3)
    );

    const match_percentage = overall_gap_match;

    // ── Generate insights ──
    const { strengths, weaknesses, suggestions } = generateInsights(
      features, skill_comparison, profile
    );

    // ── Save prediction ──
    const existing = await PlacementReadiness.findOne({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });

    let prediction;
    const predData = {
      user_id: req.user.id,
      user_email: req.user.email,
      job_role_id: req.params.jobRoleId,
      role_title: jobRole.role_title,
      features,
      readiness_score,
      readiness_label,
      confidence,
      student_profile_score,
      job_profile_score: 100,
      match_percentage,
      skill_comparison,
      strengths,
      weaknesses,
      ai_suggestions: suggestions,
      predicted_at: new Date()
    };

    if (existing) {
      Object.assign(existing, predData);
      prediction = await existing.save();
    } else {
      prediction = await PlacementReadiness.create(predData);
    }

    res.status(200).json({
      message: 'AI Prediction complete!',
      prediction
    });

  } catch (err) {
    console.error('AI prediction error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET my predictions
router.get('/my-predictions', authMiddleware, async (req, res) => {
  try {
    const predictions = await PlacementReadiness.find({
      user_id: req.user.id
    }).sort({ readiness_score: -1 });

    res.status(200).json({
      message: 'Predictions fetched!',
      predictions
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET all predictions (TNP Officer)
router.get('/all-predictions', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'tnp_officer') {
      return res.status(403).json({ message: 'Access denied!' });
    }

    const predictions = await PlacementReadiness.find()
      .sort({ readiness_score: -1 });

    res.status(200).json({
      message: 'All predictions fetched!',
      predictions
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;