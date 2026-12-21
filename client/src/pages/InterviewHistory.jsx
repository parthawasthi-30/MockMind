import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { ServerUrl } from "../config.js";

function InterviewHistory() {
  const [interviews, setInterviews] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const getMyInterviews = async () => {
      try {
        const { data } = await axios.get(ServerUrl + "/api/interview/get-interview", { withCredentials: true });
        setInterviews(data);
      } catch (err) {
        console.log(err);
        setInterviews([]);
      }
    };
    getMyInterviews();
  }, []);

  if (interviews === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e2e2e0]">
        <p className="text-lg text-[#0e2931]/60">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e2e2e0] py-10 text-[#0e2931]">
      <div className="mx-auto w-[90vw] max-w-6xl lg:w-[70vw]">
        <div className="mb-10 flex items-start gap-4">
          <button
            onClick={() => navigate("/")}
            className="mt-1 rounded-full border border-[#0e2931]/10 bg-white p-3 shadow transition hover:shadow-md"
          >
            <FaArrowLeft className="text-[#0e2931]/70" />
          </button>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/50">History</p>
            <h1 className="text-3xl font-black uppercase tracking-tight md:text-5xl">
              Interview <span className="font-serif font-normal italic normal-case text-[#2b7574]">history</span>
            </h1>
            <p className="mt-2 text-sm text-[#0e2931]/60">Track your past interviews and performance reports</p>
          </div>
        </div>

        {interviews.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow">
            <p className="text-[#0e2931]/60">No interviews found. Start your first interview.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {interviews.map((item) => (
              <div
                key={item._id}
                onClick={() => navigate(`/report/${item._id}`)}
                className="cursor-pointer rounded-3xl border border-[#0e2931]/10 bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#0e2931]">{item.role}</h3>
                    <p className="mt-1 text-sm text-[#0e2931]/60">
                      {item.experience} · {item.mode}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-wider text-[#0e2931]/40">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#12484c]">{item.finalScore || 0}/10</p>
                      <p className="text-xs uppercase tracking-wider text-[#0e2931]/50">Overall score</p>
                    </div>
                    <span
                      className={`rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-wider ${
                        item.status === "completed"
                          ? "bg-[#2b7574]/15 text-[#12484c]"
                          : "bg-[#861211]/10 text-[#861211]"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewHistory;