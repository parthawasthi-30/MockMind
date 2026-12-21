import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";
import { BsCoin } from "react-icons/bs";
import { FaUserAstronaut } from "react-icons/fa";
import { HiOutlineLogout } from "react-icons/hi";
import { ServerUrl } from "../config.js";
import { setUserData } from "../redux/userSlice.js";
import AuthModel from "./AuthModel.jsx";

function Navbar() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showCreditPopup, setShowCreditPopup] = useState(false);
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.get(ServerUrl + "/api/auth/logout", { withCredentials: true });
      dispatch(setUserData(null));
      setShowCreditPopup(false);
      setShowUserPopup(false);
      navigate("/");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="sticky top-4 z-40 flex justify-center px-4 pt-6">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative w-full max-w-6xl flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 px-6 py-3 shadow-sm backdrop-blur-md"
      >
        {/* Logo */}
        <div
          className="flex cursor-pointer items-center gap-3"
          onClick={() => navigate("/")}
        >
          <img
            src="/mockmind-logo.png"
            alt="MockMind logo"
            className="h-9 w-9 rounded-xl object-cover"
          />
          <h1 className="hidden text-lg font-bold text-slate-900 md:block">
            Mock<span className="text-emerald-600">Mind</span>
          </h1>
        </div>

        {/* Right side */}
        <div className="relative flex items-center gap-4">
          {/* Credits */}
          <div className="relative">
            <button
              onClick={() => {
                if (!userData) {
                  setShowAuth(true);
                  return;
                }
                setShowCreditPopup(!showCreditPopup);
                setShowUserPopup(false);
              }}
              className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <BsCoin size={18} />
              {userData?.credit ?? 0}
            </button>

            {showCreditPopup && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 z-50 mt-3 w-64 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
              >
                <p className="mb-4 text-sm text-slate-600">
                  Need more credits to continue interviews?
                </p>
                <button
                  onClick={() => navigate("/pricing")}
                  className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-2 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
                >
                  Buy more credits
                </button>
              </motion.div>
            )}
          </div>

          {/* User */}
          <div className="relative">
            <button
              onClick={() => {
                if (!userData) {
                  setShowAuth(true);
                  return;
                }
                setShowUserPopup(!showUserPopup);
                setShowCreditPopup(false);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 font-semibold text-white shadow-md transition hover:scale-105"
            >
              {userData ? (
                userData?.name?.slice(0, 1).toUpperCase()
              ) : (
                <FaUserAstronaut size={16} />
              )}
            </button>

            {showUserPopup && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 z-50 mt-3 w-52 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
              >
                <p className="mb-2 truncate text-sm font-semibold text-emerald-600">
                  {userData?.name}
                </p>
                <button
                  onClick={() => navigate("/history")}
                  className="w-full rounded-lg px-2 py-2 text-left text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Interview History
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-red-500 transition hover:bg-red-50"
                >
                  <HiOutlineLogout size={16} />
                  Logout
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default Navbar;