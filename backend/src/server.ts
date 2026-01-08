//npx ts-node src/server.ts

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const API_KEY = process.env.WEATHER_API_KEY;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

app.get('/weather/:city', async (req, res) => {
  const city = req.params.city;

  try {
    // 1️⃣ Fetch weather from WeatherAPI
    const response = await axios.get('http://api.weatherapi.com/v1/current.json', {
      params: {
        key: API_KEY,
        q: city,
        aqi: 'no',
      },
    });

    const data = response.data;

    // 2️⃣ Map WeatherAPI response to consistent structure
    const mappedData = {
      name: data.location.name,
      main: { temp: data.current.temp_c, humidity: data.current.humidity },
      weather: [
        { main: data.current.condition.text, description: data.current.condition.text },
      ],
      wind: { speed: data.current.wind_kph / 3.6 }, // convert kph to m/s
    };

    // 3️⃣ Build AI prompt for Ollama
    const prompt = `
City: ${mappedData.name}
Temperature: ${mappedData.main.temp}°C
Condition: ${mappedData.weather[0].main}
Humidity: ${mappedData.main.humidity}%
Wind: ${mappedData.wind.speed.toFixed(2)} m/s

Explain the weather in a friendly, natural way.
`;

    // 4️⃣ Call Ollama API (local AI)
    const aiRes = await axios.post('http://localhost:11434/api/generate', {
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
    });

    // 5️⃣ Send combined response
    res.json({
      ...mappedData,
      aiSummary: aiRes.data.response,
    });
  } catch (error: any) {
    console.error('Weather/Ollama error full:', error);
    res.status(500).json({ error: 'Failed to fetch weather or generate AI summary.' });
  }
});

app.listen(3001, () => {
  console.log('Backend running at http://localhost:3001');
});
