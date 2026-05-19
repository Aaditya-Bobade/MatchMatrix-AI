import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

export const generateInterviewReport = async ({
  jobDescription,
  selfDescription,
  resumeFile,
}) => {
  const fileData = new FormData();
  fileData.append("jobDescription", jobDescription);
  fileData.append("selfDescription", selfDescription);
  fileData.append("resume", resumeFile);
  const response = await api.post("api/interview/", fileData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getInterviewReportById = async (interviewId) => {
  const response = await api.get(`api/interview/report/${interviewId}`);
  return response.data;
}

export const getInterviewReports = async () => {
  const response = await api.get("api/interview");
  return response.data;
}

export const generateResumePdf = async(interviewReportId) => {
  const response = await api.post(`api/interview/resume/pdf/${interviewReportId}`,null,{ responseType: 'blob' });
  return response.data;
}