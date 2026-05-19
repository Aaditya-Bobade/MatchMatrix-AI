const express = require("express");
const interviewRouter = express.Router();
const authMiddleware = require("../middleware/auth.middleware.js");
const upload = require("../middleware/file.middleware.js");
const {generateInterviewReportController, getReportById, getReports, generateResumePdfController} = require("../controllers/interview.controller.js");

interviewRouter.post("/",authMiddleware,upload.single("resume"),generateInterviewReportController)
interviewRouter.get("/", authMiddleware, getReports);
interviewRouter.get("/report/:id", authMiddleware, getReportById);
interviewRouter.post("/resume/pdf/:interviewReportId", authMiddleware, generateResumePdfController);

module.exports = interviewRouter;