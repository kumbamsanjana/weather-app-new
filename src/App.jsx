import { useState } from "react";
import "./App.css";

function describe(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy or overcast";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Drizzle or rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [message, setMessage] = useState("Search for a city to see its weather.");
  const [loading, setLoading] = useState(false);

  async function search(e) {
    e.preventDefault();
    if (!city.trim()) return;
    setLoading(true);
    setWeather(null);
    setMessage("Loading...");

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1`
      );
      if (!geoRes.ok) throw new Error();
      const geo = await geoRes.json();

      if (!geo.results) {
        setMessage("City not found. Check the spelling and try again.");
        return;
      }

      const { latitude, longitude, name, country } = geo.results[0];
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );
      if (!res.ok) throw new Error();
      const data = await res.json();

      setWeather({ name, country, ...data.current });
      setMessage("");
    } catch {
      setMessage("Couldn't get the weather. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="card">
      <h1>Weather</h1>

      <form onSubmit={search}>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter a city"
          aria-label="City name"
        />
        <button type="submit" disabled={loading}>Search</button>
      </form>

      {message && <p>{message}</p>}

      {weather && (
        <section>
          <h2>{weather.name}, {weather.country}</h2>
          <p className="temp">{Math.round(weather.temperature_2m)}°C</p>
          <p>{describe(weather.weather_code)}</p>
          <p>Humidity: {weather.relative_humidity_2m}%</p>
          <p>Wind: {weather.wind_speed_10m} km/h</p>
        </section>
      )}
    </main>
  );
}