const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.ATLAS_URI;
if (!uri) {
  console.error('ATLAS_URI is not set');
  process.exit(1);
}

mongoose.connect(uri).catch((err) => {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});
