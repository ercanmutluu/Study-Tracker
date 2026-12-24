import express from 'express';
import { Course } from '../models/Course.js';
import { Task } from '../models/Task.js';
import { HttpError } from '../middleware/HttpError.js';

export const coursesRouter = express.Router();

coursesRouter.get('/', async (req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
});

coursesRouter.get('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new HttpError(404, 'Course not found');
  res.json(course);
});

coursesRouter.post('/', async (req, res) => {
  const { name, code } = req.body ?? {};
  const course = await Course.create({ name, code });
  res.status(201).json(course);
});

coursesRouter.patch('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new HttpError(404, 'Course not found');
  const { name, code } = req.body ?? {};
  if (name !== undefined) course.name = name;
  if (code !== undefined) course.code = code;
  await course.save();
  res.json(course);
});

coursesRouter.delete('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new HttpError(404, 'Course not found');
  if (await Task.exists({ course: course._id })) {
    throw new HttpError(409, 'Course still has tasks');
  }
  await course.deleteOne();
  res.status(204).end();
});