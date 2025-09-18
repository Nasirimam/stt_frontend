import React from "react";
import FileUploader from "./components/FileUploader";
import AudioRecorder from "./components/AudioRecorder";
import RealTimeSpeech from "./components/RealTimeSpeech";
import AllTranscripts from "./components/AllTranscripts";
import AllRoutes from "./Routes/AllRoutes";
import Navbar from "./Routes/Navbar";

function App() {
  return (
    <div>
      <Navbar />
      <AllRoutes />
    </div>
  );
}

export default App;
