const express = require("express");
const {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    viewTaskSummary
} = require("../controllers/taskController");

const router = express.Router();

router.get("/", getTasks);

router.get("/stats", viewTaskSummary);

router.get("/:id", getTaskById);

router.post("/", createTask);

router.patch("/:id", updateTask);

router.delete("/:id", deleteTask);



module.exports = router;