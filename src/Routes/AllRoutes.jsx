import React from "react";
import { Routes, Route } from "react-router-dom";
import FileUploader from "../components/FileUploader";
import AudioRecorder from "../components/AudioRecorder";
import RealTimeSpeech from "../components/RealTimeSpeech";
import AllTranscripts from "../components/AllTranscripts";

const AllRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<FileUploader />} />
        <Route path="/recorder" element={<AudioRecorder />} />
        <Route path="/realtime" element={<RealTimeSpeech />} />
        <Route path="/all" element={<AllTranscripts />} />
        <Route
          path="*"
          element={
            <div className="text-4xl font-bold flex-1 justify-center align-middle">
              <p>Page Not Found</p>
            </div>
          }
        />
      </Routes>
    </>
  );
};

export default AllRoutes;
