import { FORECAST_DAYS, SUGGESTION_LIMIT } from "../constants/appConstants";
import { getDayLabel } from "../utils/timeUtils";

const GEOCODING_BASE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE_URL = "https://api.open-meteo.com/v1/forecast";

export async function fetchCitySuggestions(cityName) {
  const trimmedCity = cityName.trim();

  if (trimmedCity.length < 2) {
    return [];
  }

  const geoUrl = new URL(GEOCODING_BASE_URL);
  geoUrl.search = new URLSearchParams({
    name: trimmedCity,
    count: String(SUGGESTION_LIMIT),
    language: "en",
    format: "json",
  }).toString();

  const response = await fetch(geoUrl.toString());

  if (!response.ok) {
    throw new Error("Could not load city suggestions.");
  }

  const data = await response.json();
  return data.results || [];
}

export async function searchCity(cityName) {
  const geoUrl = new URL(GEOCODING_BASE_URL);
  geoUrl.search = new URLSearchParams({
    name: cityName,
    count: "1",
    language: "en",
    format: "json",
  }).toString();

  const response = await fetch(geoUrl.toString());

  if (!response.ok) {
    throw new Error("Could not search for that city.");
  }

  const data = await response.json();
  const location = data.results && data.results.length > 0 ? data.results[0] : null;

  if (!location) {
    throw new Error("City not found. Pick one of the suggestions or try a nearby major city.");
  }

  return location;
}

export async function fetchWeatherByLocation(location) {
  if (!location || location.latitude === undefined || location.longitude === undefined) {
    throw new Error("Please select a valid city from the suggestions.");
  }

  const weatherUrl = new URL(FORECAST_BASE_URL);
  weatherUrl.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: String(FORECAST_DAYS),
  }).toString();

  const response = await fetch(weatherUrl.toString());

  if (!response.ok) {
    throw new Error("Could not load the forecast.");
  }

  const data = await response.json();
  const current = data.current;
  const daily = data.daily;

  if (!current || !daily || !Array.isArray(daily.time)) {
    throw new Error("The weather API returned an unexpected response.");
  }

  return {
    city: location.name,
    country: location.country,
    adminArea: location.admin1,
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    weatherCode: current.weather_code,
    timezone: data.timezone,
    forecast: daily.time.map((date, index) => ({
      day: getDayLabel(date),
      maxTemp: daily.temperature_2m_max[index],
      minTemp: daily.temperature_2m_min[index],
      rainChance: daily.precipitation_probability_max[index],
      weatherCode: daily.weather_code[index],
    })),
  };
}
