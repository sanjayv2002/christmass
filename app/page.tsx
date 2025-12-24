"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

// Snowflake component for animated background
function Snowflake({
  left,
  duration,
  opacity,
  size,
}: Readonly<{
  left: number;
  duration: number;
  opacity: number;
  size: number;
}>) {
  return (
    <div
      className="absolute text-white pointer-events-none"
      style={{
        left: `${left}%`,
        animation: `fall ${duration}s linear infinite`,
        opacity: opacity,
        fontSize: `${size}px`,
      }}
    >
      ❄
    </div>
  );
}

// Heart component for animated background
function Heart({
  left,
  duration,
  opacity,
  size,
}: Readonly<{
  left: number;
  duration: number;
  opacity: number;
  size: number;
}>) {
  return (
    <div
      className="absolute text-pink-300 pointer-events-none"
      style={{
        left: `${left}%`,
        animation: `fall ${duration}s linear infinite`,
        opacity: opacity,
        fontSize: `${size}px`,
      }}
    >
      ❤️
    </div>
  );
}

// Image component
function ImageCard({
  index,
  imagePath,
  onClick,
  isFavorite,
}: Readonly<{
  index: number;
  imagePath: string;
  onClick: () => void;
  isFavorite?: boolean;
}>) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      className={`group relative w-full h-64 sm:h-72 md:h-80 rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-pink-400 ${
        isFavorite
          ? "ring-2 ring-pink-400 ring-offset-2 ring-offset-transparent"
          : ""
      }`}
    >
      <Image
        src={imagePath}
        alt={`Photo of Anna ${index + 1}${
          isFavorite ? " - Favorite Memory" : ""
        }`}
        fill
        className="object-cover"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      {isFavorite && (
        <div className="absolute top-2 right-2 bg-pink-500/90 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs font-semibold flex items-center gap-1">
          ⭐ Favorite
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
}

// Image paths
const images = [
  "/images/anna-1-favorite.jpeg", // Your favorite memory
  "/images/anna-2.jpeg",
  "/images/anna-3.jpeg",
  "/images/anna-4.jpeg",
  "/images/anna-5.jpeg",
  "/images/anna-6.jpeg",
];

export default function Home() {
  const [snowflakes] = useState(() =>
    Array.from({ length: 30 }, () => ({
      left: Math.random() * 100,
      duration: 3 + Math.random() * 4,
      opacity: 0.3 + Math.random() * 0.7,
      size: 4 + Math.random() * 8,
    }))
  );
  const [hearts] = useState(() =>
    Array.from({ length: 20 }, () => ({
      left: Math.random() * 100,
      duration: 4 + Math.random() * 5,
      opacity: 0.4 + Math.random() * 0.6,
      size: 6 + Math.random() * 10,
    }))
  );
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Initialize audio and attempt autoplay
  useEffect(() => {
    const audio = document.getElementById(
      "background-music"
    ) as HTMLAudioElement;
    if (audio) {
      audio.loop = true;
      audio.volume = 0.5; // Set volume to 50%

      // Track playing state
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);

      audio.addEventListener("play", handlePlay);
      audio.addEventListener("pause", handlePause);

      // Strategy: Try muted first (browsers allow this), then unmute
      const attemptAutoplay = async () => {
        try {
          // Start muted to bypass autoplay restrictions
          audio.muted = true;
          await audio.play();
          setIsPlaying(true);
          // Unmute after a short delay
          setTimeout(() => {
            audio.muted = false;
            setIsMuted(false);
          }, 200);
        } catch (error) {
          // If muted autoplay fails, try on first user interaction
          const handleFirstClick = async () => {
            try {
              audio.muted = false;
              await audio.play();
              setIsPlaying(true);
            } catch (e) {
              console.log("User interaction play failed");
            }
            document.removeEventListener("click", handleFirstClick);
            document.removeEventListener("touchstart", handleFirstClick);
          };
          document.addEventListener("click", handleFirstClick, { once: true });
          document.addEventListener("touchstart", handleFirstClick, {
            once: true,
          });
        }
      };

      // Try when audio is ready
      const handleCanPlay = () => {
        attemptAutoplay();
      };

      audio.addEventListener("canplaythrough", handleCanPlay);
      audio.addEventListener("loadeddata", handleCanPlay);

      // Also try immediately after a short delay
      setTimeout(() => {
        attemptAutoplay();
      }, 500);

      return () => {
        audio.removeEventListener("play", handlePlay);
        audio.removeEventListener("pause", handlePause);
        audio.removeEventListener("canplaythrough", handleCanPlay);
        audio.removeEventListener("loadeddata", handleCanPlay);
      };
    }
  }, []);

  // Handle mute/unmute
  useEffect(() => {
    const audio = document.getElementById(
      "background-music"
    ) as HTMLAudioElement;
    if (audio) {
      audio.muted = isMuted;
    }
  }, [isMuted]);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-rose-950 via-pink-950 to-red-950 overflow-hidden">
      {/* Background Music */}
      <audio id="background-music" preload="auto" loop autoPlay>
        <source src="/images/KALYANI.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>

      {/* Play/Pause and Mute/Unmute Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex gap-3">
        {/* Play Button - Shows when not playing */}
        {!isPlaying && (
          <button
            onClick={async () => {
              const audio = document.getElementById(
                "background-music"
              ) as HTMLAudioElement;
              if (audio) {
                try {
                  await audio.play();
                  setIsPlaying(true);
                } catch (error) {
                  console.error("Error playing audio:", error);
                }
              }
            }}
            className="bg-pink-500/80 hover:bg-pink-600 backdrop-blur-lg text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-pink-400"
            aria-label="Play music"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
        )}

        {/* Pause and Mute Buttons - Show when playing */}
        {isPlaying && (
          <>
            <button
              onClick={() => {
                const audio = document.getElementById(
                  "background-music"
                ) as HTMLAudioElement;
                if (audio) {
                  audio.pause();
                  setIsPlaying(false);
                }
              }}
              className="bg-pink-500/80 hover:bg-pink-600 backdrop-blur-lg text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-pink-400"
              aria-label="Pause music"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>
            <button
              onClick={() => {
                const audio = document.getElementById(
                  "background-music"
                ) as HTMLAudioElement;
                if (audio) {
                  audio.muted = !isMuted;
                  setIsMuted(!isMuted);
                }
              }}
              className="bg-pink-500/80 hover:bg-pink-600 backdrop-blur-lg text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-pink-400"
              aria-label={isMuted ? "Unmute music" : "Mute music"}
            >
              {isMuted ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
              )}
            </button>
          </>
        )}
      </div>

      {/* Animated snowflakes and hearts */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {snowflakes.map((flake, i) => (
          <Snowflake
            key={`snow-${i}`}
            left={flake.left}
            duration={flake.duration}
            opacity={flake.opacity}
            size={flake.size}
          />
        ))}
        {hearts.map((heart, i) => (
          <Heart
            key={`heart-${i}`}
            left={heart.left}
            duration={heart.duration}
            opacity={heart.opacity}
            size={heart.size}
          />
        ))}
      </div>

      {/* Main content */}
      <main className="relative z-20">
        {/* Hero Section - Split Creative Layout */}
        <section className="min-h-screen flex flex-col lg:flex-row items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-10 gap-8 lg:gap-16">
          {/* Left side - Title */}
          <div className="flex-1 flex flex-col justify-center items-center lg:items-start text-center lg:text-left">
            <div className="animate-bounce mb-6 lg:mb-8">
              <span className="text-7xl sm:text-8xl lg:text-9xl">🎄</span>
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-6">
              <span className="block animate-fade-in">Merry</span>
              <span className="block mt-2 bg-gradient-to-r from-pink-400 via-red-400 to-rose-400 bg-clip-text text-transparent animate-fade-in-delay">
                Christmas
              </span>
              <span className="block mt-2 text-4xl sm:text-5xl md:text-6xl animate-fade-in-delay-2">
                My Anna 💖
              </span>
            </h1>
          </div>

          {/* Right side - Message */}
          <div className="flex-1 flex flex-col justify-center max-w-xl">
            <div className="bg-gradient-to-br from-pink-500/30 via-rose-500/30 to-red-500/30 backdrop-blur-lg rounded-3xl p-8 sm:p-10 border border-pink-300/40 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-500">
              <p className="text-lg sm:text-xl md:text-2xl text-white/95 leading-relaxed space-y-4 animate-fade-in-delay-2">
                <span className="block font-semibold text-pink-200">
                  This Christmas I dedicate to the love of my life.
                </span>
                <span className="block">
                  My Home, My Peace and My Chaos, My Anna.
                </span>
                <span className="block text-pink-200">
                  You make me feel special, and You are everything I want for
                  this christmas and in this life
                </span>
              </p>
            </div>
            <button
              onClick={() => {
                document
                  .getElementById("memories")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="mt-8 px-8 py-4 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-full font-semibold text-base hover:from-pink-600 hover:to-red-600 transform hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-pink-400 self-center lg:self-start"
            >
              💝 Our Story
            </button>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce lg:hidden">
            <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </section>

        {/* Memories Section - Staggered Creative Layout */}
        <section
          id="memories"
          className="min-h-screen py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 sm:mb-20">
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6">
                Our Beautiful Memories
              </h2>
              <p className="text-xl sm:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed">
                Every moment with you is a treasure and will definitely be my 7
                mins, these are some of my favs
              </p>
            </div>

            {/* Special Memories Cards - Staggered Layout */}
            <div className="space-y-8 sm:space-y-12 mb-20 sm:mb-24">
              {/* FreeFire Memory - Left Aligned */}
              <div className="flex justify-start">
                <div className="bg-gradient-to-br from-red-500/20 via-pink-500/20 to-rose-500/20 backdrop-blur-lg rounded-3xl p-8 sm:p-10 border border-pink-300/30 transform transition-all duration-500 hover:scale-105 hover:bg-gradient-to-br hover:from-red-500/30 hover:via-pink-500/30 hover:to-rose-500/30 hover:shadow-2xl max-w-2xl -rotate-1 hover:rotate-0">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-5xl sm:text-6xl">🎮</div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white">
                      Playing FreeFire Together
                    </h3>
                  </div>
                  <p className="text-white/90 text-base sm:text-lg leading-relaxed">
                    Playing free fire with you, slowly staking out, collecting
                    things. Running around together, finishing those noobs and
                    getting booyahs even when we suck a lot was my fav thing
                    this year
                  </p>
                </div>
              </div>

              {/* Late Night Calls Memory - Right Aligned */}
              <div className="flex justify-end">
                <div className="bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-red-500/20 backdrop-blur-lg rounded-3xl p-8 sm:p-10 border border-pink-300/30 transform transition-all duration-500 hover:scale-105 hover:bg-gradient-to-br hover:from-pink-500/30 hover:via-rose-500/30 hover:to-red-500/30 hover:shadow-2xl max-w-2xl rotate-1 hover:rotate-0">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-5xl sm:text-6xl">🌙</div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white">
                      Our Late Night Calls
                    </h3>
                  </div>
                  <p className="text-white/90 text-base sm:text-lg leading-relaxed">
                    The calls both gmeet and when I randomly call you the way
                    you get worried when I do something stupid. The way you
                    update me when I feel worried. I love you so much for that,
                    makes me fall for you more everyday
                  </p>
                </div>
              </div>

              {/* Dancing Memory - Left Aligned, Larger */}
              <div className="flex justify-start">
                <div className="bg-gradient-to-br from-rose-500/20 via-pink-500/20 to-red-500/20 backdrop-blur-lg rounded-3xl p-8 sm:p-10 border border-pink-300/30 transform transition-all duration-500 hover:scale-105 hover:bg-gradient-to-br hover:from-rose-500/30 hover:via-pink-500/30 hover:to-red-500/30 hover:shadow-2xl max-w-2xl -rotate-1 hover:rotate-0">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-5xl sm:text-6xl">💃</div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white">
                      When You Dance For Me
                    </h3>
                  </div>
                  <p className="text-white/90 text-base sm:text-lg leading-relaxed">
                    The way you dance, everytime, the elegance the grace the
                    smooth criminal that makes me ogle and get mesmerized
                    everytime I see you, it&apos;s more than what I can dream
                    of. It&apos;s watching my dream girl come to life every time
                  </p>
                </div>
              </div>
            </div>

            {/* Her Photos Section */}
            <div className="text-center mb-12 sm:mb-16">
              <h3 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
                Beautiful You 💖
              </h3>
              <p className="text-xl sm:text-2xl text-white/80 max-w-3xl mx-auto">
                Here are some of my favorite photos of you. Each one reminds me
                how lucky and blessed I am.
              </p>
            </div>

            {/* Creative Image Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {images.map((imagePath, i) => (
                <div
                  key={i}
                  className={`transform transition-all duration-500 hover:scale-[1.02] ${
                    i === 0 || i === 3 ? "sm:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <ImageCard
                    index={i}
                    imagePath={imagePath}
                    onClick={() => setSelectedImage(i)}
                    isFavorite={i === 0}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Message Section - Letter Style */}
        <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12">
            {/* Envelope/Letter Design */}
            <div className="relative">
              <div className="absolute -top-8 -left-8 text-6xl sm:text-8xl opacity-30 animate-pulse">
                💌
              </div>
              <div className="bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-red-500/20 backdrop-blur-lg rounded-3xl p-8 sm:p-12 lg:p-16 border-2 border-pink-300/40 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-500 relative z-10">
                {/* Letter Header */}
                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-pink-300/30">
                  <div className="text-5xl sm:text-6xl">💕</div>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
                    A Letter For You
                  </h2>
                </div>
                <p className="text-base sm:text-lg md:text-xl text-white/90 leading-relaxed space-y-6 text-left">
                  <span className="block">
                    This christmas I want to tell you how much you mean to me,
                    in my life how much you made me happy, the happiest.
                  </span>
                  <span className="block text-pink-200 font-medium">
                    From our duo matches to the late night calls. Every one of
                    it is a special moment and this moment is what I dreamt of
                    last christmas and to you my love I give me.
                  </span>
                  <span className="block">
                    I&apos;ll never leave you...never ever... and all I want for
                    this christmas and the ones to come is YOU.
                  </span>
                  <div className="mt-10 pt-6 border-t border-pink-300/30 text-center">
                    <p className="text-2xl sm:text-3xl md:text-4xl font-bold text-red-300">
                      Merry christmas my anna. 🦓💕💖🎄
                    </p>
                    <p className="text-white/60 text-sm sm:text-base mt-4">
                      With all my love,
                    </p>
                    <p className="text-pink-200 text-lg sm:text-xl font-semibold mt-2">
                      Sanjay
                    </p>
                  </div>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Poem Section */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-red-500/20 backdrop-blur-lg rounded-3xl p-10 sm:p-12 lg:p-16 border border-pink-300/30 shadow-2xl">
              <div className="text-center space-y-6">
                <div className="text-5xl sm:text-6xl mb-6">💫</div>
                <div className="text-white/95 text-lg sm:text-xl md:text-2xl leading-relaxed font-medium space-y-4 italic">
                  <p className="block">He will never go away from you</p>
                  <p className="block text-pink-200">
                    And he will wait everyday for your good nights
                  </p>
                  <p className="block">
                    Even if he doesn&apos;t get it sometimes
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 sm:py-12 text-center text-white/70">
          <p className="text-sm sm:text-base">By Sanjay for you Anna</p>
        </footer>
      </main>

      {/* Image Modal */}
      {selectedImage !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setSelectedImage(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setSelectedImage(null);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <div
            className="relative max-w-5xl w-full max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 z-10 text-white text-3xl hover:text-red-400 transition-colors focus:outline-none focus:ring-2 focus:ring-white rounded-full w-10 h-10 flex items-center justify-center bg-black/50 hover:bg-black/70"
              aria-label="Close image viewer"
            >
              ✕
            </button>
            <div className="group relative w-full rounded-2xl overflow-hidden border-4 border-pink-300/50 shadow-2xl bg-black/30 backdrop-blur-sm">
              <Image
                src={images[selectedImage]}
                alt={`Photo of Anna ${selectedImage + 1}${
                  selectedImage === 0 ? " - Favorite Memory" : ""
                }`}
                width={1200}
                height={800}
                className="w-full h-auto max-h-[85vh] object-contain"
                priority
              />
              {selectedImage === 0 && (
                <div className="absolute top-4 right-4 bg-pink-500/90 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-semibold flex items-center gap-2 shadow-lg">
                  ⭐ Favorite Memory
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
