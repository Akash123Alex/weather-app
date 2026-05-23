# Weather Clock

Weather Clock is a React web app that shows live weather, local time, and a 4-day forecast for any city. It uses Open-Meteo APIs for city search and weather data, and dynamically changes the visual theme based on the selected city's local time and weather conditions.

Live demo: https://weather-app-seven-pied-17.vercel.app/

## Features

- Search weather by city
- City autocomplete suggestions
- Live current weather data
- Local time for the selected city
- 4-day forecast
- Rain animation for rainy conditions
- Dynamic day, evening, night, and rainy themes
- Responsive UI for desktop and mobile
- No API key required

## Tech Stack

- React
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React Icons
- Open-Meteo Geocoding API
- Open-Meteo Forecast API
- GitHub
- Vercel

## How It Works

The app has two main API flows.

### 1. City Search

When the user starts typing a city name, the app calls the Open-Meteo Geocoding API to fetch matching city suggestions.

```txt
User types city
→ Open-Meteo Geocoding API
→ Matching city suggestions
→ User selects city
```

### 2. Weather Lookup

After a city is selected, the app uses that city's latitude and longitude to call the Open-Meteo Forecast API.

```txt
Selected city
→ Latitude and longitude
→ Open-Meteo Forecast API
→ Current weather, forecast, and timezone
→ Weather Clock UI
```

## Data Flow

```mermaid
flowchart LR
    User[User] -->|Types city| App[Weather Clock React App]
    App -->|City search query| GeoAPI[Open-Meteo Geocoding API]
    GeoAPI -->|City suggestions + coordinates| App
    App -->|Latitude + longitude| WeatherAPI[Open-Meteo Forecast API]
    WeatherAPI -->|Weather + forecast + timezone| App
    App -->|Weather, local time, forecast, theme| User
```

## Project Structure

```txt
src/
  api/
    weatherApi.js

  components/
    ForecastGrid.jsx
    RainAnimation.jsx
    SearchBox.jsx
    StatCard.jsx
    StatGrid.jsx
    WeatherCard.jsx

  utils/
    locationUtils.js
    numberUtils.js
    timeUtils.js
    weatherCodes.js

  App.jsx
  index.css
```

## Key Concepts Used

### React State

The app uses React state to manage:

- Search query
- Selected city
- City suggestions
- Weather data
- Loading state
- Error messages
- Current time

### API Integration

The app uses the browser's `fetch()` function to call Open-Meteo APIs.

### Timezone-Based UI

The selected city's timezone is used to calculate the local time and determine whether the app should show a morning, day, evening, or night theme.

### Weather-Based UI

Open-Meteo weather codes are mapped to readable weather labels and icons. Rainy weather codes trigger the rain animation.

## Running Locally

Clone the repository:

```bash
git clone https://github.com/Akash123Alex/weather-app.git
```

Go into the project folder:

```bash
cd weather-app
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

```txt
http://localhost:5173/
```

## Building for Production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Deployment

The app is deployed on Vercel. Every push to the `main` branch on GitHub triggers a new deployment.

Deployment flow:

```txt
Local code change
→ Git commit
→ Git push
→ GitHub
→ Vercel build
→ Live web app
```

## Future Improvements

- Add "Use my location"
- Add favorite cities
- Add city comparison mode
- Add hourly forecast
- Add sunrise and sunset
- Add better loading skeletons
- Add custom favicon and app icon
- Add unit tests

## API Credits

Weather and geocoding data are provided by Open-Meteo.

- Open-Meteo Geocoding API
- Open-Meteo Forecast API

## Author

Built by Akash Alex as a React learning project and end-to-end frontend deployment exercise.
