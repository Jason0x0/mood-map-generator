import React, { useState, useRef, useEffect } from 'react';
import type { MoodData, WeatherData } from '../types';
import Spinner from './icons/Spinner';
import { VolumeOnIcon, VolumeOffIcon } from './icons/VolumeIcons';


interface MoodDisplayProps {
  moodData: MoodData | null;
  weatherData: WeatherData | null;
  isLoading: boolean;
  error: string | null;
}

const LoadingPlaceholder: React.FC<{className?: string}> = ({ className }) => (
    <div className={`bg-gray-700/50 animate-pulse rounded-lg ${className}`}></div>
);


const MoodDisplay: React.FC<MoodDisplayProps> = ({ moodData, weatherData, isLoading, error }) => {
    const [isMuted, setIsMuted] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const audioElement = audioRef.current;
        if (audioElement && moodData?.audioSrc) {
            // Check against currentSrc which is the absolute URL, to prevent reloading the same source
            if (audioElement.currentSrc !== moodData.audioSrc) {
                audioElement.src = moodData.audioSrc;
            }
            // Attempt to play. This might be blocked by browser autoplay policies
            // but will succeed if user has interacted with the page.
            audioElement.play().catch(error => {
                console.warn('Autoplay was prevented by the browser. A user interaction is needed to start audio.');
            });
        } else if (audioElement) {
            // If there's no mood data, pause the audio
            audioElement.pause();
        }
    }, [moodData]);
    
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="w-full max-w-sm md:max-w-md lg:max-w-lg mx-auto p-6 space-y-6">
                    <div className="flex justify-center items-center h-64 md:h-80 lg:h-96 w-full">
                        <div className="text-center text-gray-400">
                           <Spinner className="w-12 h-12 mx-auto mb-4 text-sky-400" />
                           <p className="font-light">Generating mood...</p>
                        </div>
                    </div>
                    <LoadingPlaceholder className="h-4 w-3/4 mx-auto" />
                    <LoadingPlaceholder className="h-4 w-1/2 mx-auto" />
                    <LoadingPlaceholder className="h-4 w-1/3 mx-auto mt-4" />
                </div>
            )
        }
        
        if (error) {
            return (
                <div className="text-center text-red-400 bg-red-900/30 p-6 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">An Error Occurred</h3>
                    <p>{error}</p>
                </div>
            )
        }
        
        if (moodData && weatherData) {
            return (
                <div className="w-full max-w-sm md:max-w-md lg:max-w-lg mx-auto p-6 space-y-6 animate-fade-in">
                    <div 
                        className="mood-graphic-container aspect-square w-full rounded-lg overflow-hidden shadow-2xl shadow-sky-900/20 relative"
                        data-weather={weatherData.main}
                    >
                        <img src={moodData.graphicUrl} alt="Generated mood graphic" className="w-full h-full object-cover"/>
                    </div>
                    <div className="text-center">
                        <p className="text-gray-300 italic text-lg leading-relaxed">"{moodData.text}"</p>
                        <div className="mt-6 text-gray-500 text-sm font-mono flex flex-col items-center gap-2">
                           <div className="flex items-center gap-4">
                                <p className="text-sky-400">♪ {moodData.audioDescription}</p>
                                <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-white transition-colors" aria-label={isMuted ? 'Unmute' : 'Mute'}>
                                    {isMuted ? <VolumeOffIcon /> : <VolumeOnIcon />}
                                </button>
                           </div>
                            <p>Location: {weatherData.location}</p>
                            <p>Condition: {weatherData.main}, {weatherData.temperature}°C</p>
                        </div>
                    </div>
                </div>
            )
        }

        return null;
    }

  return (
    <div className="w-full min-h-[300px] flex items-center justify-center">
        {renderContent()}
        <audio ref={audioRef} loop muted={isMuted} playsInline />
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.7s ease-out forwards;
          }

          /* --- Dynamic Mood Animations --- */
          .mood-graphic-container {
            transform: translateZ(0); /* Promotes to a new rendering layer for smoother animation */
          }

          /* Clear: Gentle pulse and glow */
          @keyframes pulse-glow {
            0%, 100% { 
              transform: scale(1);
              box-shadow: 0 0 20px -10px rgba(251, 191, 36, 0.3); 
            }
            50% { 
              transform: scale(1.02);
              box-shadow: 0 0 40px 0px rgba(251, 191, 36, 0.5); 
            }
          }
          .mood-graphic-container[data-weather="Clear"] {
            animation: pulse-glow 8s ease-in-out infinite;
          }

          /* Clouds: Faster, more noticeable panning */
          @keyframes slow-pan {
            0% { transform: scale(1.1) translateX(-5%); }
            100% { transform: scale(1.1) translateX(5%); }
          }
          .mood-graphic-container[data-weather="Clouds"] img {
            animation: slow-pan 15s ease-in-out infinite alternate;
          }

          /* Mist: Fading in and out, with a slow pan */
          @keyframes mist-fade {
            0%, 100% { opacity: 0.8; transform: scale(1.15) translateX(-2%); }
            50% { opacity: 1; transform: scale(1.15) translateX(2%); }
          }
          .mood-graphic-container[data-weather="Mist"] img {
             animation: mist-fade 10s ease-in-out infinite alternate;
          }

          /* Rain: Animated streaks overlay */
          @keyframes rain-streaks {
            0% { background-position: 0% 0%; }
            100% { background-position: 20% 40%; }
          }
          .mood-graphic-container[data-weather="Rain"]::after {
            content: '';
            position: absolute;
            inset: 0;
            background-image: repeating-linear-gradient(
              -30deg,
              transparent,
              transparent 5px,
              rgba(255, 255, 255, 0.1) 5px,
              rgba(255, 255, 255, 0.1) 6px
            );
            background-size: 200% 200%;
            animation: rain-streaks 1s linear infinite;
          }

          /* Snow: Gentle falling flakes overlay */
          @keyframes snow-fall {
            0% { background-position: 0 0, 30px 30px; }
            100% { background-position: 0px 100px, 30px 130px; }
          }
          .mood-graphic-container[data-weather="Snow"]::after {
            content: '';
            position: absolute;
            inset: 0;
            background-image: 
              radial-gradient(circle, white 1px, transparent 1.5px),
              radial-gradient(circle, white 1px, transparent 1.5px);
            background-size: 50px 50px, 70px 70px;
            background-position: 0 0, 30px 30px;
            animation: snow-fall 8s linear infinite;
            opacity: 0.8;
          }

          /* Thunderstorm: Quick flash overlay */
          @keyframes flash {
            0%, 96%, 100% { opacity: 0; }
            97% { opacity: 0.8; }
            98.5% { opacity: 0.2; }
            99% { opacity: 1; }
          }
          .mood-graphic-container[data-weather="Thunderstorm"]::after {
            content: '';
            position: absolute;
            inset: 0;
            background-color: #e0e7ff;
            opacity: 0;
            animation: flash 7s ease-in-out infinite;
            animation-delay: 2s;
          }
        `}</style>
    </div>
  );
};

export default MoodDisplay;