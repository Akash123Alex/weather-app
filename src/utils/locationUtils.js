export function buildLocationLabel(location) {
  return [location.name, location.admin1, location.country].filter(Boolean).join(", ");
}
