export function getDayLabel(dateString) {
  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(dateString));
}

export function formatCityTime(date, timezone) {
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

export function formatCityDate(date, timezone) {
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

export function getHourInTimezone(date, timezone) {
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

export function getTimeTheme(date, timezone) {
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
