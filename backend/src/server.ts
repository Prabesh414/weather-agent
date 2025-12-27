import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { exec } from 'child_process';

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const API_KEY = process.env.WEATHER_API_KEY;

app.get('/weather/:city', async (req, res) => {
  const city = req.params.city;
  try {
    const response = await axios.get('http://api.weatherapi.com/v1/current.json', {
      params: {
        key: API_KEY,
        q: city,
        aqi: 'no',
      },
    });

    // Map WeatherAPI response to our WeatherData type
    const data = response.data;
    const mappedData = {
      name: data.location.name,
      main: { temp: data.current.temp_c, humidity: data.current.humidity },
      weather: [
        { main: data.current.condition.text, description: data.current.condition.text },
      ],
    };

    res.json(mappedData);
  } catch (error: any) {
    res.status(400).json({ error: error.response?.data || error.message });
  }
});
app.listen(3001, () => {
  console.log('Backend running at http://localhost:3001');
});

