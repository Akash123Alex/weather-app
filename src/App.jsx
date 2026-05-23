import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Clock,
  Moon,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Loader2,
  MapPin,
  Search,
  Snowflake,
  Sun,
  ThermometerSun,
  Wind,
  X,
} from "lucide-react";

function Card({ className = "", children }) {
  return <div className={className}>{children}</div>;
}

function CardContent({ className = "", children }) {
  return <div className={className}>{children}</div>;
}

function Button({ className = "", disabled = false, type = "button", children, ...props }) {
  return (
    <button
      className={`${className} inline-flex items-center justify-center bg-white px-4 font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70`}
      disabled={disabled}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

const WEATHER_CODE_MAP = {
  0: { label: "Clear sky", icon: Sun, rainy: false },
  1: { label: "Mainly clear", icon: CloudSun, rainy: false },
  2: { label: "Partly cloudy", icon: CloudSun, rainy: false },
  3: { label: "Overcast", icon: Cloud, rainy: false },
  45: { label: "Fog", icon: CloudFog, rainy: false },
  48: { label: "Depositing rime fog", icon: CloudFog, rainy: false },
  51: { label: "Light drizzle", icon: CloudDrizzle, rainy: true },
  53: { label: "Moderate drizzle", icon: CloudDrizzle, rainy: true },
  55: { label: "Dense drizzle", icon: CloudDrizzle, rainy: true },
  56: { label: "Freezing drizzle", icon: CloudDrizzle, rainy: true },
  57: { label: "Dense freezing drizzle", icon: CloudDrizzle, rainy: true },
  61: { label: "Slight rain", icon: CloudRain, rainy: true },
  63: { label: "Moderate rain", icon: CloudRain, rainy: true },
  65: { label: "Heavy rain", icon: CloudRain, rainy: true },
  66: { label: "Freezing rain", icon: CloudRain, rainy: true },
  67: { label: "Heavy freezing rain", icon: CloudRain, rainy: true },
  71: { label: "Slight snow", icon: Snowflake, rainy: false },
  73: { label: "Moderate snow", icon: Snowflake, rainy: false },
  75: { label: "Heavy snow", icon: Snowflake, rainy: false },
  77: { label: "Snow grains", icon: Snowflake, rainy: false },
  80: { label: "Slight rain showers", icon: CloudRain, rainy: true },
  81: { label: "Moderate rain showers", icon: CloudRain, rainy: true },
  82: { label: "Violent rain showers", icon: CloudRain, rainy: true },
  85: { label: "Slight snow showers", icon: Snowflake, rainy: false },
  86: { label: "Heavy snow showers", icon: Snowflake, rainy: false },
  95: { label: "Thunderstorm", icon: CloudLightning, rainy: true },
  96: { label: "Thunderstorm with hail", icon: CloudLightning, rainy: true },
  99: { label: "Heavy thunderstorm with hail", icon: CloudLightning, rainy: true },
};

const DEFAULT_CITY = "Thiruvananthapuram";

function getWeatherMeta(code) {
  return WEATHER_CODE_MAP[code] || { label: "Unknown conditions", icon: Cloud, rainy: false };
}

function getDayLabel(dateString) {
  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(dateString));
}

function roundValue(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "--";
  return Math.round(value);
}

function buildLocationLabel(location) {
  return [location.name, location.admin1, location.country].filter(Boolean).join(", ");
}

function formatCityTime(date, timezone) {
  if (!timezone) return "--";

  try {
    return new Intl.DateTimeFormat("en", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: timezone,
    }).format(date);
  } catch {
    return "--";
  }
}

function formatCityDate(date, timezone) {
  if (!timezone) return "";

  try {
    return new Intl.DateTimeFormat("en", {
      weekday: "long",
      month: "short",
      day: "numeric",
      timeZone: timezone,
    }).format(date);
  } catch {
    return "";
  }
}

function getHourInTimezone(date, timezone) {
  if (!timezone) return date.getHours();

  try {
    const parts = new Intl.DateTimeFormat("en", {
      hour: "2-digit",
      hour12: false,
      timeZone: timezone,
    }).formatToParts(date);

    const hourPart = parts.find((part) => part.type === "hour");
    if (!hourPart) return date.getHours();

    const parsedHour = Number(hourPart.value);
    return parsedHour === 24 ? 0 : parsedHour;
  } catch {
    return date.getHours();
  }
}

