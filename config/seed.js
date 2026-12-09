const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

/* Runs on every start; only adds data that is missing. */
module.exports = async () => {
  const email = (process.env.ADMIN_EMAIL || 'admin@harborview.com').toLowerCase();
  if (!(await User.findOne({ role: 'admin' }))) {
    await User.create({
      name: 'Clinic Admin',
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10),
      role: 'admin'
    });
    console.log('Admin account created:', email);
  }

  if (!(await Doctor.countDocuments())) {
    await Doctor.insertMany([
      { name: 'Dr. Maria Alvarez',  specialty: 'Family Medicine', years: 11, hours: [9, 17] },
      { name: 'Dr. Wei Chen',       specialty: 'Cardiology',      years: 15, hours: [10, 16] },
      { name: 'Dr. Ada Okafor',     specialty: 'Pediatrics',      years: 8,  hours: [9, 15] },
      { name: 'Dr. Sam Patel',      specialty: 'Dermatology',     years: 6,  hours: [11, 18] },
      { name: 'Dr. Lena Kowalski',  specialty: 'Family Medicine', years: 19, hours: [8, 14] }
    ]);
    console.log('Sample doctors added');
  }
};
