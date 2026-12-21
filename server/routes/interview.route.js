import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload, uploadAudio } from "../middlewares/multer.js";
import {
  analyzeResume,
  finishInterview,
  generateQuestion,
  submitAnswer,
  getMyInterview,
  getInterviewReport,
  transcribeAudio,
} from "../controllers/interview.controller.js";

const interviewRouter = express.Router();

interviewRouter.post("/resume", isAuth, upload.single("resume"), analyzeResume);
interviewRouter.post("/generate-questions", isAuth, generateQuestion);
interviewRouter.post("/transcribe", isAuth, uploadAudio.single("audio"), transcribeAudio);
interviewRouter.post("/submit-answer", isAuth, submitAnswer);
interviewRouter.post("/finish", isAuth, finishInterview);
interviewRouter.get("/get-interview", isAuth, getMyInterview);
interviewRouter.get("/report/:id", isAuth, getInterviewReport);

export default interviewRouter;