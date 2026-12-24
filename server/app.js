import express from 'express';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(express.json());

// router'lar buraya gelecek

app.use(notFound);
app.use(errorHandler);