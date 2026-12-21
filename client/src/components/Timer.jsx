import { buildStyles, CircularProgressbar } from "react-circular-progressbar";

function Timer({ timeLeft, totalTime }) {
  const percentage = totalTime ? Math.max(0, (timeLeft / totalTime) * 100) : 0;

  return (
    <div className="h-24 w-24">
      <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
          textSize: "26px",
          pathColor: "#2b7574",
          textColor: "#861211",
          trailColor: "#e2e2e0",
        })}
      />
    </div>
  );
}

export default Timer;