import React from "react";
import { getWeatherMeta } from "../utils/weatherCodes";
import { roundValue } from "../utils/numberUtils";

export function ForecastGrid({ forecast }) {
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold">4-day forecast</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {forecast.map((item, index) => {
          const meta = getWeatherMeta(item.weatherCode);
          const ForecastIcon = meta.icon;

          return (
            <div
              key={`${item.day}-${index}`}
              className="rounded-3xl border border-white/20 bg-white/15 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between p-5">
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
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
