const { Schema, model } = require("mongoose");

const MAX_TITLE_LENGTH = 100;

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "A title must be provided for the task."],
      trim: true,
      maxlength: [
        MAX_TITLE_LENGTH,
        `Title cannot exceed ${MAX_TITLE_LENGTH} characters.`
      ]
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    dueDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = model("Task", taskSchema);
