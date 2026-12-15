const express = require("express");
const cors = require("cors");

const taskRouter = require("./routes/taskRoutes");
const {
  handleNotFound,
  handleServerError
} = require("./middleware/errorMiddleware");

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Task Manager REST API is active."
  });
});

// Diagnostic route to verify 500 error handling
app.get("/api/test-error", (req, res, next) => {
  next(new Error("Simulated server failure"));
});

// Mount task endpoints
app.use("/api/tasks", taskRouter);

// Fallback for unmatched routes and global error handler
app.use(handleNotFound);
app.use(handleServerError);

module.exports = app;
