/**
 * SkyPulse — Live Weather Telemetry Application (ES6+)
 * - Async / Await Fetch API with try-catch error handling
 * - OpenWeatherMap API support (when API key is provided) + Keyless Live Open-Meteo fallback
 * - Dynamic background gradients (sunny, cloudy, rainy, snowy, night)
 * - 5-day temperature forecast cards generated via Array.map()
 */

const OWM_KEY_STORAGE = 'skypulse_owm_api_key';
const LAST_CITY_STORAGE = 'skypulse_last_city';

// Optional: paste your OpenWeatherMap API key here, or save it in the UI "API Key" panel.
const DEFAULT_OPENWEATHER_KEY = '';

/* ==================== STATE ==================== */
let currentUnit = 'metric'; // 'metric' (°C, km/h) | 'imperial' (°F, mph)
let lastTelemetry = null;

/* ==================== DOM ELEMENTS ==================== */
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const geoBtn = document.getElementById('geo-btn');
const quickCityBtns = document.querySelectorAll('.city-chip');

const unitCBtn = document.getElementById('unit-c');
const unitFBtn = document.getElementById('unit-f');

const apiSettingsBtn = document.getElementById('api-settings-btn');
const apiPanel = document.getElementById('api-panel');
const apiKeyForm = document.getElementById('api-key-form');
const owmKeyInput = document.getElementById('owm-key-input');
const clearKeyBtn = document.getElementById('clear-key-btn');

const loadingStateEl = document.getElementById('loading-state');
const loadingTextEl = document.getElementById('loading-text');
const errorStateEl = document.getElementById('error-state');
const errorTitleEl = document.getElementById('error-title');
const errorMessageEl = document.getElementById('error-message');
const retryBtn = document.getElementById('retry-btn');
const weatherMainEl = document.getElementById('weather-main');

const cityNameEl = document.getElementById('city-name');
const dataSourcePillEl = document.getElementById('data-source-pill');
const weatherMetaEl = document.getElementById('weather-meta');
const dayNightPillEl = document.getElementById('day-night-pill');
const currentIconEl = document.getElementById('current-icon');
const currentTempEl = document.getElementById('current-temp');
const conditionDescEl = document.getElementById('condition-desc');
const feelsLikeEl = document.getElementById('feels-like');

const metricHumidityEl = document.getElementById('metric-humidity');
const metricWindEl = document.getElementById('metric-wind');
const metricPressureEl = document.getElementById('metric-pressure');
const metricRangeEl = document.getElementById('metric-range');
const forecastGridEl = document.getElementById('forecast-grid');

