import { useEffect, useState } from "react";

import { DEFAULT_CITY } from "../constants/appConstants";
import { fetchCitySuggestions, fetchWeatherByLocation, searchCity } from "../api/weatherApi";
import { buildLocationLabel } from "../utils/locationUtils";

export function useWeatherSearch() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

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

  return {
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
  };
}
