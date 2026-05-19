const express = require("express");
const authRouter = require("./routes/auth.route.js");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const interviewRouter = require("./routes/interview.route.js");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

module.exports = app;
