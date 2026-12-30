import { useEffect, useState } from "react";
import "./App.css";

// Sample photos. To use your own, put them in /public and write "/photo1.jpg".
const PHOTOS = [10, 15, 29].map((id) => `https://picsum.photos/id/${id}/1600/900`);
const CITIES = ["Hyderabad", "Mumbai", "Delhi", "London", "Tokyo", "New York"];

function describe(code) {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code <= 3) return ["Partly cloudy or overcast", "⛅"];
  if (code <= 48) return ["Foggy", "🌫️"];
  if (code <= 67) return ["Drizzle or rain", "🌧️"];
  if (code <= 77) return ["Snow", "❄️"];
  if (code <= 82) return ["Rain showers", "🌦️"];
  if (code <= 86) return ["Snow showers", "🌨️"];
  return ["Thunderstorm", "⛈️"];
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error();
  return res.json();
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [message, setMessage] = useState("Search for a city to see its weather.");
  const [loading, setLoading] = useState(false);
  const [slide, setSlide] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % PHOTOS.length), 6000);
    return () => clearInterval(timer);
  }, []);

  async function load(query) {
    if (!query.trim() || loading) return;
    setLoading(true);
    setWeather(null);
    setMessage("Loading...");

    try {
      const geo = await getJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=1`
      );
      if (!geo.results) {
        setMessage("City not found. Check the spelling and try again.");
        return;
      }
      const { latitude, longitude, name, country } = geo.results[0];
      const data = await getJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
          `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
      );
      setWeather({ name, country, ...data.current, daily: data.daily });
      setMessage("");
    } catch {
      setMessage("Couldn't get the weather. Check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    load(city);
    document.getElementById("result").scrollIntoView();
  }

  function pick(name) {
    setCity(name);
    load(name);
    document.getElementById("result").scrollIntoView();
  }

  return (
    <div id="home">
      <nav>
        <a className="logo" href="#home">SkyCast</a>
        <button className="menu" onClick={() => setMenu(!menu)} aria-expanded={menu}>Menu</button>
        <div className={menu ? "links open" : "links"} onClick={() => setMenu(false)}>
          <a href="#home">Home</a>
          <a href="#result">Forecast</a>
          <a href="#cities">Cities</a>
          <a href="#about">About</a>
        </div>
      </nav>

      <header className="hero">
        {PHOTOS.map((url, i) => (
          <div
            key={url}
            className={i === slide ? "photo active" : "photo"}
            style={{ backgroundImage: `url(${url})` }}
          />
        ))}
        <div className="hero-text">
          <h1>Know the sky before you step out</h1>
          <form onSubmit={submit}>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter a city"
              aria-label="City name"
            />
            <button type="submit" disabled={loading}>Search</button>
          </form>
        </div>
      </header>

      <div className="ticker">
        <div>
          {[...CITIES, ...CITIES].map((c, i) => (
            <button key={i} onClick={() => pick(c)} tabIndex={i < CITIES.length ? 0 : -1}>{c}</button>
          ))}
        </div>
      </div>

      <main>
        <section id="result" aria-live="polite">
          <h2>Forecast</h2>
          {message && <p>{message}</p>}
          {weather && (
            <>
              <div className="now">
                <span className="icon">{describe(weather.weather_code)[1]}</span>
                <div>
                  <h3>{weather.name}, {weather.country}</h3>
                  <p className="temp">{Math.round(weather.temperature_2m)}°C</p>
                  <p>{describe(weather.weather_code)[0]}</p>
                </div>
                <div>
                  <p>Humidity: {weather.relative_humidity_2m}%</p>
                  <p>Wind: {weather.wind_speed_10m} km/h</p>
                </div>
              </div>

              <ul className="days">
                {weather.daily.time.map((date, i) => (
                  <li key={date}>
                    <strong>
                      {new Date(date + "T00:00").toLocaleDateString("en", { weekday: "short", day: "numeric" })}
                    </strong>
                    <span className="icon" title={describe(weather.daily.weather_code[i])[0]}>
                      {describe(weather.daily.weather_code[i])[1]}
                    </span>
                    {Math.round(weather.daily.temperature_2m_max[i])}° / {Math.round(weather.daily.temperature_2m_min[i])}°
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section id="cities">
          <h2>Popular cities</h2>
          <div className="grid">
            {CITIES.map((c) => (
              <button key={c} onClick={() => pick(c)} disabled={loading}>{c}</button>
            ))}
          </div>
        </section>
      </main>

      <footer id="about">
        <div>
          <h3>About SkyCast</h3>
          <p>Current weather and a 5-day forecast for cities around the world.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <a href="#home">Search</a>
          <a href="#cities">Popular cities</a>
        </div>
        <div>
          <h3>Data</h3>
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo.com</a>
          <a href="https://picsum.photos/" target="_blank" rel="noreferrer">Photos from Lorem Picsum</a>
        </div>
        <small>© {new Date().getFullYear()} SkyCast</small>
      </footer>
    </div>
  );
}