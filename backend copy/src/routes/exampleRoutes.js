import express from 'express';
import {
  testAPI,
  getExamples,
  getExample,
  createExample,
  updateExample,
  deleteExample,
} from '../controllers/exampleController.js';

const router = express.Router();

// Test route
router.get('/test', testAPI);

// CRUD routes
router.route('/examples')
  .get(getExamples)
  .post(createExample);

router.route('/examples/:id')
  .get(getExample)
  .put(updateExample)
  .delete(deleteExample);

export default router;
