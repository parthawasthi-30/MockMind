import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";
import maleVideo from "../assets/male-ai.mp4";
import femaleVideo from "../assets/female-ai.mp4";
import Timer from "./Timer.jsx";
import { ServerUrl } from "../config.js";

const SEGMENT_MS = 8000;
const MIN_AUDIO_BYTES = 2000;

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions, userName } = interviewData;
  const total = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isIntroPhase, setIsIntroPhase] = useState(true);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);
  const [voice, setVoice] = useState(null);
  const [voiceGender, setVoiceGender] = useState("female");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const segmentRef = useRef(null);
  const segmentTimerRef = useRef(null);
  const listeningRef = useRef(false);
  const micPrefRef = useRef(true);
  const aiSpeakingRef = useRef(false);
  const busyRef = useRef(false);
  const answerRef = useRef("");
  const feedbackRef = useRef("");
  const isSubmittingRef = useRef(false);
  const pendingRef = useRef([]);
  const submitAnswerRef = useRef(null);

  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;
  const currentQuestion = questions[currentIndex];

  // Pick a voice
  useEffect(() => {
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      const female = voices.find((v) => /zira|samantha|zara|female/i.test(v.name));
      const male = voices.find((v) => /david|mark|male/i.test(v.name));

      if (female) {
        setVoice(female);
        setVoiceGender("female");
      } else if (male) {
        setVoice(male);
        setVoiceGender("male");
      } else {
        setVoice(voices[0]);
        setVoiceGender("female");
      }
    };

    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      listeningRef.current = false;
      clearTimeout(segmentTimerRef.current);
      const seg = segmentRef.current;
      if (seg && seg.recorder.state !== "inactive") {
        seg.discard = true;
        seg.recorder.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const appendAnswer = (text) => {
    const next = (answerRef.current + " " + text).trim();
    answerRef.current = next;
    setAnswer(next);
  };

  const transcribeBlob = async (blob) => {
    try {
      const form = new FormData();
      form.append("audio", blob, "chunk.webm");
      const { data } = await axios.post(ServerUrl + "/api/interview/transcribe", form, {
        withCredentials: true,
      });
      const text = (data.text || "").trim();
      if (text) appendAnswer(text);
    } catch (err) {
      console.log("[mic] transcription failed:", err);
    }
  };

  // Record one clip of SEGMENT_MS, send it, then start the next clip
  const beginSegment = () => {
    const stream = streamRef.current;
    if (!stream || !listeningRef.current) return;

    const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];

    let resolveStopped;
    const stopped = new Promise((r) => (resolveStopped = r));
    const seg = { recorder, discard: false, stopped };
    segmentRef.current = seg;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      clearTimeout(segmentTimerRef.current);

      if (!seg.discard) {
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (blob.size >= MIN_AUDIO_BYTES) {
          pendingRef.current.push(transcribeBlob(blob));
        }
      }

      resolveStopped();

      if (segmentRef.current === seg && listeningRef.current) {
        beginSegment();
      } else if (segmentRef.current === seg) {
        setIsRecording(false);
      }
    };

    recorder.start();
    setIsRecording(true);

    segmentTimerRef.current = setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, SEGMENT_MS);
  };

  const startRecording = async () => {
    if (!micPrefRef.current || aiSpeakingRef.current || listeningRef.current) return;

    try {
      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      listeningRef.current = true;
      beginSegment();
    } catch (err) {
      console.log("[mic] could not start recording:", err);
    }
  };

  const stopListening = async (discard = false) => {
    listeningRef.current = false;
    clearTimeout(segmentTimerRef.current);

    const seg = segmentRef.current;
    if (!seg) {
      setIsRecording(false);
      return;
    }

    seg.discard = discard;
    if (seg.recorder.state !== "inactive") seg.recorder.stop();
    await seg.stopped;

    if (!discard) {
      await Promise.allSettled(pendingRef.current);
      pendingRef.current = [];
    }
    setIsRecording(false);
  };

  const toggleMic = async () => {
    const next = !micPrefRef.current;
    micPrefRef.current = next;
    setIsMicOn(next);

    if (next) {
      await startRecording();
    } else {
      await stopListening(false);
    }
  };

  const speak = (text) =>
    new Promise((resolve) => {
      if (!window.speechSynthesis || !voice) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      utterance.volume = 1;

      utterance.onstart = () => {
        aiSpeakingRef.current = true;
        setIsAIPlaying(true);
        setSubtitle(text);
        stopListening(true);
        videoRef.current?.play();
      };

      utterance.onend = () => {
        aiSpeakingRef.current = false;
        setIsAIPlaying(false);
        setSubtitle("");
        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }
        resolve();
      };

      utterance.onerror = () => resolve();

      window.speechSynthesis.speak(utterance);
    });

  useEffect(() => {
    if (!voice || busyRef.current) return;
    busyRef.current = true;

    const run = async () => {
      try {
        if (isIntroPhase) {
          await speak(`Hi ${userName}, it's great to meet you today. I hope you're feeling confident and ready.`);
          await speak("I'll ask you a few questions. Just answer naturally, and take your time. Let's begin.");
          setIsIntroPhase(false);
          return;
        }

        await new Promise((r) => setTimeout(r, 800));
        if (currentIndex === total - 1) {
          await speak("Alright, this one might be a bit more challenging.");
        }
        await speak(questions[currentIndex].question);
        setTimeLeft(questions[currentIndex].timeLimit || 60);
        await startRecording();
      } finally {
        busyRef.current = false;
      }
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice, isIntroPhase, currentIndex]);

  useEffect(() => {
    if (isIntroPhase || isAIPlaying || feedback) return;
    const id = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [isIntroPhase, isAIPlaying, feedback, currentIndex]);

  useEffect(() => {
    feedbackRef.current = feedback;
  }, [feedback]);

  const finishInterview = async () => {
    try {
      const { data } = await axios.post(
        ServerUrl + "/api/interview/finish",
        { interviewId },
        { withCredentials: true }
      );
      onFinish(data);
    } catch (err) {
      console.log(err);
    }
  };

  const submitAnswer = async () => {
    if (isSubmittingRef.current || feedbackRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      await stopListening(false);

      const finalAnswer = answerRef.current.trim();
      const { data } = await axios.post(
        ServerUrl + "/api/interview/submit-answer",
        {
          interviewId,
          questionIndex: currentIndex,
          answer: finalAnswer,
          timeTaken: currentQuestion.timeLimit - timeLeft,
        },
        { withCredentials: true }
      );

      feedbackRef.current = data.feedback;
      setFeedback(data.feedback);
      await speak(data.feedback);
    } catch (err) {
      console.log(err);
      const msg = "Could not evaluate this answer. Please continue to the next question.";
      feedbackRef.current = msg;
      setFeedback(msg);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  submitAnswerRef.current = submitAnswer;

  useEffect(() => {
    if (isIntroPhase || timeLeft !== 0 || feedback || isSubmitting) return;
    submitAnswerRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const handleNext = async () => {
    answerRef.current = "";
    setAnswer("");
    feedbackRef.current = "";
    setFeedback("");

    if (currentIndex + 1 >= total) {
      await speak("Thank you, that was the last question.");
      await finishInterview();
      return;
    }

    setTimeLeft(questions[currentIndex + 1].timeLimit || 60);
    await speak("Alright, let's move to the next question.");
    setCurrentIndex((i) => i + 1);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#e2e2e0] p-4 sm:p-6">
      <div className="flex min-h-[80vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-[#0e2931]/10 bg-white shadow-2xl lg:flex-row">
        <div className="flex w-full flex-col items-center space-y-6 bg-[#f4f4f3] p-6 lg:w-[35%]">
          <video
            src={videoSource}
            key={videoSource}
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            className="h-auto w-full rounded-2xl object-cover"
          />
          {subtitle && (
            <div className="w-full rounded-2xl border border-[#0e2931]/10 bg-white p-4 shadow-sm">
              <p className="text-center text-sm font-medium leading-relaxed text-[#0e2931] sm:text-base">
                {subtitle}
              </p>
            </div>
          )}
        </div>

        <div className="w-full space-y-5 border-[#0e2931]/10 p-6 lg:w-[25%] lg:border-l">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0e2931]/60">
              Interview status
            </span>
            <div className="flex items-center gap-2">
              {isAIPlaying && (
                <span className="rounded-full bg-[#2b7574]/15 px-3 py-1 text-xs font-semibold text-[#12484c]">
                  AI speaking
                </span>
              )}
              {isRecording && (
                <span className="rounded-full bg-[#861211]/10 px-3 py-1 text-xs font-semibold text-[#861211]">
                  Listening
                </span>
              )}
            </div>
          </div>
          <div className="h-px bg-[#0e2931]/10" />
          <div className="flex justify-center">
            <Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit} />
          </div>
          <div className="h-px bg-[#0e2931]/10" />
          <div className="grid grid-cols-2 gap-6 text-center">
            <div>
              <span className="block text-3xl font-black text-[#12484c]">{currentIndex + 1}</span>
              <span className="text-xs uppercase tracking-wider text-[#0e2931]/50">Current question</span>
            </div>
            <div>
              <span className="block text-3xl font-black text-[#12484c]">{total}</span>
              <span className="text-xs uppercase tracking-wider text-[#0e2931]/50">Total questions</span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-6 md:p-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/50">02 / Interview</p>
          <h2 className="mb-6 text-2xl font-black uppercase tracking-tight text-[#0e2931] sm:text-3xl">
            AI <span className="font-serif font-normal italic normal-case text-[#2b7574]">smart interview</span>
          </h2>

          {!isIntroPhase && currentQuestion && (
            <div className="mb-6 rounded-2xl border border-[#0e2931]/10 bg-[#f4f4f3] p-4 sm:p-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#0e2931]/50 sm:text-sm">
                Question {currentIndex + 1} of {total}
              </p>
              <div className="text-base font-semibold leading-relaxed text-[#0e2931] sm:text-lg">
                {currentQuestion.question}
              </div>
            </div>
          )}

          <textarea
            placeholder="Speak or type your answer here..."
            onChange={(e) => {
              answerRef.current = e.target.value;
              setAnswer(e.target.value);
            }}
            value={answer}
            disabled={!!feedback}
            className="min-h-[200px] flex-1 resize-none rounded-2xl border border-[#0e2931]/15 bg-[#f4f4f3] p-4 text-[#0e2931] outline-none transition focus:border-[#2b7574] focus:ring-2 focus:ring-[#2b7574]/30 sm:p-6"
          />

          {!feedback ? (
            <div className="mt-6 flex items-center gap-4">
              <motion.button
                onClick={toggleMic}
                whileTap={{ scale: 0.9 }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0e2931] text-white shadow-lg sm:h-14 sm:w-14"
              >
                {isMicOn ? <FaMicrophone size={20} /> : <FaMicrophoneSlash size={20} />}
              </motion.button>
              <motion.button
                onClick={() => submitAnswerRef.current()}
                disabled={isSubmitting || isIntroPhase || isAIPlaying}
                whileTap={{ scale: 0.97 }}
                className="flex-1 rounded-2xl bg-[#861211] py-3 font-semibold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#6b0e0e] disabled:bg-slate-400 sm:py-4"
              >
                {isSubmitting ? "Evaluating..." : "Submit answer"}
              </motion.button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 rounded-2xl border border-[#2b7574]/30 bg-[#2b7574]/10 p-5"
            >
              <p className="mb-4 font-medium text-[#0e2931]">{feedback}</p>
              <button
                onClick={handleNext}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#12484c] py-3 font-semibold text-white shadow-md transition hover:bg-[#0e2931]"
              >
                {currentIndex + 1 >= total ? "Finish interview" : "Next question"}
                <BsArrowRight size={18} />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Step2Interview;