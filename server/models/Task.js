import mongoose from 'mongoose';
import { toJSON } from './toJSON.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    status: {
      type: String,
      enum: ['todo', 'doing', 'done'],
      default: 'todo',
    },
    dueDate: Date,
  },
  { timestamps: true, toJSON },
);

export const Task = mongoose.model('Task', taskSchema);