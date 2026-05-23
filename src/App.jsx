import React, { useMemo } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import { ForecastGrid } from "./components/ForecastGrid";
import { PageBackground } from "./components/PageBackground";
import { RainAnimation } from "./components/RainAnimation";
import { SearchBox } from "./components/SearchBox";
import { StatGrid } from "./components/StatGrid";
import { WeatherCard } from "./components/WeatherCard";
import { useClock } from "./hooks/useClock";
import { useWeatherSearch } from "./hooks/useWeatherSearch";
import { getDisplayWeatherMeta, getWeatherMeta } from "./utils/weatherCodes";
import { getTimeTheme } from "./utils/timeUtils";

export default function App() {
  const now = useClock();

  const {
    query,
    weather,
    loading,
    error,
    suggestions,
    suggestionsLoading,
    selectedLocation,
    showSuggestions,
    handleInputChange,
    handleSearch,
    handleSuggestionSelect,
    handleClearSearch,
    setShowSuggestions,
  } = useWeatherSearch();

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

  return (
    <PageBackground isRainy={isRainy} timeTheme={timeTheme}>
      {isRainy ? <RainAnimation drops={rainDrops} /> : null}

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-sky-100">
              Weather Clock
            </p>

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
            onClearSearch={handleClearSearch}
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
    </PageBackground>
  );
}
