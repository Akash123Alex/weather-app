import React from "react";
import { Clock, MapPin } from "lucide-react";
import { formatCityDate, formatCityTime } from "../utils/timeUtils";
import { roundValue } from "../utils/numberUtils";

export function WeatherCard({ weather, weatherMeta, timeTheme, now }) {
  const WeatherIcon = weatherMeta.icon;

  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/20 bg-white/15 shadow-2xl backdrop-blur-xl">
      <div className="p-6 md:p-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-2 text-slate-300">
              <MapPin className="h-5 w-5" />
              <span>
                {weather.city}
                {weather.adminArea ? `, ${weather.adminArea}` : ""}, {weather.country}
              </span>
            </div>

            <p className="text-8xl font-bold tracking-tighter text-white">
              {roundValue(weather.temperature)}°
            </p>

            <p className="mt-3 text-2xl font-semibold text-sky-100">
              {weatherMeta.label}
            </p>

            <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
              <Clock className="h-5 w-5 text-sky-100" />
              <div>
                <p className="text-sm text-slate-300">Local time</p>
                <p className="text-2xl font-bold text-white">
                  {formatCityTime(now, weather.timezone)}
                </p>
                <p className="text-xs text-slate-300">
                  {formatCityDate(now, weather.timezone)}
                </p>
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
      </div>
    </div>
  );
}
