const express = require('express');
const router = express.Router();
const LearningPath = require('../models/LearningPath.js');
const GapAnalysis = require('../models/GapAnalysis');
const { authMiddleware } = require('../middleware/authMiddleware');

// GENERATE learning path
router.post('/generate/:jobRoleId', authMiddleware, async (req, res) => {
  try {
    const analysis = await GapAnalysis.findOne({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });

    if (!analysis) {
      return res.status(404).json({ message: 'Run gap analysis first!' });
    }

    // Delete old learning path
    await LearningPath.deleteMany({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });

    // Sort unmet skills by priority
    const unmetSkills = analysis.skill_gaps
      .filter(s => !s.is_met)
      .sort((a, b) => {
        const order = { 'Must Have': 0, 'Good to Have': 1, 'Optional': 2 };
        return order[a.importance] - order[b.importance];
      });

    // Build steps
    const steps = unmetSkills.map((skill, i) => ({
      step_number: i + 1,
      skill_name: skill.skill_name,
      target_proficiency: skill.required_proficiency,
      resources: [
        { title: `Learn ${skill.skill_name}`, url: 'https://coursera.org', platform: 'Coursera' },
        { title: `${skill.skill_name} Practice`, url: 'https://hackerrank.com', platform: 'HackerRank' }
      ],
      is_completed: false
    }));

    // Estimate days (7 days per skill)
    const estimated_days = steps.length * 7;

    const learningPath = await LearningPath.create({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId,
      role_title: analysis.role_title,
      total_steps: steps.length,
      completed_steps: 0,
      completion_percentage: 0,
      estimated_days,
      steps
    });

    res.status(201).json({
      message: 'Learning path generated!',
      learning_path: learningPath
    });

  } catch (err) {
    console.error('Learning path error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET my learning paths
router.get('/my-paths', authMiddleware, async (req, res) => {
  try {
    const paths = await LearningPath.find({ user_id: req.user.id });
    res.status(200).json({ message: 'Learning paths fetched!', paths });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// COMPLETE a step
router.put('/complete-step/:pathId/:stepNumber', authMiddleware, async (req, res) => {
  try {
    const path = await LearningPath.findOne({
      _id: req.params.pathId,
      user_id: req.user.id
    });

    if (!path) return res.status(404).json({ message: 'Path not found!' });

    const stepIndex = path.steps.findIndex(
      s => s.step_number === parseInt(req.params.stepNumber)
    );

    if (stepIndex !== -1) {
      path.steps[stepIndex].is_completed = true;
      path.steps[stepIndex].completed_at = new Date();
    }

    path.completed_steps = path.steps.filter(s => s.is_completed).length;
    path.completion_percentage = Math.round(
      (path.completed_steps / path.total_steps) * 100
    );
    path.updated_at = new Date();

    await path.save();

    res.status(200).json({
      message: 'Step completed!',
      completion_percentage: path.completion_percentage
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;