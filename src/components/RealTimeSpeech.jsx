import React, { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";

const RealTimeSpeech = () => {
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef(null);

  // Keep a persistent copy of final transcript
  const finalTranscriptRef = useRef("");

  // Refs for GSAP animations
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const textAreaRef = useRef(null);
  const buttonsRef = useRef([]);
  const pulseRef = useRef(null);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptChunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscriptRef.current += transcriptChunk + " ";

          // Animate new text addition
          if (textAreaRef.current) {
            gsap.fromTo(
              textAreaRef.current,
              { backgroundColor: "rgba(139, 92, 246, 0.2)" },
              { backgroundColor: "rgba(255, 255, 255, 1)", duration: 0.5 }
            );
          }
        } else {
          interimTranscript += transcriptChunk;
        }
      }

      // Combine final + interim
      setText(finalTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsProcessing(false);
    };

    recognition.onstart = () => {
      setIsProcessing(true);
    };

    recognition.onend = () => {
      setIsProcessing(false);
    };

    recognition.start();
    setListening(true);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      setIsProcessing(false);
    }
  };

  const clearText = () => {
    // Animate text clearing
    if (textAreaRef.current) {
      gsap.to(textAreaRef.current, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          setText("");
          finalTranscriptRef.current = "";
          gsap.to(textAreaRef.current, {
            opacity: 1,
            duration: 0.3,
          });
        },
      });
    } else {
      setText("");
      finalTranscriptRef.current = "";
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
      textAreaRef.current,
      { scale: 0.95, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)", delay: 0.6 }
    );

    gsap.fromTo(
      buttonsRef.current,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: "power2.out",
        stagger: 0.1,
        delay: 0.8,
      }
    );
  }, []);

  // Animate listening state
  useEffect(() => {
    if (listening && pulseRef.current) {
      gsap.to(pulseRef.current, {
        scale: 1.05,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });
    } else if (pulseRef.current) {
      gsap.to(pulseRef.current, {
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  }, [listening]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6"
    >
      <div
        ref={cardRef}
        className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-2xl flex flex-col items-center border border-gray-100"
      >
        <h2
          ref={titleRef}
          className="text-3xl font-bold mb-4 text-gray-800 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text"
        >
          Live Speech Recognition
        </h2>
        <p className="text-gray-600 mb-6 text-center">
          Speak into your microphone and watch your words appear in real-time.
        </p>

        {/* Visual indicator when listening */}
        {listening && (
          <div className="flex items-center justify-center mb-4">
            <div
              ref={pulseRef}
              className="w-4 h-4 bg-red-500 rounded-full mr-2"
            ></div>
            <span className="text-red-600 font-semibold animate-pulse">
              Listening...
            </span>
          </div>
        )}

        {/* Text container */}
        <div
          ref={textAreaRef}
          className="w-full h-60 p-6 mb-6 bg-gradient-to-br from-gray-50 to-gray-100 shadow-inner rounded-xl border border-gray-200 overflow-y-auto transition-all"
        >
          {text ? (
            <p className="text-gray-800 text-lg leading-relaxed">{text}</p>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-gray-400 text-center">
                {listening
                  ? "Start speaking to see your words appear here..."
                  : "Click 'Start Listening' to begin speech recognition"}
              </p>
            </div>
          )}
        </div>

        {/* Stats bar */}
        <div className="w-full flex justify-between items-center mb-6 text-sm text-gray-500">
          <div className="flex items-center">
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              ></path>
            </svg>
            <span>
              {text.split(/\s+/).filter((word) => word !== "").length} words
            </span>
          </div>
          <div className="flex items-center">
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
              ></path>
            </svg>
            <span>{text.length} characters</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex space-x-4 w-full">
          <button
            ref={(el) => (buttonsRef.current[0] = el)}
            onClick={startListening}
            disabled={listening}
            className={`flex items-center justify-center gap-2 px-6 py-3 w-full font-semibold rounded-xl transition-all transform
              ${
                listening
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-md hover:shadow-lg hover:scale-105"
              }`}
            onMouseEnter={(e) => {
              if (!listening) {
                gsap.to(e.target, {
                  scale: 1.05,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }
            }}
            onMouseLeave={(e) => {
              if (!listening) {
                gsap.to(e.target, {
                  scale: 1,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }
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
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              ></path>
            </svg>
            Start Listening
          </button>

          <button
            ref={(el) => (buttonsRef.current[1] = el)}
            onClick={stopListening}
            disabled={!listening}
            className={`flex items-center justify-center gap-2 px-6 py-3 w-full font-semibold rounded-xl transition-all transform
              ${
                !listening
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-md hover:shadow-lg hover:scale-105"
              }`}
            onMouseEnter={(e) => {
              if (listening) {
                gsap.to(e.target, {
                  scale: 1.05,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }
            }}
            onMouseLeave={(e) => {
              if (listening) {
                gsap.to(e.target, {
                  scale: 1,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }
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
            Stop Listening
          </button>

          <button
            ref={(el) => (buttonsRef.current[2] = el)}
            onClick={clearText}
            disabled={!text}
            className={`flex items-center justify-center gap-2 px-6 py-3 w-full font-semibold rounded-xl transition-all transform
              ${
                !text
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700 shadow-md hover:shadow-lg hover:scale-105"
              }`}
            onMouseEnter={(e) => {
              if (text) {
                gsap.to(e.target, {
                  scale: 1.05,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }
            }}
            onMouseLeave={(e) => {
              if (text) {
                gsap.to(e.target, {
                  scale: 1,
                  duration: 0.2,
                  ease: "power2.out",
                });
              }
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              ></path>
            </svg>
            Clear Text
          </button>
        </div>

        {/* Browser compatibility warning */}
        {!(window.SpeechRecognition || window.webkitSpeechRecognition) && (
          <div className="mt-6 p-4 bg-red-100 border border-red-300 rounded-xl text-red-700">
            <p className="font-semibold">Browser Compatibility Issue</p>
            <p>
              Your browser doesn't support the Web Speech API. Please try
              Chrome, Edge, or Safari.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealTimeSpeech;
