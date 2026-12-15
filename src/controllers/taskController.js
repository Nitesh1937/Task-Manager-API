const mongoose = require("mongoose");
const Task = require("../models/Task");

const UPDATABLE_FIELDS = ["title", "description", "isCompleted", "dueDate"];

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function extractAllowedUpdates(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }

  return UPDATABLE_FIELDS.reduce((acc, key) => {
    if (body[key] !== undefined) {
      acc[key] = body[key];
    }
    return acc;
  }, {});
}

// Create a single task or insert a batch of tasks
async function addTask(req, res, next) {
  try {
    const payload = req.body;

    if (!payload || typeof payload !== "object") {
      return res.status(400).json({
        message: "Request body must be a valid JSON object or array."
      });
    }

    if (Array.isArray(payload)) {
      if (payload.length === 0) {
        return res.status(400).json({
          message: "Provide at least one task item in the request array."
        });
      }

      const createdTasks = await Task.insertMany(payload);

      return res.status(201).json({
        message: "Batch of tasks added successfully.",
        count: createdTasks.length,
        tasks: createdTasks
      });
    }

    const { title, description, isCompleted, dueDate } = payload;

    if (!hasText(title)) {
      return res.status(400).json({
        message: "A non-empty task title is required."
      });
    }

    if (isCompleted !== undefined && typeof isCompleted !== "boolean") {
      return res.status(400).json({
        message: "Field 'isCompleted' must be a boolean (true or false)."
      });
    }

    const newTask = await Task.create({
      title,
      description,
      isCompleted,
      dueDate
    });

    return res.status(201).json({
      message: "New task added successfully.",
      task: newTask
    });
  } catch (err) {
    next(err);
  }
}

// Retrieve tasks, optionally filtered by completion state
async function listTasks(req, res, next) {
  try {
    const queryFilter = {};
    const rawCompleted =
      req.query.completed !== undefined
        ? req.query.completed
        : req.query.isCompleted;

    if (rawCompleted !== undefined) {
      if (rawCompleted !== "true" && rawCompleted !== "false") {
        return res.status(400).json({
          message:
            "Completion filter must be either 'true' or 'false' (e.g. ?completed=true)."
        });
      }

      queryFilter.isCompleted = rawCompleted === "true";
    }

    const tasks = await Task.find(queryFilter).sort({ createdAt: -1 });

    return res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (err) {
    next(err);
  }
}

// Retrieve a single task using its MongoDB ID
async function fetchTaskById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "The provided task ID format is invalid."
      });
    }

    const foundTask = await Task.findById(id);

    if (!foundTask) {
      return res.status(404).json({
        message: "No task matched the given ID."
      });
    }

    return res.status(200).json({
      task: foundTask
    });
  } catch (err) {
    next(err);
  }
}

// Partially update an existing task
async function modifyTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "The provided task ID format is invalid."
      });
    }

    const changes = extractAllowedUpdates(req.body);

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({
        message: "Request body contains no updatable task fields."
      });
    }

    if (changes.title !== undefined && !hasText(changes.title)) {
      return res.status(400).json({
        message: "Updated task title cannot be blank."
      });
    }

    if (
      changes.isCompleted !== undefined &&
      typeof changes.isCompleted !== "boolean"
    ) {
      return res.status(400).json({
        message: "Field 'isCompleted' must be a boolean (true or false)."
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, changes, {
      returnDocument: "after",
      runValidators: true
    });

    if (!updatedTask) {
      return res.status(404).json({
        message: "No task matched the given ID."
      });
    }

    return res.status(200).json({
      message: "Task changes saved successfully.",
      task: updatedTask
    });
  } catch (err) {
    next(err);
  }
}

// Remove a task by its ID
async function removeTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: "The provided task ID format is invalid."
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({
        message: "No task matched the given ID."
      });
    }

    return res.status(200).json({
      message: "Task removed successfully.",
      id: deletedTask._id
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  addTask,
  listTasks,
  fetchTaskById,
  modifyTask,
  removeTask
};
