import mongoose from 'mongoose';
import { Course } from './models/Course.js';
import { Task } from './models/Task.js';

const data = [
  { code: 'WEB101', name: 'Web Programming', tasks: ['Write the Express API', 'Build the React client'] },
  { code: 'DB201', name: 'Database Systems', tasks: ['Read the indexing chapter'] },
  { code: 'MAT102', name: 'Linear Algebra', tasks: ['Solve problem set 3'] },
];

await mongoose.connect(process.env.MONGODB_URI);
for (const { code, name, tasks } of data) {
  const course = await Course.findOneAndUpdate(
    { code },
    { $setOnInsert: { code, name } },
    { upsert: true, returnDocument: 'after' },
  );
  for (const title of tasks) {
    await Task.updateOne(
      { title, course: course._id },
      { $setOnInsert: { title, course: course._id } },
      { upsert: true },
    );
  }
}
console.log('Seed finished');
await mongoose.disconnect();
