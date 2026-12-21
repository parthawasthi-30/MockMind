import { FaGithub, FaLinkedin } from "react-icons/fa";

function Footer() {
  return (
    <footer className="flex justify-center px-4 pb-10 pt-16">
      <div className="w-full max-w-6xl rounded-3xl border border-[#0e2931]/10 bg-white/70 px-6 py-12 text-center shadow-sm backdrop-blur-md">
        <div className="mb-4 flex items-center justify-center gap-3">
          <img
            src="/mockmind-logo.png"
            alt="MockMind logo"
            className="h-9 w-9 rounded-lg object-cover"
          />
          <h2 className="text-lg font-bold text-[#0e2931]">
            Mock<span className="text-[#2b7574]">Mind</span>
          </h2>
        </div>

        <p className="mx-auto mb-2 max-w-xl text-sm leading-relaxed text-[#0e2931]/70">
          AI-powered interview preparation platform designed to improve
          communication skills, technical depth and professional confidence.
        </p>

        <div className="my-6 flex items-center justify-center gap-6 text-[#0e2931]/60">
          <a href="#" className="transition hover:text-[#2b7574]" aria-label="GitHub">
            <FaGithub size={20} />
          </a>
          <a href="#" className="transition hover:text-[#2b7574]" aria-label="LinkedIn">
            <FaLinkedin size={20} />
          </a>
        </div>

        <div className="mx-auto mb-4 h-px w-16 bg-[#0e2931]/20" />

        <p className="text-xs uppercase tracking-[0.2em] text-[#0e2931]/50">
          © {new Date().getFullYear()} MockMind. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;