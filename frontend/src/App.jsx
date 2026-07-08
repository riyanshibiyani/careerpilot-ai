import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Landing from "./pages/Landing.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ResumeAnalyzer from "./pages/ResumeAnalyzer.jsx";
import InterviewCoach from "./pages/InterviewCoach.jsx";
import RoadmapGenerator from "./pages/RoadmapGenerator.jsx";
import CareerChat from "./pages/CareerChat.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
          <Route path="/interview-coach" element={<InterviewCoach />} />
          <Route path="/roadmap" element={<RoadmapGenerator />} />
          <Route path="/chat" element={<CareerChat />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
