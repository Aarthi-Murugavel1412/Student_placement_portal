const express = require('express');
const router = express.Router();
const Recommendation = require('../models/Recommendation');
const GapAnalysis = require('../models/GapAnalysis');
const { authMiddleware } = require('../middleware/authMiddleware');

// Resource database
const getResources = (skillName) => {
  const resources = {
    'Python': [
      { title: 'Python for Beginners', type: 'course', platform: 'Coursera', url: 'https://coursera.org', duration: '4 weeks', is_free: false },
      { title: 'Python Tutorial', type: 'youtube', platform: 'YouTube', url: 'https://youtube.com', duration: '6 hours', is_free: true },
      { title: 'HackerRank Python', type: 'practice', platform: 'HackerRank', url: 'https://hackerrank.com', duration: 'Self-paced', is_free: true }
    ],
    'React': [
      { title: 'React Complete Guide', type: 'course', platform: 'Udemy', url: 'https://udemy.com', duration: '40 hours', is_free: false },
      { title: 'React Official Docs', type: 'book', platform: 'React.dev', url: 'https://react.dev', duration: 'Self-paced', is_free: true },
      { title: 'React Tutorial - Traversy', type: 'youtube', platform: 'YouTube', url: 'https://youtube.com', duration: '2 hours', is_free: true }
    ],
    'MongoDB': [
      { title: 'MongoDB University', type: 'course', platform: 'MongoDB', url: 'https://university.mongodb.com', duration: '6 weeks', is_free: true },
      { title: 'MongoDB Crash Course', type: 'youtube', platform: 'YouTube', url: 'https://youtube.com', duration: '1 hour', is_free: true }
    ],
    'AWS': [
      { title: 'AWS Cloud Practitioner', type: 'course', platform: 'AWS', url: 'https://aws.amazon.com/training', duration: '6 hours', is_free: true },
      { title: 'AWS Solutions Architect', type: 'course', platform: 'Udemy', url: 'https://udemy.com', duration: '30 hours', is_free: false }
    ],
    'Machine Learning': [
      { title: 'ML Course - Andrew Ng', type: 'course', platform: 'Coursera', url: 'https://coursera.org', duration: '11 weeks', is_free: false },
      { title: 'Fast.ai', type: 'course', platform: 'Fast.ai', url: 'https://fast.ai', duration: '8 weeks', is_free: true }
    ],
    'Docker': [
      { title: 'Docker Mastery', type: 'course', platform: 'Udemy', url: 'https://udemy.com', duration: '20 hours', is_free: false },
      { title: 'Docker Tutorial', type: 'youtube', platform: 'YouTube', url: 'https://youtube.com', duration: '3 hours', is_free: true }
    ]
  };

  return resources[skillName] || [
    { title: `Learn ${skillName}`, type: 'course', platform: 'Coursera', url: 'https://coursera.org', duration: 'Self-paced', is_free: false },
    { title: `${skillName} Tutorial`, type: 'youtube', platform: 'YouTube', url: 'https://youtube.com', duration: '2 hours', is_free: true },
    { title: `${skillName} Practice`, type: 'practice', platform: 'HackerRank', url: 'https://hackerrank.com', duration: 'Self-paced', is_free: true }
  ];
};

// GENERATE recommendations from gap analysis
router.post('/generate/:jobRoleId', authMiddleware, async (req, res) => {
  try {
    const analysis = await GapAnalysis.findOne({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });

    if (!analysis) {
      return res.status(404).json({ message: 'Run gap analysis first!' });
    }

    // Delete old recommendations for this role
    await Recommendation.deleteMany({
      user_id: req.user.id,
      job_role_id: req.params.jobRoleId
    });

    // Generate recommendations for unmet skills
    const unmetSkills = analysis.skill_gaps.filter(s => !s.is_met);
    const recommendations = [];

    for (const skill of unmetSkills) {
      const priority = skill.importance === 'Must Have' ? 'High' :
        skill.importance === 'Good to Have' ? 'Medium' : 'Low';

      const rec = new Recommendation({
        user_id: req.user.id,
        job_role_id: req.params.jobRoleId,
        role_title: analysis.role_title,
        skill_name: skill.skill_name,
        category_name: skill.category_name,
        gap_score: skill.gap_score,
        priority,
        resources: getResources(skill.skill_name)
      });

      await rec.save();
      recommendations.push(rec);
    }

    res.status(200).json({
      message: `${recommendations.length} recommendations generated!`,
      recommendations
    });

  } catch (err) {
    console.error('Recommendation error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET my recommendations
router.get('/my-recommendations', authMiddleware, async (req, res) => {
  try {
    const recommendations = await Recommendation.find({
      user_id: req.user.id
    }).sort({ priority: 1, gap_score: -1 });

    res.status(200).json({
      message: 'Recommendations fetched!',
      recommendations
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ACCEPT recommendation
router.put('/accept/:id', authMiddleware, async (req, res) => {
  try {
    const rec = await Recommendation.findByIdAndUpdate(
      req.params.id,
      { is_accepted: true },
      { new: true }
    );
    res.status(200).json({ message: 'Recommendation accepted!', rec });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// COMPLETE recommendation
router.put('/complete/:id', authMiddleware, async (req, res) => {
  try {
    const rec = await Recommendation.findByIdAndUpdate(
      req.params.id,
      { is_completed: true, is_accepted: true },
      { new: true }
    );
    res.status(200).json({ message: 'Recommendation completed!', rec });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET acceptance rate stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const total = await Recommendation.countDocuments({ user_id: req.user.id });
    const accepted = await Recommendation.countDocuments({ user_id: req.user.id, is_accepted: true });
    const completed = await Recommendation.countDocuments({ user_id: req.user.id, is_completed: true });

    const acceptance_rate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    const completion_rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.status(200).json({
      message: 'Stats fetched!',
      stats: { total, accepted, completed, acceptance_rate, completion_rate }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;