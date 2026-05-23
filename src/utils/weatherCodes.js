import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from "lucide-react";

export const WEATHER_CODE_MAP = {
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

export function getWeatherMeta(code) {
  return WEATHER_CODE_MAP[code] || { label: "Unknown conditions", icon: Cloud, rainy: false };
}

export function getDisplayWeatherMeta(code, isNight) {
  const meta = getWeatherMeta(code);

  if (!isNight || meta.rainy) {
    return meta;
  }

  if (code === 0 || code === 1) {
    return {
      ...meta,
      label: code === 0 ? "Clear night" : "Mainly clear night",
      icon: Moon,
    };
  }

  if (code === 2) {
    return {
      ...meta,
      label: "Partly cloudy night",
      icon: Cloud,
    };
  }

  return meta;
}
