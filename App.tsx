import React, { useState, useCallback } from 'react';
import WorldMap from './components/WorldMap';
import MoodDisplay from './components/MoodDisplay';
import { getWeather } from './services/weatherService';
import { generateMoodText, generateMoodGraphic } from './services/geminiService';
import type { Coordinates, WeatherData, MoodData } from './types';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [moodData, setMoodData] = useState<MoodData | null>(null);
  const [showIntro, setShowIntro] = useState<boolean>(true);

  const getAudioDescription = (main: WeatherData['main']): string => {
    switch (main) {
      case 'Rain':
        return 'The gentle patter of rain against a window pane.';
      case 'Clear':
        return 'A soft, ambient hum of a peaceful day.';
      case 'Clouds':
        return 'A low, resonant drone of wind through clouds.';
      case 'Snow':
        return 'The profound silence of a world covered in snow.';
      case 'Thunderstorm':
        return 'Distant rumbles of thunder and falling rain.';
      case 'Mist':
         return 'Subtle, echoing drips in a quiet, misty morning.';
      default:
        return 'The subtle soundscape of the current weather.';
    }
  };

  const getAudioSrc = (main: WeatherData['main']): string => {
    // Creative Commons or public domain audio sources
    switch (main) {
      case 'Rain':
        return 'https://cdn.pixabay.com/audio/2022/11/17/audio_87a2a33a59.mp3'; // Gentle rain
      case 'Clear':
        return 'https://cdn.pixabay.com/audio/2024/02/07/audio_d54f82a60d.mp3'; // Calm ambient
      case 'Clouds':
        return 'https://cdn.pixabay.com/audio/2022/02/08/audio_34ba9a7c3b.mp3'; // Soft wind
      case 'Snow':
        return 'https://cdn.pixabay.com/audio/2022/11/22/audio_24a234b673.mp3'; // Quiet, ethereal drone
      case 'Thunderstorm':
        return 'https://cdn.pixabay.com/audio/2022/09/23/audio_27b8a1e949.mp3'; // Distant thunder and rain
      case 'Mist':
         return 'https://cdn.pixabay.com/audio/2022/12/22/audio_fb467812c1.mp3'; // Mysterious pad
      default:
        return '';
    }
  }

  const getBackgroundStyle = (main: WeatherData['main'] | null): React.CSSProperties => {
    const defaultColor = '#111827'; // bg-gray-900
    if (!main) return { backgroundColor: defaultColor };

    const colors: Record<WeatherData['main'], string> = {
        Clear: '#0c2a4d',      // Deep blue night
        Clouds: '#4a5568',     // Slate gray
        Rain: '#2c3e50',       // Dark desaturated blue
        Thunderstorm: '#1f2937', // Very dark gray
        Snow: '#374151',       // Cool gray
        Mist: '#4b5563',       // Foggy gray
    };

    return { 
        backgroundColor: colors[main],
        transition: 'background-color 1.5s ease-in-out',
    };
  };

  const handleMapClick = useCallback(async (coords: Coordinates) => {
    setIsLoading(true);
    setError(null);
    setMoodData(null);
    // Don't reset weather data immediately to allow background to fade out smoothly
    if (showIntro) setShowIntro(false);

    try {
      const weather = await getWeather(coords);
      setWeatherData(weather);

      const [text, graphicUrl] = await Promise.all([
        generateMoodText(weather),
        generateMoodGraphic(weather),
      ]);
      
      const audioDescription = getAudioDescription(weather.main);
      const audioSrc = getAudioSrc(weather.main);

      setMoodData({
        text,
        graphicUrl,
        audioDescription,
        audioSrc,
      });

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setWeatherData(null); // Reset on error
    } finally {
      setIsLoading(false);
    }
  }, [showIntro]);

  return (
    <main style={getBackgroundStyle(weatherData?.main ?? null)} className="text-white min-h-screen w-full flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8">
        <div className="w-full lg:w-1/2 h-[40vh] md:h-[50vh] lg:h-[70vh] rounded-lg bg-gray-800/50 shadow-lg">
          <WorldMap onMapClick={handleMapClick} isLoading={isLoading} />
        </div>
        <div className="w-full lg:w-1/2">
          {showIntro && (
            <div className="text-center animate-fade-in">
              <h1 className="text-4xl md:text-5xl font-bold text-sky-400">MeteoMood</h1>
              <p className="mt-4 text-lg text-gray-400">Click a location on the map to generate a mood.</p>
            </div>
          )}
          {(!showIntro) && (
             <MoodDisplay 
                moodData={moodData} 
                weatherData={weatherData}
                isLoading={isLoading} 
                error={error} 
            />
          )}
        </div>
      </div>
       <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fade-in 0.7s ease-out forwards;
          }
        `}</style>
    </main>
  );
};

export default App;