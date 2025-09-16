export type Coordinates = [number, number];

export interface WeatherData {
  description: string;
  temperature: number;
  location: string;
  main: 'Clear' | 'Clouds' | 'Rain' | 'Thunderstorm' | 'Snow' | 'Mist';
}

export interface MoodData {
  graphicUrl: string;
  text: string;
  audioDescription: string;
  audioSrc: string;
}