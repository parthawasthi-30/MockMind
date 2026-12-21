import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";
import { HiOutlineLogout } from "react-icons/hi";
import { BsCoin, BsMic, BsBarChart, BsFileEarmarkText, BsClock, BsRobot } from "react-icons/bs";
import AuthModel from "../components/AuthModel.jsx";
import Footer from "../components/Footer.jsx";
import HowItWorksModal from "../components/HowItWorksModal.jsx";
import { ServerUrl } from "../config.js";
import { setUserData } from "../redux/userSlice.js";
import evalImg from "../assets/ai-ans.png";
import resumeImg from "../assets/resume.png";
import pdfImg from "../assets/pdf.png";
import analyticsImg from "../assets/history.png";
import hrImg from "../assets/HR.png";
import techImg from "../assets/tech.png";
import confidenceImg from "../assets/confi.png";
import creditImg from "../assets/credit.png";

function FloatCard({ icon, title, text, className, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: [0, -10, 0] }}
      transition={{
        opacity: { duration: 0.6, delay },
        y: { repeat: Infinity, duration: 5, ease: "easeInOut", delay },
      }}
      className={`absolute w-60 rounded-2xl border border-[#2b7574]/20 bg-white/90 p-5 shadow-lg backdrop-blur ${className}`}
    >
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#2b7574]/10 text-[#2b7574]">
        {icon}
      </div>
      <p className="font-semibold text-[#0e2931]">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{text}</p>
    </motion.div>
  );
}

