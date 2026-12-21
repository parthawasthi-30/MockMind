import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FaUserTie, FaMicrophoneAlt, FaChartLine, FaTimes } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";

const steps = [
  {
    icon: <FaUserTie size={18} />,
    title: "Set up your interview",
    text: "Enter your role and experience, or upload your resume and let AI fill them in.",
  },
  {
    icon: <FaMicrophoneAlt size={18} />,
    title: "Answer the questions",
    text: "The AI interviewer asks 5 questions. Speak your answer or type it in the box.",
  },
  {
    icon: <FaChartLine size={18} />,
    title: "Get your report",
    text: "See scores for confidence, communication and correctness, with feedback on every answer.",
  },
  {
    icon: <BsCoin size={18} />,
    title: "Credits",
    text: "Each interview uses 50 credits. Your balance is shown in the top bar.",
  },
];

function HowItWorksModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[999] flex items-center justify-center bg-[#0e2931]/40 px-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-5 top-5 rounded-full p-2 text-[#0e2931]/60 transition hover:bg-[#0e2931]/5 hover:text-[#0e2931]"
            >
              <FaTimes size={16} />
            </button>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/50">
              Welcome to MockMind
            </p>
            <h2 className="mb-8 text-3xl font-black uppercase tracking-tight text-[#0e2931]">
              How it{" "}
              <span className="font-serif font-normal italic normal-case text-[#2b7574]">works</span>
            </h2>

            <div className="space-y-4">
              {steps.map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                  className="flex items-start gap-4 rounded-2xl border border-[#0e2931]/10 bg-[#f4f4f3] p-4"
                >
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white text-[#2b7574] shadow-sm">
                    {step.icon}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2b7574]">
                      Step {index + 1}
                    </p>
                    <h3 className="font-bold text-[#0e2931]">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#0e2931]/70">{step.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <button
              onClick={onClose}
              className="mt-8 w-full rounded-xl bg-[#12484c] py-3 font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-[#0e2931]"
            >
              Got it, let's start
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default HowItWorksModal;