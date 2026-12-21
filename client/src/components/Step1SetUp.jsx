import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import axios from "axios";
import { FaUserTie, FaBriefcase, FaFileUpload, FaMicrophoneAlt, FaChartLine } from "react-icons/fa";
import { ServerUrl } from "../config.js";
import { setUserData } from "../redux/userSlice.js";

function Step1SetUp({ onStart }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [mode, setMode] = useState("Technical");
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!resumeFile || analyzing) return;
    setAnalyzing(true);
    setError("");
    const formData = new FormData();
    formData.append("resume", resumeFile);
    try {
      const { data } = await axios.post(ServerUrl + "/api/interview/resume", formData, { withCredentials: true });
      setRole(data.role || "");
      setExperience(data.experience || "");
      setProjects(data.projects || []);
      setSkills(data.skills || []);
      setResumeText(data.resumeText || "");
      setAnalysisDone(true);
    } catch (err) {
      console.log(err);
      setError("Resume could not be analyzed. Please check the PDF and try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStart = async () => {
    if (!role.trim() || !experience.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        ServerUrl + "/api/interview/generate-questions",
        { role, experience, mode, resumeText, projects, skills },
        { withCredentials: true }
      );
      if (userData) {
        dispatch(setUserData({ ...userData, credit: data.creditLeft }));
      }
      onStart(data);
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Could not start the interview.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: <FaUserTie size={18} />, text: "Choose Role & Experience" },
    { icon: <FaMicrophoneAlt size={18} />, text: "Smart Voice Interview" },
    { icon: <FaChartLine size={18} />, text: "Performance Analytics" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="flex min-h-screen items-center justify-center bg-[#e2e2e0] px-4 py-10"
    >
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        {/* Left panel */}
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col justify-center bg-[#12484c] p-12 text-white"
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">01 / Setup</p>
          <h2 className="mb-6 text-4xl font-black uppercase leading-[0.95] tracking-tight md:text-5xl">
            Start your <span className="font-serif font-normal italic normal-case">AI interview</span>
          </h2>
          <p className="mb-10 text-sm leading-relaxed text-white/75">
            Practice real interview scenarios powered by AI. Improve communication, technical skills and confidence.
          </p>

          <div className="space-y-4">
            {features.map((item, index) => (
              <motion.div
                key={index}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.15 }}
                className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">{item.icon}</div>
                <span className="font-medium">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right panel */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="bg-white p-10 md:p-12"
        >
          <h2 className="mb-8 text-3xl font-black uppercase tracking-tight text-[#0e2931]">Interview setup</h2>

          <div className="space-y-5">
            <div className="relative">
              <FaUserTie className="absolute left-4 top-4 text-[#0e2931]/40" />
              <input
                type="text"
                placeholder="Enter role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-[#0e2931]/15 py-3 pl-12 pr-4 outline-none transition focus:border-[#2b7574] focus:ring-2 focus:ring-[#2b7574]/30"
              />
            </div>

            <div className="relative">
              <FaBriefcase className="absolute left-4 top-4 text-[#0e2931]/40" />
              <input
                type="text"
                placeholder="Experience (e.g. 2 years)"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full rounded-xl border border-[#0e2931]/15 py-3 pl-12 pr-4 outline-none transition focus:border-[#2b7574] focus:ring-2 focus:ring-[#2b7574]/30"
              />
            </div>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-xl border border-[#0e2931]/15 bg-white px-4 py-3 outline-none transition focus:border-[#2b7574] focus:ring-2 focus:ring-[#2b7574]/30"
            >
              <option value="Technical">Technical Interviews</option>
              <option value="HR">HR Interviews</option>
            </select>

            {/* Resume upload */}
            <label
              htmlFor="resumeUpload"
              className="block cursor-pointer rounded-2xl border-2 border-dashed border-[#0e2931]/20 p-8 text-center transition hover:border-[#2b7574] hover:bg-[#2b7574]/5"
            >
              <FaFileUpload className="mx-auto mb-3 text-4xl text-[#2b7574]" />
              <p className="font-medium text-[#0e2931]/80">
                {resumeFile?.name || "Upload your resume (PDF) - optional"}
              </p>
              <input
                type="file"
                accept="application/pdf"
                id="resumeUpload"
                className="hidden"
                onChange={(e) => {
                  setResumeFile(e.target.files[0] || null);
                  setAnalysisDone(false);
                }}
              />
            </label>

            {resumeFile && !analysisDone && (
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full rounded-xl bg-[#0e2931] py-3 font-semibold text-white transition hover:bg-[#12484c] disabled:bg-slate-400"
              >
                {analyzing ? "Analyzing..." : "Analyze Resume"}
              </button>
            )}

            {analysisDone && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 rounded-2xl border border-[#0e2931]/10 bg-[#e2e2e0]/50 p-5"
              >
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#0e2931]">Resume analysis</h3>
                {projects.length > 0 && (
                  <div>
                    <p className="mb-1 font-medium text-[#0e2931]/80">Projects:</p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-[#0e2931]/70">
                      {projects.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {skills.length > 0 && (
                  <div>
                    <p className="mb-1 font-medium text-[#0e2931]/80">Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s, i) => (
                        <span key={i} className="rounded-full bg-[#2b7574]/15 px-3 py-1 text-sm text-[#12484c]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {error && <p className="text-sm text-[#861211]">{error}</p>}

            <motion.button
              onClick={handleStart}
              disabled={!role.trim() || !experience.trim() || loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="w-full rounded-full bg-[#861211] py-3 text-lg font-semibold text-white shadow-md transition hover:bg-[#6b0e0e] disabled:bg-slate-400"
            >
              {loading ? "Starting..." : "Start Interview"}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default Step1SetUp;