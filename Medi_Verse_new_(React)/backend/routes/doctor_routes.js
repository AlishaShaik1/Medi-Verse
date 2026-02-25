const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @route   GET /api/doctor/dashboard/:userId
// @desc    Get doctor stats and ALL appointments
router.get('/dashboard/:userId', async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.params.userId });
        if (!doctor) return res.status(404).json({ msg: "Doctor profile not found" });

        const appointments = await Appointment.find({
            $or: [
                { doctor: doctor._id },
                { doctor: doctor.userId },
                { doctorName: doctor.name }
            ]
        }).sort({ date: 1, time: 1 })
            .populate('patient', 'name _id');

        res.json({ doctor, appointments });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Server Error" });
    }
});

// @route   PUT /api/doctor/availability
// @desc    Toggle availability
router.put('/availability', async (req, res) => {
    try {
        const { userId, isAvailable } = req.body;
        await Doctor.findOneAndUpdate({ userId }, { isAvailable });
        res.json({ msg: "Updated" });
    } catch (err) {
        res.status(500).json({ msg: "Server Error" });
    }
});

module.exports = router;
