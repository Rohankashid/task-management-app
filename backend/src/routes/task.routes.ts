import { Router } from 'express';
import { validate } from '../middleware/validate';
import * as taskService from '../services/task.service';
import {
  createTaskSchema,
  ListTasksQuery,
  listTasksQuerySchema,
  taskIdParamSchema,
  updateTaskSchema,
} from '../validators/task.validator';

const router = Router();

router.get('/dashboard', async (_req, res, next) => {
  try {
    const stats = await taskService.getDashboardStats();
    res.json({ data: stats });
  } catch (error) {
    next(error);
  }
});

router.get('/', validate({ query: listTasksQuerySchema }), async (req, res, next) => {
  try {
    const result = await taskService.listTasks(req.query as unknown as ListTasksQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate({ params: taskIdParamSchema }), async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const task = await taskService.getTaskById(id);
    res.json({ data: task });
  } catch (error) {
    next(error);
  }
});

router.post('/', validate({ body: createTaskSchema }), async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({ data: task });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/:id',
  validate({ params: taskIdParamSchema, body: updateTaskSchema }),
  async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const task = await taskService.updateTask(id, req.body);
      res.json({ data: task });
    } catch (error) {
      next(error);
    }
  },
);

router.delete('/:id', validate({ params: taskIdParamSchema }), async (req, res, next) => {
  try {
    const id = String(req.params.id);
    await taskService.deleteTask(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
