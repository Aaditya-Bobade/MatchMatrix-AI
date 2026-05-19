const pdfParse = require("pdf-parse");
const {
  generateInterviewReport,
  generateResumePdf,
} = require("../services/ai.service.js");
const interviewReportModel = require("../models/interviewReport.model.js");

const generateInterviewReportController = async (req, res) => {
  try {
    const resumeFile = req.file;
    const { selfDescription, jobDescription } = req.body;
    const resumeContent = await new pdfParse.PDFParse(
      Uint8Array.from(resumeFile.buffer),
    ).getText();
    console.log(resumeContent);
    const interviewReportByAi = await generateInterviewReport({
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
    });
    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
      ...interviewReportByAi,
    });

    res.status(200).json({
      message: "Interview report generated successfully",
      interviewReport,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate interview report" });
  }
};

const getReportById = async (req, res) => {
  try {
    const interviewId = req.params.id;
    const interviewReport = await interviewReportModel.findOne({
      _id: interviewId,
      user: req.user.id,
    });
    if (!interviewReport) {
      return res.status(404).json({ message: "Report not found" });
    }
    res.status(200).json({ interviewReport });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to get interview report" });
  }
};

const getReports = async (req, res) => {
  try {
    const interviewReports = await interviewReportModel
      .find({ user: req.user.id })
      .sort({
        createdAt: -1,
      })
      .select(
        "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan",
      );
    if (!interviewReports) {
      return res.status(404).json({ message: "interviewReports not found" });
    }
    res.status(200).json({ interviewReports });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to get interview reports" });
  }
};

const generateResumePdfController = async (req, res) => {
  try {
    const { interviewReportId } = req.params;
    const report = await interviewReportModel.findById(interviewReportId);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    const { resume, selfDescription, jobDescription } = report;
    const pdfBuffer = await generateResumePdf({
      resume,
      selfDescription,
      jobDescription,
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=resume_${report._id}.pdf`,
    });

    res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate resume pdf" });
  }
};

module.exports = {
  generateInterviewReportController,
  getReportById,
  getReports,
  generateResumePdfController,
};