/* ==================== HELPERS ==================== */
function getApiKey() {
  try {
    return (localStorage.getItem(OWM_KEY_STORAGE) || DEFAULT_OPENWEATHER_KEY).trim();
  } catch (_) {
    return DEFAULT_OPENWEATHER_KEY;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function convertTemp(tempC) {
  if (currentUnit === 'imperial') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

function convertWind(kmh) {
  if (currentUnit === 'imperial') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

function unitSymbol() {
  return currentUnit === 'imperial' ? '°F' : '°C';
}

function setLoading(isLoading, message = 'Fetching live atmospheric telemetry...') {
  loadingTextEl.textContent = message;
  loadingStateEl.hidden = !isLoading;
  if (isLoading) {
    errorStateEl.hidden = true;
    weatherMainEl.hidden = true;
  }
}

function showError(title, message) {
  loadingStateEl.hidden = true;
  weatherMainEl.hidden = true;
  errorTitleEl.textContent = title;
  errorMessageEl.textContent = message;
  errorStateEl.hidden = false;
}

/* ==================== WEATHER CONDITION & ICON MAPPING ==================== */
function classifyOwmCondition(weatherId, mainText = '') {
  const lower = mainText.toLowerCase();
  if (weatherId >= 200 && weatherId < 600) return 'rainy';
  if (weatherId >= 600 && weatherId < 700) return 'snowy';
  if (weatherId >= 700 && weatherId < 800) return 'cloudy';
  if (weatherId === 800) return 'sunny';
  if (weatherId > 800) return 'cloudy';
  if (lower.includes('rain') || lower.includes('drizzle') || lower.includes('storm')) return 'rainy';
  if (lower.includes('snow')) return 'snowy';
  return 'cloudy';
}

function decodeWmoCode(code) {
  if (code === 0) return { label: 'Clear Sky', type: 'sunny' };
  if (code === 1 || code === 2) return { label: 'Partly Cloudy', type: 'cloudy' };
  if (code === 3) return { label: 'Overcast', type: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Foggy', type: 'cloudy' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Rainy', type: 'rainy' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Snowy', type: 'snowy' };
  }
  if (code >= 95) return { label: 'Thunderstorm', type: 'rainy' };
  return { label: 'Cloudy', type: 'cloudy' };
}

function getWeatherSvg(type, isNight = false) {
  if (type === 'sunny' && isNight) {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <path d="M40 12a20 20 0 1 0 14 34A17 17 0 0 1 40 12Z" fill="#FDE68A" stroke="#FEF3C7" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="48" cy="18" r="2.2" fill="#FEF3C7"/>
        <circle cx="53" cy="28" r="1.5" fill="#FEF3C7"/>
      </svg>`;
  }
  if (type === 'sunny') {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="13" fill="#FACC15" stroke="#FEF08A" stroke-width="2.5"/>
        <path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M50.4 13.6l-5 5M18.6 45.4l-5 5" stroke="#FEF08A" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
  }
  if (type === 'rainy') {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <path d="M20 40h26a10 10 0 0 0 1-20 14 14 0 0 0-27-3A11 11 0 0 0 20 40Z" fill="#CBD5E1"/>
        <path d="M22 46l-3 8M33 46l-3 8M44 46l-3 8" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
  }
  if (type === 'snowy') {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <path d="M20 39h26a10 10 0 0 0 1-20 14 14 0 0 0-27-3A11 11 0 0 0 20 39Z" fill="#E2E8F0"/>
        <circle cx="22" cy="48" r="2.5" fill="#FFFFFF"/>
        <circle cx="33" cy="51" r="2.5" fill="#FFFFFF"/>
        <circle cx="44" cy="48" r="2.5" fill="#FFFFFF"/>
      </svg>`;
  }
  // Default cloudy / overcast
  return `
    <svg viewBox="0 0 64 64" fill="none">
      <circle cx="23" cy="24" r="9" fill="#FDE047" opacity="0.85"/>
      <path d="M20 44h26a10 10 0 0 0 1-20 14 14 0 0 0-27-3A11 11 0 0 0 20 44Z" fill="#E2E8F0"/>
    </svg>`;
}

function applyBackgroundTheme(conditionType, isNight) {
  if (isNight && conditionType !== 'rainy' && conditionType !== 'snowy') {
    document.body.dataset.weather = 'night';
    return;
  }
  document.body.dataset.weather = conditionType || 'sunny';
}

/* ==================== API FETCHERS (ASYNC / AWAIT) ==================== */
async function fetchWeatherFromOpenWeather(city, apiKey) {
  const encodedCity = encodeURIComponent(city);
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&units=metric&appid=${encodeURIComponent(apiKey)}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedCity}&units=metric&appid=${encodeURIComponent(apiKey)}`;

  const [currentRes, forecastRes] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);

  if (currentRes.status === 401) {
    throw new Error('INVALID_API_KEY');
  }
  if (currentRes.status === 404) {
    throw new Error('CITY_NOT_FOUND');
  }
  if (!currentRes.ok || !forecastRes.ok) {
    throw new Error(`HTTP_${currentRes.status}`);
  }

  const [currentData, forecastData] = await Promise.all([
    currentRes.json(),
    forecastRes.json()
  ]);

  const weatherInfo = currentData.weather?.[0] || { id: 800, description: 'Clear sky', icon: '01d', main: 'Clear' };
  const isNight = String(weatherInfo.icon || '').endsWith('n');
  const conditionType = classifyOwmCondition(weatherInfo.id, weatherInfo.main);

  // Aggregate 3-hour OpenWeatherMap intervals into 5 daily summaries
  const dailyMap = new Map();
  (forecastData.list || []).forEach((entry) => {
    const dateKey = entry.dt_txt.slice(0, 10);
    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, {
        date: dateKey,
        minC: entry.main.temp_min,
        maxC: entry.main.temp_max,
        samples: [entry]
      });
    } else {
      const bucket = dailyMap.get(dateKey);
      bucket.minC = Math.min(bucket.minC, entry.main.temp_min);
      bucket.maxC = Math.max(bucket.maxC, entry.main.temp_max);
      bucket.samples.push(entry);
    }
  });

  const forecast = Array.from(dailyMap.values())
    .slice(0, 5)
    .map((day) => {
      const midday = day.samples[Math.floor(day.samples.length / 2)];
      const w = midday.weather?.[0] || { id: 800, description: 'Clear' };
      return {
        date: day.date,
        minC: day.minC,
        maxC: day.maxC,
        conditionLabel: w.description,
        conditionType: classifyOwmCondition(w.id, w.main)
      };
    });

  return {
    source: 'OpenWeatherMap API',
    city: currentData.name,
    country: currentData.sys?.country || '',
    tempC: currentData.main.temp,
    feelsLikeC: currentData.main.feels_like,
    minC: currentData.main.temp_min,
    maxC: currentData.main.temp_max,
    humidity: currentData.main.humidity,
    windKmh: (currentData.wind?.speed || 0) * 3.6,
    pressure: currentData.main.pressure,
    conditionLabel: weatherInfo.description,
    conditionType,
    isNight,
    forecast
  };
}

async function fetchOpenMeteoByCoords(lat, lon, cityLabel, countryLabel = '') {
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

  const response = await fetch(weatherUrl);
  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = await response.json();
  const current = data.current;
  const daily = data.daily;
  const decoded = decodeWmoCode(current.weather_code);

  const forecast = (daily.time || []).slice(0, 5).map((dateStr, idx) => {
    const dayDecoded = decodeWmoCode(daily.weather_code[idx]);
    return {
      date: dateStr,
      minC: daily.temperature_2m_min[idx],
      maxC: daily.temperature_2m_max[idx],
      conditionLabel: dayDecoded.label,
      conditionType: dayDecoded.type
    };
  });

  return {
    source: 'Live Open-Meteo',
    city: cityLabel,
    country: countryLabel,
    tempC: current.temperature_2m,
    feelsLikeC: current.apparent_temperature,
    minC: daily.temperature_2m_min?.[0] ?? current.temperature_2m,
    maxC: daily.temperature_2m_max?.[0] ?? current.temperature_2m,
    humidity: current.relative_humidity_2m,
    windKmh: current.wind_speed_10m,
    pressure: Math.round(current.surface_pressure),
    conditionLabel: decoded.label,
    conditionType: decoded.type,
    isNight: current.is_day === 0,
    forecast
  };
}

async function fetchWeatherFromOpenMeteo(city) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) {
    throw new Error(`HTTP_${geoRes.status}`);
  }

  const geoData = await geoRes.json();
  const place = geoData.results?.[0];
  if (!place) {
    throw new Error('CITY_NOT_FOUND');
  }

  return fetchOpenMeteoByCoords(place.latitude, place.longitude, place.name, place.country_code || place.country || '');
}

/* ==================== RENDERING ==================== */
function renderForecastCards(forecastDays) {
  // Generate 5-day forecast cards using Array.map()
  const forecastHtml = forecastDays
    .map((day) => {
      const [y, m, d] = day.date.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const dayName = dateObj.toLocaleDateString(undefined, { weekday: 'short' });
      const dateLabel = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const iconSvg = getWeatherSvg(day.conditionType, false);

      return `
        <article class="forecast-card">
          <div class="forecast-day">${escapeHtml(dayName)}</div>
          <div class="forecast-date">${escapeHtml(dateLabel)}</div>
          <div class="forecast-icon" aria-hidden="true">${iconSvg}</div>
          <div class="forecast-cond">${escapeHtml(day.conditionLabel)}</div>
          <div class="forecast-temps">
            <span class="temp-high">${convertTemp(day.maxC)}°</span>
            <span class="temp-low">${convertTemp(day.minC)}°</span>
          </div>
        </article>
      `;
    })
    .join('');

  forecastGridEl.innerHTML = forecastHtml;
}

function renderTelemetry(telemetry) {
  lastTelemetry = telemetry;

  applyBackgroundTheme(telemetry.conditionType, telemetry.isNight);

  const locationTitle = telemetry.country
    ? `${telemetry.city}, ${telemetry.country}`
    : telemetry.city;

  cityNameEl.textContent = locationTitle;
  dataSourcePillEl.textContent = telemetry.source;
  weatherMetaEl.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  dayNightPillEl.textContent = telemetry.isNight ? '🌙 Nighttime' : '☀ Daytime';

  currentIconEl.innerHTML = getWeatherSvg(telemetry.conditionType, telemetry.isNight);
  currentTempEl.textContent = `${convertTemp(telemetry.tempC)}${unitSymbol()}`;
  conditionDescEl.textContent = telemetry.conditionLabel;
  feelsLikeEl.textContent = `Feels like ${convertTemp(telemetry.feelsLikeC)}${unitSymbol()}`;

  metricHumidityEl.textContent = `${Math.round(telemetry.humidity)}%`;
  metricWindEl.textContent = convertWind(telemetry.windKmh);
  metricPressureEl.textContent = `${Math.round(telemetry.pressure)} hPa`;
  metricRangeEl.textContent = `${convertTemp(telemetry.minC)}° / ${convertTemp(telemetry.maxC)}°`;

  renderForecastCards(telemetry.forecast);

  loadingStateEl.hidden = true;
  errorStateEl.hidden = true;
  weatherMainEl.hidden = false;
}

/* ==================== SEARCH CONTROLLER ==================== */
async function searchCityWeather(city) {
  const trimmed = city.trim();
  if (!trimmed) {
    showError('City name required', 'Please enter a city name such as London, Tokyo, or New York.');
    return;
  }

  setLoading(true, `Fetching live weather for "${trimmed}"...`);

  try {
    const apiKey = getApiKey();
    const telemetry = apiKey
      ? await fetchWeatherFromOpenWeather(trimmed, apiKey)
      : await fetchWeatherFromOpenMeteo(trimmed);

    renderTelemetry(telemetry);
    try {
      localStorage.setItem(LAST_CITY_STORAGE, telemetry.city);
    } catch (_) {}
  } catch (error) {
    console.error('Weather lookup error:', error);

    if (error.message === 'CITY_NOT_FOUND') {
      showError(
        `Could not find "${trimmed}"`,
        'No matching city was found. Check your spelling or try including a country name.'
      );
    } else if (error.message === 'INVALID_API_KEY') {
      showError(
        'Invalid OpenWeatherMap API Key',
        'OpenWeatherMap rejected the saved API key (401). Open "API Key" above to update it or switch to Keyless mode.'
      );
    } else {
      showError(
        'Network or API Error',
        'Unable to reach the weather service right now. Check your internet connection and try again.'
      );
    }
  }
}

async function searchByCurrentLocation() {
  if (!('geolocation' in navigator)) {
    showError('Location unavailable', 'Your browser does not support Geolocation.');
    return;
  }

  setLoading(true, 'Detecting your coordinates...');
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const telemetry = await fetchOpenMeteoByCoords(latitude, longitude, 'Current Location');
        renderTelemetry(telemetry);
      } catch (error) {
        console.error(error);
        showError('Location lookup failed', 'Could not retrieve weather for your coordinates.');
      }
    },
    () => {
      showError('Location permission denied', 'Allow location access or search any city manually.');
    }
  );
}

/* ==================== EVENT LISTENERS ==================== */
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  searchCityWeather(cityInput.value);
});

quickCityBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const city = btn.dataset.city || '';
    cityInput.value = city;
    searchCityWeather(city);
  });
});

geoBtn.addEventListener('click', searchByCurrentLocation);

retryBtn.addEventListener('click', () => {
  errorStateEl.hidden = true;
  if (lastTelemetry) {
    weatherMainEl.hidden = false;
  }
  cityInput.focus();
});

[unitCBtn, unitFBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextUnit = btn.dataset.unit;
    if (!nextUnit || nextUnit === currentUnit) return;
    currentUnit = nextUnit;
    unitCBtn.classList.toggle('is-active', currentUnit === 'metric');
    unitFBtn.classList.toggle('is-active', currentUnit === 'imperial');
    if (lastTelemetry) {
      renderTelemetry(lastTelemetry);
    }
  });
});

apiSettingsBtn.addEventListener('click', () => {
  const isHidden = apiPanel.hidden;
  apiPanel.hidden = !isHidden;
  apiSettingsBtn.setAttribute('aria-expanded', String(isHidden));
  if (isHidden) {
    owmKeyInput.value = getApiKey();
    owmKeyInput.focus();
  }
});

apiKeyForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const key = owmKeyInput.value.trim();
  try {
    if (key) {
      localStorage.setItem(OWM_KEY_STORAGE, key);
    } else {
      localStorage.removeItem(OWM_KEY_STORAGE);
    }
  } catch (_) {}
  apiPanel.hidden = true;
  apiSettingsBtn.setAttribute('aria-expanded', 'false');
  searchCityWeather(cityInput.value || lastTelemetry?.city || 'London');
});

clearKeyBtn.addEventListener('click', () => {
  owmKeyInput.value = '';
  try {
    localStorage.removeItem(OWM_KEY_STORAGE);
  } catch (_) {}
  apiPanel.hidden = true;
  apiSettingsBtn.setAttribute('aria-expanded', 'false');
  searchCityWeather(cityInput.value || lastTelemetry?.city || 'London');
});

/* ==================== INITIAL LOAD ==================== */
(() => {
  let initialCity = 'London';
  try {
    initialCity = localStorage.getItem(LAST_CITY_STORAGE) || 'London';
  } catch (_) {}
  cityInput.value = initialCity;
  searchCityWeather(initialCity);
})();
