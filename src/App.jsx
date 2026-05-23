import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import { fetchCitySuggestions, fetchWeatherByLocation, searchCity } from "./api/weatherApi";
import { ForecastGrid } from "./components/ForecastGrid";
import { RainAnimation } from "./components/RainAnimation";
import { SearchBox } from "./components/SearchBox";
import { StatGrid } from "./components/StatGrid";
import { WeatherCard } from "./components/WeatherCard";
import { getDisplayWeatherMeta, getWeatherMeta } from "./utils/weatherCodes";
import { getTimeTheme } from "./utils/timeUtils";
import { buildLocationLabel } from "./utils/locationUtils";

const DEFAULT_CITY = "Thiruvananthapuram";

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const rainDrops = useMemo(() => {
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
  const timeTheme = weather ? getTimeTheme(now, weather.timezone) : getTimeTheme(now);
  const isRainy = baseWeatherMeta.rainy;
  const weatherMeta = weather ? getDisplayWeatherMeta(weather.weatherCode, timeTheme.isNight) : baseWeatherMeta;

  const pageBackgroundClass = isRainy
    ? timeTheme.isNight
      ? "bg-gradient-to-br from-slate-950 via-slate-900 to-black"
      : "bg-gradient-to-br from-slate-950 via-slate-800 to-sky-950"
    : timeTheme.backgroundClass;

  async function loadWeatherForLocation(location) {
    try {
      setLoading(true);
      setError("");
      setShowSuggestions(false);

      const weatherResult = await fetchWeatherByLocation(location);
      setWeather(weatherResult);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the weather.");
    } finally {
      setLoading(false);
    }
  }

  async function loadWeatherByCity(cityName) {
    const trimmedCity = cityName.trim();

    if (!trimmedCity) {
      setError("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const location = await searchCity(trimmedCity);
      setSelectedLocation(location);
      setQuery(buildLocationLabel(location));

      const weatherResult = await fetchWeatherByLocation(location);
      setWeather(weatherResult);
    } catch (err) {
      setError(err.message || "Something went wrong while loading the weather.");
    } finally {
      setLoading(false);
    }
  }

  async function handleInputChange(event) {
    const value = event.target.value;
    setQuery(value);
    setSelectedLocation(null);
    setShowSuggestions(true);

    if (value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      setSuggestionsLoading(true);
      const results = await fetchCitySuggestions(value);
      setSuggestions(results);
    } catch {
      setSuggestions([]);
    } finally {
      setSuggestionsLoading(false);
    }
  }

  function handleSuggestionSelect(location) {
    setSelectedLocation(location);
    setQuery(buildLocationLabel(location));
    setSuggestions([]);
    setShowSuggestions(false);
    loadWeatherForLocation(location);
  }

  function handleSearch(event) {
    event.preventDefault();

    if (selectedLocation) {
      loadWeatherForLocation(selectedLocation);
      return;
    }

    if (suggestions.length > 0) {
      handleSuggestionSelect(suggestions[0]);
      return;
    }

    loadWeatherByCity(query);
  }

  useEffect(() => {
    loadWeatherByCity(DEFAULT_CITY);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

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

      {isRainy ? <RainAnimation drops={rainDrops} /> : null}

      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-20 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-sky-100">Weather Clock</p>
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              {isRainy ? "Let it rain" : timeTheme.isNight ? "Night forecast" : "Today's forecast"}
            </h1>
            <p className="mt-3 max-w-xl text-slate-200">
              Search any city to see its live weather and local time.
            </p>
          </div>

          <SearchBox
            query={query}
            loading={loading}
            suggestions={suggestions}
            suggestionsLoading={suggestionsLoading}
            selectedLocation={selectedLocation}
            showSuggestions={showSuggestions}
            onInputChange={handleInputChange}
            onSearch={handleSearch}
            onSelectSuggestion={handleSuggestionSelect}
            onShowSuggestionsChange={setShowSuggestions}
          />
        </div>

        {error ? (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200/40 bg-amber-50/15 p-4 text-sm text-amber-100 shadow-sm backdrop-blur">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        ) : null}

        {!weather && loading ? (
          <div className="rounded-[2rem] border border-white/20 bg-white/15 shadow-2xl backdrop-blur-xl">
            <div className="flex min-h-72 items-center justify-center p-8">
              <div className="flex items-center gap-3 text-slate-100">
                <Loader2 className="h-6 w-6 animate-spin" />
                Loading live weather...
              </div>
            </div>
          </div>
        ) : null}

        {weather ? (
          <motion.div
            key={`${weather.city}-${weather.weatherCode}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <WeatherCard
              weather={weather}
              weatherMeta={weatherMeta}
              timeTheme={timeTheme}
              now={now}
            />
            <StatGrid weather={weather} now={now} />
          </motion.div>
        ) : null}

        {weather ? <ForecastGrid forecast={weather.forecast} /> : null}
      </section>
    </main>
  );
}
