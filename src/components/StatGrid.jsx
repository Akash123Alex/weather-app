import React from "react";
import { Clock, Droplets, ThermometerSun, Wind } from "lucide-react";
import { formatCityTime } from "../utils/timeUtils";
import { roundValue } from "../utils/numberUtils";
import { StatCard } from "./StatCard";

export function StatGrid({ weather, now }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      <StatCard icon={Clock} label="Local time" value={formatCityTime(now, weather.timezone)} />
      <StatCard icon={ThermometerSun} label="Feels like" value={`${roundValue(weather.feelsLike)}°C`} />
      <StatCard icon={Droplets} label="Humidity" value={`${roundValue(weather.humidity)}%`} />
      <StatCard icon={Wind} label="Wind" value={`${roundValue(weather.wind)} km/h`} />
    </div>
  );
}
