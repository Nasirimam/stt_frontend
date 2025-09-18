import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { gsap } from "gsap";

const AllTranscripts = () => {
  const [transcripts, setTranscripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  // Refs for GSAP animations
  const containerRef = useRef(null);
  const titleRef = useRef(null);
  const cardsRef = useRef([]);
  const emptyStateRef = useRef(null);

  // Fetch transcripts
  const fetchTranscripts = async () => {
    try {
      const res = await axios.get("https://stt-backend-1-t142.onrender.com/transcripts");
      setTranscripts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTranscripts();
  }, []);

  // Animate components on mount
  useEffect(() => {
    gsap.fromTo(
      containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.8, ease: "power2.out" }
    );

    gsap.fromTo(
      titleRef.current,
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.2 }
    );

    // Animate cards when they change
    if (transcripts.length > 0 && cardsRef.current.length > 0) {
      // Filter out null refs
      const validCardRefs = cardsRef.current.filter((ref) => ref !== null);

      if (validCardRefs.length > 0) {
        gsap.fromTo(
          validCardRefs,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
            delay: 0.4,
          }
        );
      }
    } else if (transcripts.length === 0 && emptyStateRef.current) {
      gsap.fromTo(
        emptyStateRef.current,
        { scale: 0.9, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: "back.out(1.7)",
          delay: 0.4,
        }
      );
    }
  }, [transcripts]);

  // Delete transcript
  const handleDelete = async (id) => {
    try {
      await axios.delete(`https://stt-backend-1-t142.onrender.com/transcripts/${id}`);

      // Find the card to remove
      const cardIndex = cardsRef.current.findIndex(
        (ref) => ref && ref.dataset && ref.dataset.id === id
      );

      if (cardIndex !== -1 && cardsRef.current[cardIndex]) {
        // Animate deletion
        gsap.to(cardsRef.current[cardIndex], {
          opacity: 0,
          x: -100,
          duration: 0.4,
          ease: "power2.in",
          onComplete: () => {
            // Remove the transcript from state
            setTranscripts((prev) => prev.filter((t) => t._id !== id));
            // Clear the ref to prevent GSAP errors
            cardsRef.current[cardIndex] = null;
          },
        });
      } else {
        // Fallback if animation fails
        setTranscripts((prev) => prev.filter((t) => t._id !== id));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete transcript");
    }
  };

  // Copy transcript
  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);

    // Reset copied indicator after 2 seconds
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  if (loading) {
    return (
      <div
        ref={containerRef}
        className="min-h-screen w-full bg-gradient-to-br from-indigo-50 to-purple-100 p-6 flex items-center justify-center"
      >
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 mb-4"></div>
          <p className="text-gray-700 text-lg">Loading transcripts...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="min-h-screen w-full bg-gradient-to-br from-indigo-50 to-purple-100 p-6"
    >
      <div className="max-w-6xl mx-auto">
        <h2
          ref={titleRef}
          className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
        >
          All Transcripts
        </h2>

        {transcripts.length === 0 ? (
          <div
            ref={emptyStateRef}
            className="bg-white p-8 rounded-xl shadow-md text-center"
          >
            <svg
              className="w-16 h-16 mx-auto text-gray-400 mb-4"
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
            <p className="text-gray-700 text-lg">No transcripts available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {transcripts.map((item, index) => (
              <div
                key={item._id}
                ref={(el) => {
                  // Only set the ref if the element exists
                  if (el) {
                    cardsRef.current[index] = el;
                    el.dataset.id = item._id;
                  }
                }}
                className="bg-white p-5 rounded-xl shadow-md border border-gray-200 flex flex-col justify-between transition-transform hover:shadow-lg hover:-translate-y-1"
              >
                {/* Header with filename and date */}
                <div className="mb-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center">
                      <svg
                        className="w-5 h-5 text-indigo-500 mr-2"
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
                      <p
                        className="text-gray-700 font-semibold truncate"
                        title={item.filename || "Unknown"}
                      >
                        {item.filename || "Unknown"}
                      </p>
                    </div>
                  </div>

                  {/* Transcript preview */}
                  <div className="h-40 overflow-hidden relative">
                    <p className="text-gray-800 text-sm leading-relaxed">
                      {item.transcript.length > 200
                        ? `${item.transcript.substring(0, 200)}...`
                        : item.transcript}
                    </p>
                    {item.transcript.length > 200 && (
                      <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-white to-transparent"></div>
                    )}
                  </div>
                </div>

                {/* Footer with date and buttons */}
                <div>
                  <p className="text-gray-500 text-xs mb-3">
                    {formatDate(item.createdAt)}
                  </p>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleCopy(item._id, item.transcript)}
                      className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition ${
                        copiedId === item._id
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                      }`}
                    >
                      {copiedId === item._id ? (
                        <>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M5 13l4 4L19 7"
                            ></path>
                          </svg>
                          Copied!
                        </>
                      ) : (
                        <>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            ></path>
                          </svg>
                          Copy
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleDelete(item._id)}
                      className="flex items-center gap-1 px-3 py-2 bg-red-100 text-red-700 text-sm font-medium rounded-lg hover:bg-red-200 transition"
                    >
                      <svg
                        className="w-4 h-4"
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
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Transcript count */}
        {transcripts.length > 0 && (
          <div className="mt-6 text-center text-gray-600">
            {transcripts.length} transcript{transcripts.length !== 1 ? "s" : ""}{" "}
            total
          </div>
        )}
      </div>
    </div>
  );
};

export default AllTranscripts;
