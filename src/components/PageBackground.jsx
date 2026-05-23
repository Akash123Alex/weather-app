import React from "react";

function getBackgroundClass(isRainy, timeTheme) {
  if (isRainy && timeTheme.isNight) {
    return "bg-gradient-to-br from-slate-950 via-slate-900 to-black";
  }

  if (isRainy) {
    return "bg-gradient-to-br from-slate-950 via-slate-800 to-sky-950";
  }

  return timeTheme.backgroundClass;
}

export function PageBackground({ isRainy, timeTheme, children }) {
  const backgroundClass = getBackgroundClass(isRainy, timeTheme);

  return (
    <main className={`relative min-h-screen overflow-hidden p-4 text-white transition-colors duration-700 md:p-8 ${backgroundClass}`}>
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

      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-20 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

      {children}
    </main>
  );
}
