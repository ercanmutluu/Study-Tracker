import express from 'express';
import mongoose from 'mongoose';
import { Task } from '../models/Task.js';
import { Course } from '../models/Course.js';
import { HttpError } from '../middleware/HttpError.js';

export const tasksRouter = express.Router();

function toPositiveInt(value, fallback, field) {
  if (value === undefined) return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new HttpError(400, `Invalid ${field}`);
  }
  return number;
}

tasksRouter.get('/', async (req, res) => {
  const { status, course } = req.query;
  const page = toPositiveInt(req.query.page, 1, 'page');
  const limit = toPositiveInt(req.query.limit, 10, 'limit');
  if (limit > 50) throw new HttpError(400, 'Invalid limit');

  const filter = {};
  if (status !== undefined) {
    if (!['todo', 'doing', 'done'].includes(status)) throw new HttpError(400, 'Invalid status');
    filter.status = status;
  }
  if (course !== undefined) {
    if (!mongoose.isValidObjectId(course)) throw new HttpError(400, 'Invalid id');
    filter.course = course;
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('course'),
    Task.countDocuments(filter),
  ]);
  res.json({ items, page, limit, total });
});

tasksRouter.get('/:id', async (req, res) => {
  const task = await Task.findById(req.params.id).populate('course');
  if (!task) throw new HttpError(404, 'Task not found');
  res.json(task);
});

tasksRouter.post('/', async (req, res) => {
  const { title, course, status, dueDate } = req.body ?? {};
  if (course && !(await Course.findById(course))) {
    throw new HttpError(404, 'Course does not exist');
  }
  const task = await Task.create({ title, course, status, dueDate });
  await task.populate('course');
  res.status(201).json(task);
});

tasksRouter.patch('/:id', async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  const { title, status, dueDate } = req.body ?? {};
  if (title !== undefined) task.title = title;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;
  await task.save();
  await task.populate('course');
  res.json(task);
});

tasksRouter.delete('/:id', async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');
  res.status(204).end();
});