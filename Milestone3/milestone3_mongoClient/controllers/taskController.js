const { MongoClient, ObjectId } = require("mongodb");

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

let getTasks = async (req, res, next) => {
    try {
        await client.connect();
        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let tasklist = [];
        let priority = req.query.priority;
        let status = req.query.status;
        let search = req.query.search;
        let sort = req.query.sort;

        if (priority) {
            tasklist = await tasks.find({ priority }).toArray();
        } else if (status) {
            tasklist = await tasks.find({ status }).toArray();
        } else if (search) {
            tasklist = await tasks.find({
                title: { $regex: search, $options: "i" }
            }).toArray();
        } else if (sort) {
            tasklist = await tasks.find().sort({ dueDate: -1 }).toArray();
        } else {
            tasklist = await tasks.find().toArray();
        }

        res.json(tasklist);
    } catch (err) {
        next(err);
    }
};

let getTaskById = async (req, res, next) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            let err = new Error("Invalid Task ID");
            err.statusCode = 400;
            throw err;
        }

        await client.connect();
        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let task = await tasks.findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!task) {
            let err = new Error("Task not found");
            err.statusCode = 404;
            throw err;
        }

        res.json(task);
    } catch (err) {
        next(err);
    }
};

let createTask = async (req, res, next) => {
    try {
        const { title, priority, status, description, dueDate } = req.body;

        validateRequired(title, "title");
        validateRequired(priority, "priority");
        validateRequired(status, "status");
        validateRequired(description, "description");
        validateRequired(dueDate, "dueDate");

        validatePriority(priority);
        validateStatus(status);

        await client.connect();
        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let result = await tasks.insertOne({
            title, priority, status, description, dueDate
        });

        res.json({
            message: "Inserted Successfully",
            data: result
        });
    } catch (err) {
        next(err);
    }
};

let updateTask = async (req, res, next) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            let err = new Error("Invalid Task ID");
            err.statusCode = 400;
            throw err;
        }

        const allowedFields = [
            "title", "priority", "status", "description", "dueDate"
        ];

        let updateData = {};

        for (let key of allowedFields) {
            if (req.body[key] !== undefined) {
                if (typeof req.body[key] !== "string" ||
                    req.body[key].trim().length === 0) {
                    let err = new Error(key + " cannot be empty");
                    err.statusCode = 400;
                    throw err;
                }
                updateData[key] = req.body[key];
            }
        }

        if (Object.keys(updateData).length === 0) {
            let err = new Error("Provide at least one field to update");
            err.statusCode = 400;
            throw err;
        }

        if (updateData.priority) validatePriority(updateData.priority);
        if (updateData.status) validateStatus(updateData.status);

        await client.connect();
        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let result = await tasks.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) {
            let err = new Error("Task not found");
            err.statusCode = 404;
            throw err;
        }

        res.json({
            message: "Task Updated Successfully",
            data: result
        });
    } catch (err) {
        next(err);
    }
};

let deleteTask = async (req, res, next) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            let err = new Error("Invalid Task ID");
            err.statusCode = 400;
            throw err;
        }

        await client.connect();
        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let result = await tasks.deleteOne({
            _id: new ObjectId(req.params.id)
        });

        if (result.deletedCount === 0) {
            let err = new Error("Task not found");
            err.statusCode = 404;
            throw err;
        }

        res.json({
            message: "Task Deleted Successfully",
            data: result
        });
    } catch (err) {
        next(err);
    }
};

let validateRequired = (str, key) => {
    if (typeof str !== "string" || str.trim().length === 0) {
        let err = new Error(key + " is required");
        err.statusCode = 400;
        throw err;
    }
};

let validatePriority = (str) => {
    let arr = ["low", "medium", "high"];
    if (!arr.includes(str)) {
        let err = new Error("priority should be one of " + arr);
        err.statusCode = 400;
        throw err;
    }
};

let validateStatus = (str) => {
    let arr = ["pending", "progress", "completed"];
    if (!arr.includes(str)) {
        let err = new Error("status should be one of " + arr);
        err.statusCode = 400;
        throw err;
    }
};

let getTaskStats = async (req, res, next) => {
    try {
        await client.connect();

        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        const totalTasks = await tasks.countDocuments();

        const pendingTasks = await tasks.countDocuments({
            status: "pending"
        });

        const progressTasks = await tasks.countDocuments({
            status: "progress"
        });

        const completedTasks = await tasks.countDocuments({
            status: "completed"
        });

        const highPriority = await tasks.countDocuments({
            priority: "high"
        });

        const mediumPriority = await tasks.countDocuments({
            priority: "medium"
        });

        const lowPriority = await tasks.countDocuments({
            priority: "low"
        });

        res.json({
            totalTasks,
            pendingTasks,
            progressTasks,
            completedTasks,
            highPriority,
            mediumPriority,
            lowPriority
        });

    } catch (err) {
        next(err);
    }
};

module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    getTaskStats
};