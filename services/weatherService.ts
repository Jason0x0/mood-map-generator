
import type { Coordinates, WeatherData } from '../types';

// Mock reverse geocoding to get a plausible location name
const getMockLocationName = async (lat: number, lon: number): Promise<string> => {
    // In a real app, this would use a reverse geocoding API
    if (lat > 66.5) return "Arctic Circle";
    if (lat > 45) return "Northern Temperate Zone";
    if (lat > 23.5) return "Northern Subtropics";
    if (lat > -23.5) return "Equatorial Zone";
    if (lat > -45) return "Southern Subtropics";
    if (lat > -66.5) return "Southern Temperate Zone";
    return "Antarctic Circle";
}

// Mock weather generation based on latitude
export const getWeather = async (coords: Coordinates): Promise<WeatherData> => {
  const [lon, lat] = coords;
  const location = await getMockLocationName(lat, lon);
  const absoluteLat = Math.abs(lat);
  
  let main: WeatherData['main'];
  let temperature: number;
  let description: string;
  
  const randomFactor = Math.random();

  if (absoluteLat > 65) { // Polar regions
    main = 'Snow';
    temperature = -15 + randomFactor * 10;
    description = "Crisp, biting cold under a pale sun.";
  } else if (absoluteLat > 40) { // Temperate regions
    if (randomFactor > 0.7) {
      main = 'Rain';
      temperature = 8 + randomFactor * 7;
      description = "A steady drizzle blankets the landscape.";
    } else if (randomFactor > 0.4) {
      main = 'Clouds';
      temperature = 12 + randomFactor * 8;
      description = "A thick layer of clouds hangs overhead.";
    } else {
      main = 'Clear';
      temperature = 15 + randomFactor * 10;
      description = "A clear day with a gentle breeze.";
    }
  } else if (absoluteLat > 20) { // Subtropical regions
    if (randomFactor > 0.8) {
      main = 'Thunderstorm';
      temperature = 25 + randomFactor * 5;
      description = "Humid air heavy with the promise of a storm.";
    } else if (randomFactor > 0.5) {
        main = 'Mist';
        temperature = 22 + randomFactor * 5;
        description = "Warm mist rising in the morning.";
    } else {
      main = 'Clear';
      temperature = 28 + randomFactor * 7;
      description = "Bright, warm sunshine fills the air.";
    }
  } else { // Equatorial regions
    main = 'Thunderstorm';
    temperature = 30 + randomFactor * 5;
    description = "Hot and humid with frequent, heavy downpours.";
  }

  return {
    description,
    temperature: Math.round(temperature),
    location,
    main,
  };
};
