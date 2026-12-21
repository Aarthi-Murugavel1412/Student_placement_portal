const express = require('express');
const router = express.Router();
const { mongoose: StudentProfile } = require('../models/StudentProfile');
const User = require('../models/User');
const ExpertiseScore = require('../models/ExpertiseScore');
const AILabStudent = require('../models/AILabStudent');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/placement/filter-arrears
 * @desc    Get students from CSE, ECE, ME with exactly 1 arrear
 * @access  Private (TNP, Faculty)
 */
router.get('/filter-arrears', authMiddleware, roleMiddleware(['tnp_officer', 'faculty', 'recruiter']), async (req, res) => {
    try {
        const eligibleProfiles = await StudentProfile.find({
            department: { $in: ['CSE', 'ECE', 'ME'] },
            arrears: 1
        }).populate('user_id', 'email full_name');

        const students = eligibleProfiles.map(profile => {
            const decrypted = profile.getDecrypted();
            return {
                _id: profile._id,
                full_name: profile.full_name,
                department: profile.department,
                arrears: profile.arrears,
                email: profile.user_id ? profile.user_id.email : 'N/A',
                cgpa: decrypted.cgpa,
                is_placement_eligible: profile.is_placement_eligible
            };
        });

        res.status(200).json({
            message: 'Eligible students fetched successfully!',
            count: students.length,
            students: students
        });
    } catch (err) {
        console.error('Filter error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   POST /api/placement/update-eligibility
 * @desc    Batch update placement eligibility status
 * @access  Private (TNP)
 */
router.post('/update-eligibility', authMiddleware, roleMiddleware(['tnp_officer']), async (req, res) => {
    const { studentIds, isEligible } = req.body;

    if (!Array.isArray(studentIds)) {
        return res.status(400).json({ message: 'studentIds must be an array' });
    }

    try {
        await StudentProfile.updateMany(
            { _id: { $in: studentIds } },
            { $set: { is_placement_eligible: isEligible, updated_at: Date.now() } }
        );

        // Also update the synced AILabStudent table if applicable
        await AILabStudent.updateMany(
            { _id: { $in: studentIds } },
            { $set: { is_eligible: isEligible, last_updated: Date.now() } }
        );

        res.status(200).json({
            message: `Successfully updated eligibility for ${studentIds.length} students!`
        });
    } catch (err) {
        console.error('Update eligibility error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/placement/filter-ai-lab
 * @desc    Filter students with ML knowledge, CGPA > 7, and AI Lab > 60% (Using Dedicated Table)
 * @access  Private (TNP, Faculty)
 */
router.get('/filter-ai-lab', authMiddleware, roleMiddleware(['tnp_officer', 'faculty', 'recruiter']), async (req, res) => {
    try {
        // Directly query the dedicated table for performance
        const filteredStudents = await AILabStudent.find().sort({ total_weighted_score: -1 });
        
        res.status(200).json({
            message: 'AI Lab eligible students fetched successfully!',
            count: filteredStudents.length,
            students: filteredStudents.map(s => ({
                ...s.toObject(),
                total_formula_score: s.total_weighted_score,
                is_placement_eligible: s.is_eligible
            }))
        });
    } catch (err) {
        console.error('Filter AI Lab error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
