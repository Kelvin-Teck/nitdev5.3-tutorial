const express = require("express");
const { authenticate } = require("../middlewares/auth");
const { getAllTasks, getATask, createTask } = require("../controllers/task");
const router = express.Router();

router.use(authenticate)

router.get("/tasks", getAllTasks);
router.get("/task/:id", getATask);

router.post("/task", createTask);

module.exports = router;
