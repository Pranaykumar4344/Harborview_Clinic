const mongoose = require('mongoose');

module.exports = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is empty. Add your Atlas connection string to .env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Atlas connected');
};
