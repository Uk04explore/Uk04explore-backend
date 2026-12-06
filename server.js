require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { bootstrapContent } = require('./utils/bootstrap');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`UK04 Explore API listening on port ${PORT}`);
      // Seed default website/app content + gallery once, then move bundled photos to Cloudinary.
      bootstrapContent();
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
})();