function getTimeTheme(date, timezone) {
  const hour = getHourInTimezone(date, timezone);

  if (hour >= 5 && hour < 11) {
    return {
      name: "morning",
      isNight: false,
      backgroundClass: "bg-gradient-to-br from-sky-300 via-blue-400 to-cyan-500",
      orbClass: "from-yellow-200/90 to-orange-300/90",
    };
  }

  if (hour >= 11 && hour < 17) {
    return {
      name: "day",
      isNight: false,
      backgroundClass: "bg-gradient-to-br from-sky-500 via-blue-500 to-indigo-600",
      orbClass: "from-yellow-200/90 to-orange-300/90",
    };
  }

  if (hour >= 17 && hour < 19) {
    return {
      name: "evening",
      isNight: false,
      backgroundClass: "bg-gradient-to-br from-orange-500 via-purple-600 to-slate-900",
      orbClass: "from-orange-200/90 to-pink-300/90",
    };
  }

  return {
    name: "night",
    isNight: true,
    backgroundClass: "bg-gradient-to-br from-slate-950 via-indigo-950 to-black",
    orbClass: "from-slate-100/90 to-blue-200/80",
  };
}

function getDisplayWeatherMeta(code, isNight) {
  const meta = getWeatherMeta(code);

  if (!isNight || meta.rainy) return meta;

  if (code === 0 || code === 1) {
    return { ...meta, label: code === 0 ? "Clear night" : "Mainly clear night", icon: Moon };
  }

  if (code === 2) {
    return { ...meta, label: "Partly cloudy night", icon: Cloud };
  }

  return meta;
}

function runUtilityTests() {
  console.assert(getWeatherMeta(61).rainy === true, "Rain weather codes should enable rain mode.");
  console.assert(getWeatherMeta(0).rainy === false, "Clear sky should not enable rain mode.");
  console.assert(getWeatherMeta(999).label === "Unknown conditions", "Unknown codes should have fallback metadata.");
  console.assert(roundValue(31.6) === 32, "roundValue should round numeric weather values.");
  console.assert(roundValue(null) === "--", "roundValue should return placeholder for null values.");
  console.assert(
    buildLocationLabel({ name: "Kochi", admin1: "Kerala", country: "India" }) === "Kochi, Kerala, India",
    "buildLocationLabel should combine city, region, and country."
  );
  console.assert(getTimeTheme(new Date("2026-05-21T19:30:00Z"), "Asia/Dubai").isNight === true, "Dubai at 11:30 PM should use night theme.");
  console.assert(getTimeTheme(new Date("2026-05-21T08:00:00Z"), "Asia/Dubai").isNight === false, "Dubai at noon should not use night theme.");
  console.assert(getDisplayWeatherMeta(0, true).label === "Clear night", "Clear sky should become clear night after sunset.");
}

