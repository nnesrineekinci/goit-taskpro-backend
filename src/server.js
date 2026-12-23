import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const port = Number(process.env.PORT) || 3000;

try {
  await mongoose.connect(process.env.MONGODB_URL);
  createApp().listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
} catch (error) {
  console.error('Failed to start the server:', error.message);
  process.exit(1);
}
