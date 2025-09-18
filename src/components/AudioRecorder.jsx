import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import Lottie from "lottie-react";
import { gsap } from "gsap";

// Import animations
import loadingAnimation from "../assets/loading.json";
import uploadAnimation from "../assets/upload.json";
import recordingAnimation from "../assets/recording.json";

const AudioRecorder = () => {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const animationRef = useRef(null);

  // Refs for GSAP animations
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const meterRef = useRef(null);
  const buttonRef = useRef(null);
  const transcriptRef = useRef(null);
  const volumeBarRef = useRef(null);

  // Update volume/pitch meter
  const updateVolume = () => {
    if (!analyserRef.current) return;
    analyserRef.current.getByteTimeDomainData(dataArrayRef.current);
    let sum = 0;
    for (let i = 0; i < dataArrayRef.current.length; i++) {
      const val = (dataArrayRef.current[i] - 128) / 128;
      sum += val * val;
    }
    const rms = Math.sqrt(sum / dataArrayRef.current.length);
    setVolume(rms);

    // Animate volume bar
    if (volumeBarRef.current) {
      gsap.to(volumeBarRef.current, {
        width: `${Math.min(rms * 300, 100)}%`,
        duration: 0.1,
        ease: "power1.out",
        backgroundColor: rms > 0.3 ? "#10B981" : "#3B82F6", // Green when loud, blue when quiet
      });
    }

    animationRef.current = requestAnimationFrame(updateVolume);
  };

  // Start recording
  const startRecording = async () => {
    setTranscript("");
    setTime(0);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    mediaRecorderRef.current = new MediaRecorder(stream);
    audioChunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = async () => {
      cancelAnimationFrame(animationRef.current);
      clearInterval(timerRef.current);

      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const timestamp = Date.now();
      const file = new File([blob], `recording-${timestamp}.webm`, {
        type: "audio/webm",
      });

      const formData = new FormData();
      formData.append("audio", file);

      try {
        setLoading(true);
        const res = await axios.post(
          "https://stt-backend-1-t142.onrender.com/transcripts/upload",
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        setTranscript(res.data.transcript);

        // Animate transcript appearance
        if (transcriptRef.current) {
          gsap.fromTo(
            transcriptRef.current,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, ease: "power2.out" }
          );
        }
      } catch (err) {
        console.error(err);
        alert("Upload failed");
      } finally {
        setLoading(false);
      }
    };

    mediaRecorderRef.current.start();
    setRecording(true);

    timerRef.current = setInterval(() => setTime((prev) => prev + 1), 1000);

    audioContextRef.current = new (window.AudioContext ||
      window.webkitAudioContext)();
    const source = audioContextRef.current.createMediaStreamSource(stream);
    analyserRef.current = audioContextRef.current.createAnalyser();
    analyserRef.current.fftSize = 256;
    source.connect(analyserRef.current);
    const bufferLength = analyserRef.current.fftSize;
    dataArrayRef.current = new Uint8Array(bufferLength);
    updateVolume();
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
    clearInterval(timerRef.current);
  };

  // Format time mm:ss
  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  // Animate components on mount
  useEffect(() => {
    gsap.fromTo(
      containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, ease: "power2.out" }
    );

    gsap.fromTo(
      cardRef.current,
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", delay: 0.2 }
    );

    gsap.fromTo(
      titleRef.current,
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.4 }
    );

    gsap.fromTo(
      meterRef.current,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)", delay: 0.6 }
    );

    gsap.fromTo(
      buttonRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", delay: 0.8 }
    );
  }, []);

  // Animate recording state changes
  useEffect(() => {
    if (recording && buttonRef.current) {
      gsap.to(buttonRef.current, {
        boxShadow: "0 0 20px 5px rgba(239, 68, 68, 0.5)",
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });
    } else if (buttonRef.current) {
      gsap.to(buttonRef.current, {
        boxShadow:
          "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        duration: 0.3,
        ease: "power2.out",
      });
    }
  }, [recording]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6"
    >
      <div
        ref={cardRef}
        className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-lg flex flex-col items-center border border-gray-100"
      >
        <h2
          ref={titleRef}
          className="text-3xl font-bold mb-4 text-gray-800 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text"
        >
          Voice Recorder
        </h2>
        <p className="text-gray-600 mb-6 text-center">
          Record your voice and convert it to text in real-time.
        </p>

        {/* Recording animation when active */}
        {recording && (
          <div className="w-32 h-32 mb-4">
            <Lottie animationData={recordingAnimation} loop={true} />
          </div>
        )}

        {/* Upload animation when loading */}
        {loading && !recording && (
          <div className="w-40 h-40 mb-4">
            <Lottie animationData={uploadAnimation} loop={true} />
          </div>
        )}

        {/* Timer display */}
        <div className="text-4xl font-mono font-bold mb-4 text-indigo-700">
          {formatTime(time)}
        </div>

        {/* Recording slider */}
        <div ref={meterRef} className="w-full mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>{formatTime(time)}</span>
            <span className="font-medium">Recording Progress</span>
            <span>5:00</span>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${(time / 300) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Volume meter */}
        <div className="w-full mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Quiet</span>
            <span className="font-medium">Voice Level</span>
            <span>Loud</span>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              ref={volumeBarRef}
              className="h-3 rounded-full transition-all duration-100 ease-out"
              style={{ width: "0%", backgroundColor: "#3B82F6" }}
            ></div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex space-x-4 w-full">
          {!recording ? (
            <button
              ref={buttonRef}
              onClick={startRecording}
              disabled={loading}
              className={`flex items-center justify-center gap-2 px-6 py-3 w-full font-semibold rounded-xl transition-all transform
                ${
                  loading
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-md hover:shadow-lg hover:scale-105"
                }`}
              onMouseEnter={(e) => {
                if (!loading) {
                  gsap.to(e.target, {
                    scale: 1.05,
                    duration: 0.2,
                    ease: "power2.out",
                  });
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  gsap.to(e.target, {
                    scale: 1,
                    duration: 0.2,
                    ease: "power2.out",
                  });
                }
              }}
            >
              {loading ? (
                <>
                  <div className="w-6 h-6">
                    <Lottie animationData={loadingAnimation} loop={true} />
                  </div>
                  Processing...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    ></path>
                  </svg>
                  Start Recording
                </>
              )}
            </button>
          ) : (
            <button
              ref={buttonRef}
              onClick={stopRecording}
              className="flex items-center justify-center gap-2 px-6 py-3 w-full font-semibold rounded-xl transition-all transform bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-md hover:shadow-lg hover:scale-105"
              onMouseEnter={(e) => {
                gsap.to(e.target, {
                  scale: 1.05,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }}
              onMouseLeave={(e) => {
                gsap.to(e.target, {
                  scale: 1,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
                ></path>
              </svg>
              Stop Recording
            </button>
          )}
        </div>

        {loading && (
          <p className="mt-4 text-gray-700 animate-pulse flex items-center">
            <svg
              className="w-4 h-4 mr-2 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              ></path>
            </svg>
            Processing your recording...
          </p>
        )}

        {/* Transcript Output */}
        {transcript && (
          <div
            ref={transcriptRef}
            className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl w-full shadow-inner"
          >
            <h3 className="text-lg font-semibold mb-3 text-gray-800 flex items-center">
              <svg
                className="w-5 h-5 mr-2 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
              Transcript:
            </h3>
            <div className="p-4 bg-white rounded-lg border border-gray-200 max-h-60 overflow-y-auto">
              <p className="text-gray-700 leading-relaxed">{transcript}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioRecorder;