function Home() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  // Naye user ko login ke baad ek baar popup dikhao
  useEffect(() => {
    if (!userData?._id) return;
    const seenKey = `mm_howitworks_${userData._id}`;
    if (!localStorage.getItem(seenKey)) {
      setShowHowItWorks(true);
    }
  }, [userData?._id]);

  const closeHowItWorks = useCallback(() => {
    setShowHowItWorks(false);
    if (userData?._id) {
      localStorage.setItem(`mm_howitworks_${userData._id}`, "1");
    }
  }, [userData?._id]);

  const requireLogin = (action) => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    action();
  };

  const handleLogout = async () => {
    try {
      await axios.get(ServerUrl + "/api/auth/logout", { withCredentials: true });
      dispatch(setUserData(null));
      setShowMenu(false);
      navigate("/");
    } catch (error) {
      console.log(error);
    }
  };

  const steps = [
    { icon: <BsRobot size={24} />, step: "STEP 1", title: "Role & Experience Selection", desc: "AI adjusts difficulty based on selected job role.", rotate: "rotate-[-4deg]" },
    { icon: <BsMic size={24} />, step: "STEP 2", title: "Smart Voice Interview", desc: "Dynamic follow-up questions based on your answers.", rotate: "rotate-[-2deg] md:-mt-6 shadow-xl" },
    { icon: <BsClock size={24} />, step: "STEP 3", title: "Timer Based Simulation", desc: "Real interview pressure with time tracking.", rotate: "rotate-[3deg]" },
  ];

  const capabilities = [
    { image: evalImg, icon: <BsBarChart size={20} />, title: "AI Answer Evaluation", desc: "Scores communication, technical accuracy and confidence." },
    { image: resumeImg, icon: <BsFileEarmarkText size={20} />, title: "Resume Based Interview", desc: "Project-specific questions based on uploaded resume." },
    { image: pdfImg, icon: <BsFileEarmarkText size={20} />, title: "Downloadable PDF Report", desc: "Detailed strengths, weaknesses and improvement insights." },
    { image: analyticsImg, icon: <BsBarChart size={20} />, title: "History & Analytics", desc: "Track progress with performance graphs and topic analysis." },
  ];

  const modes = [
    { image: hrImg, title: "HR Interview Mode", desc: "Behavioral and communication based evaluation." },
    { image: techImg, title: "Technical Mode", desc: "Deep technical questioning based on selected role." },
    { image: confidenceImg, title: "Confidence Detection", desc: "Basic tone and voice analysis insights." },
    { image: creditImg, title: "Credits System", desc: "Unlock premium interview sessions." },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#e2e2e0] text-[#0e2931]">
      {/* Header */}
      <header className="sticky top-4 z-40 mx-auto mt-6 flex w-[calc(100%-2rem)] max-w-6xl items-center justify-between rounded-2xl border border-[#0e2931]/10 bg-white/70 px-6 py-3 shadow-sm backdrop-blur-md">
        <div onClick={() => navigate("/")} className="flex cursor-pointer items-center gap-3">
          <img src="/mockmind-logo.png" alt="MockMind logo" className="h-9 w-9 rounded-xl object-cover" />
          <span className="hidden text-lg font-bold md:block">
            Mock<span className="text-[#2b7574]">Mind</span>
          </span>
        </div>

        <nav className="hidden items-center gap-1 rounded-full border border-[#0e2931]/10 bg-white/80 px-2 py-1.5 shadow-sm md:flex">
          <button
            onClick={() => requireLogin(() => navigate("/pricing"))}
            className="flex items-center gap-2 rounded-full bg-[#12484c]/10 px-4 py-1.5 text-sm font-semibold text-[#12484c] transition hover:bg-[#12484c]/20"
          >
            <BsCoin size={16} />
            {userData?.credit ?? 0} credits
          </button>
          <button
            onClick={() => setShowHowItWorks(true)}
            className="rounded-full px-4 py-1.5 text-sm text-[#0e2931]/70 transition hover:bg-[#0e2931]/5 hover:text-[#0e2931]"
          >
            How it works
          </button>
          <a href="#modes" className="rounded-full px-4 py-1.5 text-sm text-[#0e2931]/70 transition hover:bg-[#0e2931]/5 hover:text-[#0e2931]">
            Modes
          </a>
        </nav>

        <div className="relative">
          <button
            onClick={() => (userData ? setShowMenu(!showMenu) : setShowAuth(true))}
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#12484c] to-[#2b7574] font-semibold text-white shadow-md transition hover:scale-105"
          >
            {userData?.photo ? (
              <img src={userData.photo} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              userData?.name?.slice(0, 1).toUpperCase() || "?"
            )}
          </button>

          {showMenu && userData && (
            <div className="absolute right-0 z-50 mt-3 w-52 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              <p className="mb-2 truncate text-sm font-semibold text-[#12484c]">{userData.name}</p>
              <button onClick={() => navigate("/history")} className="w-full rounded-lg px-2 py-2 text-left text-sm text-slate-600 hover:bg-slate-100">
                Interview History
              </button>
              <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-[#861211] hover:bg-[#861211]/5">
                <HiOutlineLogout size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto mt-16 w-full max-w-6xl px-6">
        <div className="mb-8 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/60">
          <span>01 / 04</span>
          <span className="h-px w-16 bg-[#0e2931]/30" />
          <span>AI Interview Studio</span>
        </div>

        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="text-6xl font-black uppercase leading-[0.88] tracking-tight text-[#0e2931] md:text-8xl"
            >
              Practice
              <br />
              Interviews
              <br />
              <span className="text-[#861211]">With AI</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.2 }}
              className="mt-8 max-w-md text-sm uppercase leading-relaxed tracking-wide text-[#0e2931]/70 md:text-base"
            >
              Role-based mock interviews with smart follow-ups, adaptive difficulty and real-time performance evaluation.
            </motion.p>

            <div className="mt-10 flex flex-wrap gap-4">
              <motion.button
                onClick={() => requireLogin(() => navigate("/interView"))}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="bg-[#861211] px-8 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#6b0e0e]"
              >
                Start Interview →
              </motion.button>
              <motion.button
                onClick={() => requireLogin(() => navigate("/history"))}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="border border-[#0e2931] px-8 py-3 text-sm font-semibold uppercase tracking-wider text-[#0e2931] transition hover:bg-[#0e2931] hover:text-white"
              >
                View History
              </motion.button>
            </div>
          </div>

          <div className="relative mx-auto flex h-[420px] w-[420px] max-w-full items-center justify-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="absolute h-full w-full rounded-full bg-[#861211]"
            />
            <motion.img
              src="/mockmind-logo.png"
              alt="MockMind"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: [0, -10, 0] }}
              transition={{
                opacity: { duration: 0.8, delay: 0.3 },
                y: { repeat: Infinity, duration: 6, ease: "easeInOut" },
              }}
              className="relative h-64 w-64 rounded-[2.5rem] object-cover shadow-2xl"
            />
            <div className="absolute bottom-4 right-0 bg-[#e2e2e0] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0e2931]">
              Since 2026
            </div>
          </div>
        </div>

        <div className="mt-20 flex items-center justify-between border-t border-[#0e2931]/20 pt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/60">
          <span>Less chaos.</span>
          <span>More clarity.</span>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto mt-24 w-full max-w-6xl px-6">
        <div className="mb-10 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/60">
          <span>02 / How it works</span>
        </div>
        <div className="grid gap-px overflow-hidden rounded-3xl border border-[#0e2931]/15 bg-[#0e2931]/15 md:grid-cols-3">
          {steps.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-10"
            >
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#861211]/10 text-[#861211]">
                {item.icon}
              </div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#2b7574]">{item.step}</div>
              <h3 className="mb-3 text-xl font-bold text-[#0e2931]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Capabilities */}
      <section className="mx-auto mt-24 w-full max-w-6xl px-6">
        <div className="mb-10 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/60">
          <span>03 / Capabilities</span>
        </div>
        <h2 className="mb-12 text-4xl font-black uppercase tracking-tight md:text-6xl">
          Advanced AI <span className="text-[#2b7574]">Capabilities</span>
        </h2>
        <div className="grid gap-8 md:grid-cols-2">
          {capabilities.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="rounded-3xl border border-[#0e2931]/10 bg-white p-8 transition-all hover:shadow-xl"
            >
              <div className="flex flex-col items-center gap-6 md:flex-row">
                <div className="flex-1">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#2b7574]/10 text-[#2b7574]">
                    {item.icon}
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-[#0e2931]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{item.desc}</p>
                </div>
                <div className="flex w-1/2 justify-end">
                  <img src={item.image} alt={item.title} className="h-28 w-28 object-contain" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Modes */}
      <section id="modes" className="mx-auto mb-32 mt-24 w-full max-w-6xl px-6">
        <div className="mb-10 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/60">
          <span>04 / Modes</span>
        </div>
        <h2 className="mb-12 text-4xl font-black uppercase tracking-tight md:text-6xl">
          Multiple Interview <span className="text-[#861211]">Modes</span>
        </h2>
        <div className="grid gap-8 md:grid-cols-2">
          {modes.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="flex items-center justify-between gap-6 rounded-3xl border border-[#0e2931]/10 bg-white p-8 transition-all hover:shadow-xl"
            >
              <div className="flex-1">
                <h3 className="mb-3 text-xl font-bold text-[#0e2931]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
              <img src={item.image} alt={item.title} className="h-28 w-28 object-contain" />
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
      <HowItWorksModal open={showHowItWorks} onClose={closeHowItWorks} />
    </div>
  );
}

export default Home;