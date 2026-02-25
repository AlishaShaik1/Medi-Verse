const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes Placeholder
app.get('/', (req, res) => {
    res.send('MediVerse API is running...');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/organ', require('./routes/organ'));
app.use('/api', require('./routes/general'));
app.use('/api/medicine', require('./routes/medicine'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/diet', require('./routes/diet'));
app.use('/api/prescriptions', require('./routes/prescriptions'));
app.use('/api/doctor', require('./routes/doctor_routes'));
app.use('/api/doctors', require('./routes/public_doctors'));


// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => {
        console.log('MongoDB Connected');
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => {
        console.error('MongoDB Connection Error:', err);
    });
