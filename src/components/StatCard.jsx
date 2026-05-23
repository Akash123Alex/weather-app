import React from "react";

export function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-white/20 bg-white/15 shadow-sm backdrop-blur-xl">
      <div className="flex items-center gap-3 p-4">
        <div className="rounded-2xl bg-white/20 p-2 text-white">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-slate-300">{label}</p>
          <p className="text-lg font-semibold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}
