import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import Lottie from "lottie-react";
import { gsap } from "gsap";

// Import animations
import loadingAnimation from "../assets/Loading.json";
import uploadAnimation from "../assets/Upload.json";

const FileUploader = () => {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);

  // Refs for GSAP animations
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const inputRef = useRef(null);
  const buttonRef = useRef(null);
  const transcriptRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setFileName(selectedFile ? selectedFile.name : "");
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a file");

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
      if (err.response && err.response.data?.error) {
        alert(err.response.data.error);
      } else {
        alert("Upload failed");
      }
    } finally {
      setLoading(false);
    }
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
      inputRef.current,
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)", delay: 0.6 }
    );

    gsap.fromTo(
      buttonRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "power2.out", delay: 0.8 }
    );
  }, []);

  // Animate file name when selected
  useEffect(() => {
    if (fileName && inputRef.current) {
      gsap.to(inputRef.current, {
        boxShadow: "0 0 0 3px rgba(66, 153, 225, 0.5)",
        duration: 0.3,
        ease: "power2.out",
      });

      setTimeout(() => {
        gsap.to(inputRef.current, {
          boxShadow: "0 0 0 0 rgba(66, 153, 225, 0)",
          duration: 0.5,
          ease: "power2.out",
        });
      }, 1000);
    }
  }, [fileName]);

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
          Upload Audio File
        </h2>
        <p className="text-gray-600 mb-6 text-center">
          Select an audio file to generate a transcript. Supported formats: MP3,
          WAV, FLAC, M4A
        </p>

        {/* Upload animation when loading */}
        {loading && (
          <div className="w-48 h-48 mb-2">
            <Lottie animationData={uploadAnimation} loop={true} />
          </div>
        )}

        {/* File Input */}
        <div ref={inputRef} className="mb-6 w-full relative">
          <input
            type="file"
            onChange={handleFileChange}
            accept="audio/*"
            className="w-full p-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer 
                      text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 opacity-0 absolute z-10 h-full"
            id="fileInput"
          />
          <label
            htmlFor="fileInput"
            className="flex flex-col items-center justify-center w-full h-full p-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <svg
              className="w-12 h-12 text-indigo-500 mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              ></path>
            </svg>
            <span className="text-gray-700 font-medium">
              {fileName || "Choose audio file"}
            </span>
            <span className="text-sm text-gray-500 mt-2">
              Click to browse or drag and drop
            </span>
          </label>
        </div>

        {/* Upload Button */}
        <button
          ref={buttonRef}
          onClick={handleUpload}
          disabled={loading || !file}
          className={`flex items-center justify-center gap-2 px-8 py-4 w-full font-semibold rounded-xl transition-all transform
            ${
              loading
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : !file
                ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-blue-800 text-white hover:from-blue-700 hover:to-blue-900 shadow-md hover:shadow-lg hover:scale-105"
            }`}
          onMouseEnter={(e) => {
            if (!loading && file) {
              gsap.to(e.target, {
                scale: 1.05,
                duration: 0.2,
                ease: "power2.out",
              });
            }
          }}
          onMouseLeave={(e) => {
            if (!loading && file) {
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
            "Generate Transcript"
          )}
        </button>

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

export default FileUploader;
