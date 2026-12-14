const router = require('express').Router();
const controller = require('../controllers/taskController');
const { validateId, validateTask, validateStatus } = require('../middleware/validate');

router
  .route('/')
  .get(controller.getTasks)
  .post(validateTask(), controller.createTask);

router
  .route('/:id')
  .all(validateId)
  .get(controller.getTaskById)
  .put(validateTask(), controller.replaceTask)
  .patch(validateTask(true), controller.updateTask)
  .delete(controller.deleteTask);

router.patch('/:id/status', validateId, validateStatus, controller.updateStatus);

module.exports = router;
