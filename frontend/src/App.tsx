import React, { useState } from 'react';
import axios from 'axios';

type WeatherData = {
  name: string;
  main: { temp: number; humidity: number };
  weather: { main: string; description: string }[];
  summary?: string;
};

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState('');

  const fetchWeather = async () => {
    if (!city) return;

    try {
      setError('');
const res = await axios.get<WeatherData>(
  `http://localhost:3001/weather/${city}`
);

      setWeather(res.data);
    } catch (err: unknown) {
      // Manual type casting for Axios error
      const error = err as { response?: { data?: { error?: { message: string } } } };
      setError(error.response?.data?.error?.message || 'Network or server error');
      setWeather(null);
    }
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h1>Weather Agent 🌦️</h1>
      <input
        type="text"
        placeholder="Enter city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        style={{ padding: '0.5rem', marginRight: '0.5rem' }}
      />
      <button onClick={fetchWeather} style={{ padding: '0.5rem 1rem' }}>
        Get Weather
      </button>

      {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}

      {weather && (
        <div
          style={{
            marginTop: '1rem',
            border: '1px solid gray',
            padding: '1rem',
            display: 'inline-block',
            textAlign: 'left',
          }}
        >
          <h2>{weather.name}</h2>
          <p>Temperature: {weather.main.temp}°C</p>
          <p>Condition: {weather.weather[0].description}</p>
          <p>Humidity: {weather.main.humidity}%</p>
          {weather.summary && (
            <div style={{ marginTop: '1rem', fontStyle: 'italic', color: '#555' }}>
              <strong>AI Summary:</strong> {weather.summary}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
