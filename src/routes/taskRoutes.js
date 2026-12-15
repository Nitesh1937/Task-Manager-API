const express = require("express");
const {
  addTask,
  listTasks,
  fetchTaskById,
  modifyTask,
  removeTask
} = require("../controllers/taskController");

const taskRouter = express.Router();

taskRouter.route("/").get(listTasks).post(addTask);

taskRouter
  .route("/:id")
  .get(fetchTaskById)
  .put(modifyTask)
  .patch(modifyTask)
  .delete(removeTask);

module.exports = taskRouter;
