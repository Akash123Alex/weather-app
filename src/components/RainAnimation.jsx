import React from "react";

export function RainAnimation({ drops }) {
  return (
    <div className="pointer-events-none absolute inset-0 opacity-80">
      {drops.map((drop) => (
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
  );
}
