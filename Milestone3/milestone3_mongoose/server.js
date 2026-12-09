const express = require("express");
const taskRoutes = require("./routes/taskRoutes");
const connectDB = require('./config/db')

const app = express();

app.use(express.json());

app.use("/api/tasks", taskRoutes);

let errMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message
    });
};

app.use(errMiddleware);

const startServer = async () => {
    await connectDB();

    app.listen(3000, () => {
        console.log("Server started in port no 3000");
    });
};

startServer();