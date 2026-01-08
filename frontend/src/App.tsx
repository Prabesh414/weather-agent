import { useState } from "react";
import axios from "axios";
import "./index.css";
interface WeatherData {
  name: string;
  main: { temp: number; humidity: number };
  weather: { main: string; description: string }[];
  wind: { speed: number };
  aiSummary: string;
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`http://localhost:3001/weather/${city}`);
      setWeather(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Something went wrong!");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="card">
        <h1>🌦️ Weather Postcard</h1>

        <div className="input-group">
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button onClick={fetchWeather}>Search</button>
        </div>

        {loading && <p style={{ color: "#7b2ff7", fontWeight: "bold" }}>Fetching weather...</p>}
        {error && <p style={{ color: "red", fontWeight: "bold" }}>{error}</p>}

        {weather && (
          <div className="weather-info">
            <h2>{weather.name}</h2>
            <p>{weather.main.temp}°C • {weather.weather[0].description}</p>
            <p>💧 Humidity: {weather.main.humidity}%</p>
            <p>💨 Wind: {weather.wind.speed.toFixed(1)} m/s</p>

            <div className="ai-summary">
              <h3>AI Weather Summary</h3>
              <p>{weather.aiSummary}</p>
            </div>
          </div>
        )}

        <footer>Made by Prabesh</footer>
      </div>
    </div>
  );
}
