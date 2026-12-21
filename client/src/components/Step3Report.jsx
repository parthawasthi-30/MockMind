import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { motion } from "motion/react";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Step3Report({ report }) {
  const navigate = useNavigate();

  if (!report) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e2e2e0]">
        <p className="text-lg text-[#0e2931]/60">Loading report...</p>
      </div>
    );
  }

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;

  const percentage = (finalScore / 10) * 100;

  const chartData = questionWiseScore.map((q, i) => ({
    name: `Q${i + 1}`,
    score: q.score || 0,
  }));

  const skills = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ];

  const [performanceText, shortTagline, advice] = finalScore >= 8
    ? [
        "Ready for job opportunities.",
        "Excellent clarity and structured responses.",
        "Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.",
      ]
    : finalScore >= 5
      ? [
          "Needs minor improvement before interviews.",
          "Good foundation, refine articulation.",
          "Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.",
        ]
      : [
          "Significant improvement required.",
          "Work on clarity and confidence.",
          "Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.",
        ];

  const downloadPDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;
    let y = 25;

    const TEAL_DARK = [18, 72, 76];
    const INK = [14, 41, 49];
    const RED = [134, 18, 17];
    const LIGHT = [244, 244, 243];

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...TEAL_DARK);
    doc.text("MockMind Performance Report", pageWidth / 2, y, { align: "center" });

    y += 5;
    doc.setDrawColor(...RED);
    doc.setLineWidth(0.6);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    y += 15;

    // Final score box
    doc.setFillColor(...LIGHT);
    doc.roundedRect(margin, y, contentWidth, 20, 4, 4, "F");
    doc.setFontSize(14);
    doc.setTextColor(...INK);
    doc.text(`Final Score: ${finalScore}/10`, pageWidth / 2, y + 12, { align: "center" });
    y += 30;

    // Skills box
    doc.setFillColor(...LIGHT);
    doc.roundedRect(margin, y, contentWidth, 30, 4, 4, "F");
    doc.setFontSize(12);
    doc.text(`Confidence: ${confidence}`, margin + 10, y + 10);
    doc.text(`Communication: ${communication}`, margin + 10, y + 18);
    doc.text(`Correctness: ${correctness}`, margin + 10, y + 26);
    y += 45;

    // Advice
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...TEAL_DARK);
    doc.text("Professional Advice", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    const adviceLines = doc.splitTextToSize(advice, contentWidth);
    doc.text(adviceLines, margin, y);
    y += adviceLines.length * 6 + 10;

    // Question table
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["#", "Question", "Score", "Feedback"]],
      body: questionWiseScore.map((q, i) => [`${i + 1}`, q.question, `${q.score}/10`, q.feedback]),
      styles: { fontSize: 9, cellPadding: 5, valign: "top", textColor: INK },
      headStyles: { fillColor: TEAL_DARK, textColor: 255, halign: "center" },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 55 },
        2: { cellWidth: 20, halign: "center" },
        3: { cellWidth: "auto" },
      },
      alternateRowStyles: { fillColor: LIGHT },
    });

    doc.save("MockMind_Report.pdf");
  };

  return (
    <div className="min-h-screen bg-[#e2e2e0] px-4 py-8 text-[#0e2931] sm:px-6 lg:px-10">
      {/* Header */}
      <div className="mb-10 flex items-start gap-4">
        <button
          onClick={() => navigate("/history")}
          className="mt-1 rounded-full border border-[#0e2931]/10 bg-white p-3 shadow transition hover:shadow-md"
        >
          <FaArrowLeft className="text-[#0e2931]/70" />
        </button>
        <div className="flex-1">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0e2931]/50">03 / Report</p>
          <h1 className="text-3xl font-black uppercase tracking-tight md:text-5xl">
            Analytics <span className="font-serif font-normal italic normal-case text-[#2b7574]">dashboard</span>
          </h1>
          <p className="mt-2 text-sm text-[#0e2931]/60">AI-powered performance insights</p>
        </div>
        <button
          onClick={downloadPDF}
          className="whitespace-nowrap rounded-xl bg-[#861211] px-4 py-3 text-sm font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-[#6b0e0e]"
        >
          Download PDF
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Left column */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl bg-white p-6 text-center shadow-lg sm:p-8"
          >
            <h3 className="mb-6 text-xs font-semibold uppercase tracking-wider text-[#0e2931]/60">Overall performance</h3>
            <div className="mx-auto h-28 w-28">
              <CircularProgressbar
                value={percentage}
                text={`${finalScore}/10`}
                styles={buildStyles({
                  textSize: "18px",
                  pathColor: "#2b7574",
                  textColor: "#0e2931",
                  trailColor: "#e2e2e0",
                })}
              />
            </div>
            <p className="mt-3 text-xs uppercase tracking-wider text-[#0e2931]/50">Out of 10</p>
            <div className="mt-4">
              <p className="font-semibold text-[#0e2931]">{performanceText}</p>
              <p className="mt-1 text-sm text-[#0e2931]/60">{shortTagline}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl bg-white p-6 shadow-lg sm:p-8"
          >
            <h3 className="mb-6 text-base font-bold uppercase tracking-tight text-[#0e2931]">Skill evaluation</h3>
            <div className="space-y-5">
              {skills.map((s, i) => (
                <div key={i}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-[#0e2931]/80">{s.label}</span>
                    <span className="font-semibold text-[#12484c]">{s.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#e2e2e0] sm:h-3">
                    <div
                      className="h-full rounded-full bg-[#2b7574]"
                      style={{ width: `${Math.min(100, s.value * 10)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-2">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl bg-white p-5 shadow-lg sm:p-8"
          >
            <h3 className="mb-4 text-base font-bold uppercase tracking-tight text-[#0e2931] sm:mb-6">Performance trend</h3>
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#0e2931" strokeOpacity={0.1} />
                  <XAxis dataKey="name" stroke="#0e2931" />
                  <YAxis domain={[0, 10]} stroke="#0e2931" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#12484c"
                    fill="#2b7574"
                    fillOpacity={0.25}
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl bg-white p-5 shadow-lg sm:p-8"
          >
            <h3 className="mb-6 text-base font-bold uppercase tracking-tight text-[#0e2931]">Question breakdown</h3>
            <div className="space-y-6">
              {questionWiseScore.map((q, i) => (
                <div key={i} className="rounded-2xl border border-[#0e2931]/10 bg-[#f4f4f3] p-4 sm:p-6">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0e2931]/50">
                        Question {i + 1}
                      </p>
                      <p className="font-semibold leading-relaxed text-[#0e2931]">
                        {q.question || "Question not available"}
                      </p>
                    </div>
                    <div className="w-fit rounded-full bg-[#861211]/10 px-3 py-1 text-sm font-bold text-[#861211]">
                      {q.score ?? 0}/10
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#2b7574]/25 bg-white p-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#2b7574]">AI feedback</p>
                    <p className="text-sm leading-relaxed text-[#0e2931]/80">
                      {q.feedback && q.feedback.trim() !== ""
                        ? q.feedback
                        : "No feedback available for this question."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Step3Report;