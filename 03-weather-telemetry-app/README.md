# SkyPulse — Live Weather Telemetry App

A real-time global weather telemetry dashboard built with **HTML5**, **CSS Flexbox**, and **ES6+ Async/Await Fetch API**.

## Features

- **Global City Search & Geolocation**: Search any city worldwide or detect your current coordinates.
- **Real-Time Telemetry Metrics**: Current temperature, feels-like temperature, weather condition with dynamic SVG icons, humidity (`%`), wind speed (`km/h` or `mph`), atmospheric pressure (`hPa`), and daily min/max range.
- **5-Day Temperature Forecast**: Daily forecast cards generated via `Array.map()` inside a responsive CSS Flexbox layout.
- **Dynamic Atmospheric Gradients**: Background transitions automatically based on whether the searched city is sunny, cloudy/overcast, rainy, snowy, or nighttime.
- **Graceful Loading & Error Handling**: Displays an animated loading spinner during API requests and helpful error messages for invalid cities, invalid API keys, or network failures.
- **OpenWeatherMap API + Keyless Live Fallback**:
  - Works out of the box using the free keyless Open-Meteo API.
  - Click **API Key** in the top bar (or set `DEFAULT_OPENWEATHER_KEY` in `js/app.js`) to query **OpenWeatherMap** directly using your free API key.

## Run Locally

Open [index.html](index.html) in your browser or run:

```powershell
cd C:\Users\HomePC\.gemini\antigravity\scratch\weather-telemetry-app
python -m http.server 8082
```
Then open `http://localhost:8082`.
