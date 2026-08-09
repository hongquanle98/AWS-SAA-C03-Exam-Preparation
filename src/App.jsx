import { Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import NavBar from "./components/NavBar.jsx";
import { getSettings } from "./lib/storage.js";
import Browse from "./pages/Browse.jsx";
import Practice from "./pages/Practice.jsx";
import ExamSetup from "./pages/ExamSetup.jsx";
import ExamRun from "./pages/ExamRun.jsx";
import ExamResult from "./pages/ExamResult.jsx";
import History from "./pages/History.jsx";

function Placeholder({ label }) {
  return <p>{label} page coming in a later task.</p>;
}

export default function App() {
  useEffect(() => {
    document.documentElement.dataset.theme = getSettings().theme;
  }, []);

  return (
    <>
      <NavBar />
      <main>
        <Routes>
          <Route path="/" element={<Placeholder label="Dashboard" />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/exam" element={<ExamSetup />} />
          <Route path="/exam/run" element={<ExamRun />} />
          <Route path="/exam/result/:attemptId" element={<ExamResult />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </>
  );
}