if (typeof window !== "undefined" && !window.__WEATHER_APP_TESTS_RAN__) {
  window.__WEATHER_APP_TESTS_RAN__ = true;
  runUtilityTests();
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <Card className="rounded-2xl border border-white/20 bg-white/15 shadow-sm backdrop-blur-xl">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="rounded-2xl bg-white/20 p-2 text-white">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-slate-300">{label}</p>
          <p className="text-lg font-semibold text-white">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function WeatherApp() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const raindrops = useMemo(() => {
    return Array.from({ length: 85 }, (_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      duration: 0.7 + Math.random() * 0.9,
      delay: Math.random() * 1.8,
      opacity: 0.25 + Math.random() * 0.55,
      length: 14 + Math.random() * 24,
    }));
  }, []);

  const baseWeatherMeta = weather ? getWeatherMeta(weather.weatherCode) : getWeatherMeta(61);
  const isRainy = baseWeatherMeta.rainy;
  const timeTheme = weather ? getTimeTheme(now, weather.timezone) : getTimeTheme(now);
  const weatherMeta = weather ? getDisplayWeatherMeta(weather.weatherCode, timeTheme.isNight) : baseWeatherMeta;
  const WeatherIcon = weatherMeta.icon;

  async function fetchCitySuggestions(cityName) {
    const trimmedCity = cityName.trim();

    if (trimmedCity.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      setSuggestionsLoading(true);

      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        trimmedCity
      )}&count=6&language=en&format=json`;

      const geoResponse = await fetch(geoUrl);
      if (!geoResponse.ok) throw new Error("Could not load city suggestions.");

      const geoData = await geoResponse.json();
      setSuggestions(geoData.results || []);
    } catch {
      setSuggestions([]);
    } finally {
      setSuggestionsLoading(false);
    }
  }

  async function fetchWeatherByLocation(location) {
    if (!location || location.latitude === undefined || location.longitude === undefined) {
      setError("Please select a valid city from the suggestions.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setShowSuggestions(false);

      const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
      const weatherParams = new URLSearchParams({
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: "auto",
        forecast_days: "4",
      });

      weatherUrl.search = weatherParams.toString();

      const weatherResponse = await fetch(weatherUrl.toString());
      if (!weatherResponse.ok) throw new Error("Could not load the forecast.");

      const weatherData = await weatherResponse.json();
      const current = weatherData.current;
      const daily = weatherData.daily;

      if (!current || !daily || !Array.isArray(daily.time)) {
        throw new Error("The weather API returned an unexpected response.");
      }

      setWeather({
        city: location.name,
        country: location.country,
        adminArea: location.admin1,
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        weatherCode: current.weather_code,
        timezone: weatherData.timezone,
        forecast: daily.time.map((date, index) => ({
          day: getDayLabel(date),
          maxTemp: daily.temperature_2m_max[index],
          minTemp: daily.temperature_2m_min[index],
          rainChance: daily.precipitation_probability_max[index],
          weatherCode: daily.weather_code[index],
        })),
      });
    } catch (err) {
      setError(err.message || "Something went wrong while loading the weather.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchWeatherByCity(cityName) {
    const trimmedCity = cityName.trim();

    if (!trimmedCity) {
      setError("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        trimmedCity
      )}&count=1&language=en&format=json`;

      const geoResponse = await fetch(geoUrl);
      if (!geoResponse.ok) throw new Error("Could not search for that city.");

      const geoData = await geoResponse.json();
      const location = geoData.results && geoData.results.length > 0 ? geoData.results[0] : null;

      if (!location) {
        setError("City not found. Pick one of the suggestions or try a nearby major city.");
        return;
      }

      setSelectedLocation(location);
      setQuery(buildLocationLabel(location));
      await fetchWeatherByLocation(location);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the weather.");
    } finally {
      setLoading(false);
    }
  }

  function handleSuggestionSelect(location) {
    setSelectedLocation(location);
    setQuery(buildLocationLabel(location));
    setSuggestions([]);
    setShowSuggestions(false);
    fetchWeatherByLocation(location);
  }

  function handleInputChange(event) {
    const value = event.target.value;
    setQuery(value);
    setSelectedLocation(null);
    setShowSuggestions(true);
    fetchCitySuggestions(value);
  }

  function handleClearSearch() {
    setQuery("");
    setSelectedLocation(null);
    setSuggestions([]);
    setShowSuggestions(false);
    setError("");
  }

  function handleSearch(event) {
    event.preventDefault();

    if (selectedLocation) {
      fetchWeatherByLocation(selectedLocation);
      return;
    }

    if (suggestions.length > 0) {
      handleSuggestionSelect(suggestions[0]);
      return;
    }

    fetchWeatherByCity(query);
  }

  useEffect(() => {
    fetchWeatherByCity(DEFAULT_CITY);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const pageBackgroundClass = isRainy
    ? timeTheme.isNight
      ? "bg-gradient-to-br from-slate-950 via-slate-900 to-black"
      : "bg-gradient-to-br from-slate-950 via-slate-800 to-sky-950"
    : timeTheme.backgroundClass;

  return (
    <main className={`relative min-h-screen overflow-hidden p-4 text-white transition-colors duration-700 md:p-8 ${pageBackgroundClass}`}>
      <style>{`
        @keyframes rainFall {
          0% { transform: translateY(-120px) translateX(0); }
          100% { transform: translateY(calc(100vh + 120px)) translateX(-60px); }
        }

        @keyframes cloudFloat {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(18px); }
        }
      `}</style>

      {isRainy ? (
        <div className="pointer-events-none absolute inset-0 opacity-80">
          {raindrops.map((drop) => (
            <span
              key={drop.id}
              className="absolute top-0 block rounded-full bg-sky-200"
              style={{
                left: drop.left,
                width: "2px",
                height: `${drop.length}px`,
                opacity: drop.opacity,
                animation: `rainFall ${drop.duration}s linear ${drop.delay}s infinite`,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-20 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-sky-100">Weather Clock</p>
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              {isRainy ? "Let it rain" : timeTheme.isNight ? "Night forecast" : "Today's forecast"}
            </h1>
            <p className="mt-3 max-w-xl text-slate-200">Search any city to see its live weather and local time.</p>
          </div>

          <form onSubmit={handleSearch} className="flex w-full gap-2 md:w-[460px]">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-300" />
              <input
                value={query}
                onBlur={() => {
                  window.setTimeout(() => setShowSuggestions(false), 150);
                }}
                onChange={handleInputChange}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                placeholder="Start typing a city"
                className="h-12 w-full rounded-2xl border border-white/20 bg-white/15 pl-10 pr-10 text-base text-white shadow-sm outline-none backdrop-blur transition placeholder:text-slate-300 focus:border-sky-300 focus:ring-4 focus:ring-sky-300/20"
              />

              {query ? (
                <button
                  aria-label="Clear city search"
                  className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-slate-200 transition hover:bg-white/25 hover:text-white"
                  onClick={handleClearSearch}
                  type="button"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}

              {showSuggestions && (suggestions.length > 0 || suggestionsLoading) ? (
                <div className="absolute left-0 right-0 top-14 z-20 overflow-hidden rounded-2xl border border-white/20 bg-slate-950/90 shadow-2xl backdrop-blur-xl">
                  {suggestionsLoading ? (
                    <div className="flex items-center gap-2 px-4 py-3 text-sm text-slate-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Finding cities...
                    </div>
                  ) : null}

                  {suggestions.map((location) => {
                    const isSelected = selectedLocation && selectedLocation.id === location.id;

                    return (
                      <button
                        key={`${location.id}-${location.latitude}-${location.longitude}`}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm text-white transition hover:bg-white/10"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleSuggestionSelect(location)}
                        type="button"
                      >
                        <span>
                          <span className="font-semibold">{location.name}</span>
                          <span className="text-slate-300">
                            {location.admin1 ? `, ${location.admin1}` : ""}, {location.country}
                          </span>
                        </span>
                        {isSelected ? <Check className="h-4 w-4 text-sky-200" /> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <Button className="h-12 rounded-2xl px-5" disabled={loading} type="submit">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Search"}
            </Button>
          </form>
        </div>

        {error ? (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200/40 bg-amber-50/15 p-4 text-sm text-amber-100 shadow-sm backdrop-blur">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        ) : null}

        {!weather && loading ? (
          <Card className="rounded-[2rem] border border-white/20 bg-white/15 shadow-2xl backdrop-blur-xl">
            <CardContent className="flex min-h-72 items-center justify-center p-8">
              <div className="flex items-center gap-3 text-slate-100">
                <Loader2 className="h-6 w-6 animate-spin" />
                Loading live weather...
              </div>
            </CardContent>
          </Card>
        ) : null}

        {weather ? (
          <motion.div
            key={`${weather.city}-${weather.weatherCode}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <Card className="overflow-hidden rounded-[2rem] border border-white/20 bg-white/15 shadow-2xl backdrop-blur-xl">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="mb-4 flex items-center gap-2 text-slate-300">
                      <MapPin className="h-5 w-5" />
                      <span>
                        {weather.city}
                        {weather.adminArea ? `, ${weather.adminArea}` : ""}, {weather.country}
                      </span>
                    </div>
                    <p className="text-8xl font-bold tracking-tighter text-white">{roundValue(weather.temperature)}°</p>
                    <p className="mt-3 text-2xl font-semibold text-sky-100">{weatherMeta.label}</p>
                    <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                      <Clock className="h-5 w-5 text-sky-100" />
                      <div>
                        <p className="text-sm text-slate-300">Local time</p>
                        <p className="text-2xl font-bold text-white">{formatCityTime(now, weather.timezone)}</p>
                        <p className="text-xs text-slate-300">{formatCityDate(now, weather.timezone)}</p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`flex h-44 w-44 items-center justify-center rounded-[2rem] bg-gradient-to-br ${timeTheme.orbClass} text-white shadow-lg`}
                    style={{ animation: "cloudFloat 4s ease-in-out infinite" }}
                  >
                    <WeatherIcon className="h-24 w-24" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <StatCard icon={Clock} label="Local time" value={formatCityTime(now, weather.timezone)} />
              <StatCard icon={ThermometerSun} label="Feels like" value={`${roundValue(weather.feelsLike)}°C`} />
              <StatCard icon={Droplets} label="Humidity" value={`${roundValue(weather.humidity)}%`} />
              <StatCard icon={Wind} label="Wind" value={`${roundValue(weather.wind)} km/h`} />
            </div>
          </motion.div>
        ) : null}

        {weather ? (
          <section>
            <h2 className="mb-4 text-2xl font-bold">4-day forecast</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {weather.forecast.map((item, index) => {
                const meta = getWeatherMeta(item.weatherCode);
                const ForecastIcon = meta.icon;

                return (
                  <Card
                    key={`${item.day}-${index}`}
                    className="rounded-3xl border border-white/20 bg-white/15 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <CardContent className="flex items-center justify-between p-5">
                      <div>
                        <p className="text-sm font-medium text-slate-300">{item.day}</p>
                        <p className="mt-1 text-3xl font-bold text-white">{roundValue(item.maxTemp)}°</p>
                        <p className="mt-1 text-sm text-slate-300">
                          Low {roundValue(item.minTemp)}° - Rain {roundValue(item.rainChance)}%
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white/20 p-3 text-white">
                        <ForecastIcon className="h-7 w-7" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}
