import React from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import { buildLocationLabel } from "../utils/locationUtils";

export function SearchBox({
  query,
  loading,
  suggestions,
  suggestionsLoading,
  selectedLocation,
  showSuggestions,
  onInputChange,
  onSearch,
  onSelectSuggestion,
  onClearSearch,
  onShowSuggestionsChange,
}) {
  return (
    <form onSubmit={onSearch} className="flex w-full gap-2 md:w-[460px]">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-300" />

        <input
          value={query}
          onBlur={() => {
            window.setTimeout(() => onShowSuggestionsChange(false), 150);
          }}
          onChange={onInputChange}
          onFocus={() => {
            if (suggestions.length > 0) onShowSuggestionsChange(true);
          }}
          placeholder="Start typing a city"
          className="h-12 w-full rounded-2xl border border-white/20 bg-white/15 pl-10 pr-10 text-base text-white shadow-sm outline-none backdrop-blur transition placeholder:text-slate-300 focus:border-sky-300 focus:ring-4 focus:ring-sky-300/20"
        />

        {query ? (
          <button
            aria-label="Clear city search"
            className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-slate-200 transition hover:bg-white/25 hover:text-white"
            onClick={onClearSearch}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}

        {showSuggestions && (suggestions.length > 0 || suggestionsLoading) ? (
          <div className="absolute left-0 right-0 top-14 z-20 overflow-hidden rounded-2xl border border-white/20 bg-slate-950/90 shadow-2xl backdrop-blur-xl">
            {suggestionsLoading ? (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                Finding cities...
              </div>
            ) : null}

            {suggestions.map((location) => {
              const isSelected = selectedLocation && selectedLocation.id === location.id;

              return (
                <button
                  key={`${location.id}-${location.latitude}-${location.longitude}`}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm text-white transition hover:bg-white/10"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onSelectSuggestion(location)}
                  type="button"
                >
                  <span>{buildLocationLabel(location)}</span>
                  {isSelected ? <Check className="h-4 w-4 text-sky-200" /> : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <button
        className="inline-flex h-12 items-center justify-center rounded-2xl bg-white px-5 font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={loading}
        type="submit"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Search"}
      </button>
    </form>
  );
}
