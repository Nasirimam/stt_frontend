import { Link, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";

const navLinks = [
  {
    name: "File Upload",
    path: "/",
    activeClass:
      "bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg",
    icon: "📁",
  },
  {
    name: "Recorder",
    path: "/recorder",
    activeClass:
      "bg-gradient-to-r from-green-600 to-green-800 text-white shadow-lg",
    icon: "🎙️",
  },
  {
    name: "Live Listening",
    path: "/realtime",
    activeClass:
      "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg",
    icon: "🔴",
  },
  {
    name: "All Transcripts",
    path: "/all",
    activeClass:
      "bg-gradient-to-r from-gray-700 to-gray-900 text-white shadow-lg",
    icon: "📋",
  },
];

const Navbar = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hoveredButton, setHoveredButton] = useState(null);

  // refs for GSAP
  const sidebarRef = useRef(null);
  const overlayRef = useRef(null);
  const linksRef = useRef([]);
  const navbarRef = useRef(null);
  const logoRef = useRef(null);
  const desktopLinksRef = useRef([]);
  const buttonRefs = useRef([]);
  const iconRefs = useRef([]);

  // Animate navbar on mount
  useEffect(() => {
    gsap.fromTo(
      navbarRef.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }
    );

    gsap.fromTo(
      logoRef.current,
      { x: -50, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.3 }
    );

    gsap.fromTo(
      desktopLinksRef.current,
      { y: -20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: "power2.out",
        stagger: 0.1,
        delay: 0.5,
      }
    );

    // Animate icons on mount
    gsap.fromTo(
      iconRefs.current,
      { scale: 0, rotation: -180 },
      {
        scale: 1,
        rotation: 0,
        duration: 0.5,
        ease: "back.out(1.7)",
        stagger: 0.1,
        delay: 0.7,
      }
    );
  }, []);

  // Animate sidebar open
  useEffect(() => {
    if (sidebarOpen) {
      // Prevent body scrolling when sidebar is open
      document.body.style.overflow = "hidden";

      gsap.fromTo(
        sidebarRef.current,
        { x: -300, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }
      );

      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 0.5, duration: 0.4, ease: "power2.out" }
      );

      gsap.fromTo(
        linksRef.current,
        { x: -50, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.1, delay: 0.2 }
      );
    } else {
      // Re-enable scrolling when sidebar is closed
      document.body.style.overflow = "unset";
    }

    // Cleanup function
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [sidebarOpen]);

  // Button hover animations
  useEffect(() => {
    if (hoveredButton !== null && buttonRefs.current[hoveredButton]) {
      const button = buttonRefs.current[hoveredButton];
      const icon = iconRefs.current[hoveredButton];

      // Animate button on hover
      gsap.to(button, {
        scale: 1.05,
        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2)",
        duration: 0.3,
        ease: "power2.out",
      });

      // Animate icon on hover
      gsap.to(icon, {
        scale: 1.2,
        rotation: "+=10",
        duration: 0.3,
        ease: "power2.out",
      });

      // Animate on hover out
      return () => {
        if (location.pathname !== navLinks[hoveredButton].path) {
          gsap.to(button, {
            scale: 1,
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            duration: 0.3,
            ease: "power2.out",
          });

          gsap.to(icon, {
            scale: 1,
            rotation: 0,
            duration: 0.3,
            ease: "power2.out",
          });
        }
      };
    }
  }, [hoveredButton, location.pathname]);

  // Animate active buttons on route change
  useEffect(() => {
    buttonRefs.current.forEach((button, index) => {
      if (button) {
        const isActive = location.pathname === navLinks[index].path;
        const icon = iconRefs.current[index];

        if (isActive) {
          gsap.to(button, {
            scale: 1.05,
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)",
            duration: 0.4,
            ease: "power2.out",
          });

          gsap.to(icon, {
            scale: 1.2,
            rotation: "+=5",
            duration: 0.4,
            ease: "elastic.out(1, 0.5)",
          });
        } else {
          gsap.to(button, {
            scale: 1,
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            duration: 0.4,
            ease: "power2.out",
          });

          gsap.to(icon, {
            scale: 1,
            rotation: 0,
            duration: 0.4,
            ease: "power2.out",
          });
        }
      }
    });
  }, [location.pathname]);

  return (
    <>
      {/* Top Navbar with Gradient Background */}
      <nav
        ref={navbarRef}
        className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg px-6 py-4 flex justify-between items-center"
      >
        <div className="flex items-center">
          <h2
            ref={logoRef}
            className="text-2xl font-bold text-white flex items-center"
          >
            <span className="mr-2" role="img" aria-label="Microphone">
              🎤
            </span>
            STT App
          </h2>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex space-x-4">
          {navLinks.map((link, i) => (
            <Link
              key={link.path}
              ref={(el) => {
                desktopLinksRef.current[i] = el;
                buttonRefs.current[i] = el;
              }}
              to={link.path}
              onMouseEnter={() => setHoveredButton(i)}
              onMouseLeave={() => setHoveredButton(null)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all transform flex items-center ${
                location.pathname === link.path
                  ? link.activeClass
                  : "bg-white/10 text-white/90 hover:bg-white/20 backdrop-blur-sm"
              }`}
            >
              <span
                ref={(el) => (iconRefs.current[i] = el)}
                className="mr-2 text-lg"
              >
                {link.icon}
              </span>
              {link.name}
            </Link>
          ))}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          className="md:hidden text-2xl font-bold text-white hover:scale-110 transition-transform relative w-10 h-10 flex items-center justify-center"
          onClick={() => setSidebarOpen(true)}
          onMouseEnter={(e) => {
            gsap.to(e.target, {
              scale: 1.1,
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
          aria-label="Open menu"
        >
          <span className="absolute">☰</span>
        </button>
      </nav>

      {/* Sidebar (Mobile only) with Gradient Background */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex">
          {/* Dark overlay with close animation */}
          <div
            ref={overlayRef}
            className="fixed inset-0 bg-black opacity-0"
            onClick={() => setSidebarOpen(false)}
          ></div>

          {/* Sidebar menu */}
          <aside
            ref={sidebarRef}
            className="relative w-64 bg-gradient-to-b from-indigo-700 to-purple-700 shadow-lg h-full p-6 z-50"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white flex items-center">
                <span className="mr-2" role="img" aria-label="Microphone">
                  🎤
                </span>
                STT App
              </h2>
              <button
                className="text-2xl text-white hover:text-gray-200"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <nav className="flex flex-col space-y-4">
              {navLinks.map((link, i) => (
                <Link
                  key={link.path}
                  ref={(el) => (linksRef.current[i] = el)}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`px-4 py-3 rounded-lg font-semibold transition-all flex items-center ${
                    location.pathname === link.path
                      ? link.activeClass
                      : "bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                  }`}
                >
                  <span className="text-xl mr-3">{link.icon}</span>
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* File Upload Demo in Blue */}
            <div className="mt-8 p-4 bg-blue-900/30 rounded-lg border border-blue-500/50">
              <h3 className="text-white font-semibold mb-2">File Upload</h3>
              <label className="flex flex-col items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow-md tracking-wide uppercase cursor-pointer hover:bg-blue-600 hover:shadow-lg transition-all duration-300 ease-in-out">
                <span className="text-base leading-normal">Select a file</span>
                <input type="file" className="hidden" />
              </label>
              <p className="text-blue-200 text-xs mt-2">
                Supported: MP3, WAV, FLAC
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Navbar;
