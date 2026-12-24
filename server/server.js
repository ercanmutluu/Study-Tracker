import mongoose from 'mongoose';
import { app } from './app.js';
import { config } from './config.js';

try {
  await mongoose.connect(config.mongodbUri);
  console.log('Connected to MongoDB');
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`API listening on port ${config.port}`);
  });
} catch (error) {
  console.error('Could not connect to MongoDB', error);
  process.exit(1);
}