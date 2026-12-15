const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const initializeDatabase = require("./config/db");
const Task = require("./models/Task");

const initialTasks = [
  {
    title: "Design Task API Endpoints",
    description: "Outline routes, request payloads, and response formats",
    isCompleted: false
  },
  {
    title: "Configure MongoDB Connection",
    description: "Verify environment variables and Mongoose setup",
    isCompleted: true
  },
  {
    title: "Write API Usage Documentation",
    description: "Document available endpoints and sample requests",
    isCompleted: false
  },
  {
    title: "Build Frontend Task List View",
    description: "Create reusable UI components for displaying tasks",
    isCompleted: true
  },
  {
    title: "Test Error Handling Middleware",
    description: "Confirm 400, 404, and 500 responses return valid JSON",
    isCompleted: false
  },
  {
    title: "Review Deployment Checklist",
    description: "Check dependencies, scripts, and production settings",
    isCompleted: true
  }
];

async function runSeed() {
  try {
    await initializeDatabase();

    const operations = initialTasks.map((item) => ({
      updateOne: {
        filter: { title: item.title },
        update: { $set: item },
        upsert: true
      }
    }));

    await Task.bulkWrite(operations);
    console.log(`Seed complete: ${initialTasks.length} tasks synced.`);
  } catch (err) {
    console.error("Failed to seed database:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
