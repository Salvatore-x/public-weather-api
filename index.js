require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// Rate limiting (to protect your API)
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
});
app.use(limiter);

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to the Public Weather API 🌤️" });
});

const axios = require("axios");

// Weather route
app.get("/weather/:city", async (req, res) => {
  const city = req.params.city;
  const apiKey = process.env.WEATHER_API_KEY;

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    res.json({
      city: response.data.name,
      temperature: response.data.main.temp,
      description: response.data.weather[0].description,
      country: response.data.sys.country,
    });
  } catch (error) {
    res.status(500).json({ error: "Could not fetch weather data" });
  }
});

// Forecast route (daily summary)
app.get("/forecast/:city", async (req, res) => {
  const city = req.params.city;
  const apiKey = process.env.WEATHER_API_KEY;

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );

    // Group by date and pick only one forecast per day (around 12:00)
    const forecast = [];
    const seenDates = new Set();

    response.data.list.forEach(item => {
      const date = item.dt_txt.split(" ")[0]; // get YYYY-MM-DD
      const hour = item.dt_txt.split(" ")[1].split(":")[0]; // get hour

      // pick only one forecast per day around noon
      if (!seenDates.has(date) && hour === "12") {
        forecast.push({
          date: item.dt_txt,
          temperature: item.main.temp,
          description: item.weather[0].description,
        });
        seenDates.add(date);
      }
    });

    res.json({
      city: response.data.city.name,
      country: response.data.city.country,
      forecast: forecast,
    });
  } catch (error) {
    res.status(500).json({ error: "Could not fetch forecast data" });
  }
});




// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
