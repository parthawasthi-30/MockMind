import { useState } from "react";
import { useDispatch } from "react-redux";
import { motion } from "motion/react";
import axios from "axios";
import { signInWithPopup } from "firebase/auth";
import { FcGoogle } from "react-icons/fc";
import { IoSparkles } from "react-icons/io5";
import { auth, provider } from "../utils/firebase.js";
import { setUserData } from "../redux/userSlice.js";
import { ServerUrl } from "../config.js";

function Auth({ isModel = false }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      const response = await signInWithPopup(auth, provider);
      const { displayName: name, email, photoURL: photo } = response.user;
      const { data } = await axios.post(
        ServerUrl + "/api/auth/google",
        { name, email, photo },
        { withCredentials: true }
      );
      dispatch(setUserData(data));
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`w-full ${
        isModel
          ? "py-4"
          : "flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-20"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md rounded-3xl border border-white/60 bg-white/80 p-8 shadow-2xl backdrop-blur-md"
      >
        <div className="mb-6 flex items-center justify-center gap-3">
          <img
            src="/mockmind-logo.png"
            alt="MockMind logo"
            className="h-10 w-10 rounded-xl object-cover"
          />
          <h2 className="text-xl font-bold text-slate-900">
            Mock<span className="text-emerald-600">Mind</span>
          </h2>
        </div>

        <h1 className="mb-4 text-center text-2xl font-bold leading-snug text-slate-900 md:text-3xl">
          Continue with{" "}
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
            <IoSparkles size={16} />
            AI Smart Interview
          </span>
        </h1>

        <p className="mb-8 text-center text-sm leading-relaxed text-slate-500 md:text-base">
          Sign in to start AI-powered mock interviews, track your progress, and
          unlock detailed performance analysis.
        </p>

        <motion.button
          onClick={handleGoogleAuth}
          disabled={loading}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex w-full items-center justify-center gap-3 rounded-full bg-slate-900 py-3 font-semibold text-white shadow-md transition hover:bg-slate-800 disabled:bg-slate-400"
        >
          <FcGoogle size={20} />
          {loading ? "Signing in..." : "Continue with Google"}
        </motion.button>
      </motion.div>
    </div>
  );
}

export default Auth;