import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";
import Home from "./pages/Home.jsx";
import InterviewPage from "./pages/InterviewPage.jsx";
import InterviewHistory from "./pages/InterviewHistory.jsx";
import InterviewReport from "./pages/InterviewReport.jsx";
import Pricing from "./pages/Pricing.jsx";
import { setUserData } from "./redux/userSlice.js";

export const ServerUrl = import.meta.env.VITE_SERVER_URL;

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data } = await axios.get(ServerUrl + "/api/user/current-user", {
          withCredentials: true,
        });
        dispatch(setUserData(data));
      } catch {
        dispatch(setUserData(null));
      }
    };
    getCurrentUser();
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/interView" element={<InterviewPage />} />
      <Route path="/history" element={<InterviewHistory />} />
      <Route path="/report/:id" element={<InterviewReport />} />
      <Route path="/pricing" element={<Pricing />} />
    </Routes>
  );
}

export default App;