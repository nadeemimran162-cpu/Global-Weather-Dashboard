import React, { useEffect, useState } from "react";
import "./App.css";

import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import WeatherDetails from "./components/WeatherDetails";
import Forecast from "./components/Forecast";
import HourlyForecast from "./components/HourlyForecast";
import WeatherHighlights from "./components/WeatherHighlights";

import { getWeatherByCity, getForecastByCity } from "./services/weatherApi";

function App() {
    const [city, setCity] = useState("");
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [unit, setUnit] = useState("C");
    const [forecast, setForecast] = useState(null);

    // Theme State: Default 'dark'
    const [theme, setTheme] = useState("dark");

    const toggleTheme = () => {
        setTheme((prevTheme) => (prevTheme === "dark" ? "light" : "dark"));
    };

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    const [recentCities, setRecentCities] = useState(() => {
        try {
            const saved = localStorage.getItem("weatherRecentCities");
            const cities = saved ? JSON.parse(saved) : [];
            return Array.isArray(cities) ? cities.slice(0, 5) : [];
        } catch {
            return [];
        }
    });

    const [favoriteCities, setFavoriteCities] = useState(() => {
        try {
            const saved = localStorage.getItem("weatherFavoriteCities");
            const cities = saved ? JSON.parse(saved) : [];
            return Array.isArray(cities) ? cities : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem("weatherRecentCities", JSON.stringify(recentCities));
    }, [recentCities]);

    useEffect(() => {
        localStorage.setItem("weatherFavoriteCities", JSON.stringify(favoriteCities));
    }, [favoriteCities]);

    async function handleSearch() {
        const trimmedCity = city.trim();
        if (!trimmedCity) {
            setError("Please enter a city name.");
            return;
        }
        await handleSearchCity(trimmedCity);
    }

    async function handleSearchCity(cityName) {
        const trimmedCity = cityName.trim();
        if (!trimmedCity || loading) return;

        setCity(trimmedCity);
        setLoading(true);
        setError("");

        try {
            const weatherData = await getWeatherByCity(trimmedCity);
            const forecastData = await getForecastByCity(trimmedCity);

            setWeather(weatherData);
            setForecast(forecastData);

            setRecentCities((previousCities) => [
                weatherData.name,
                ...previousCities.filter(
                    (previousCity) => previousCity.toLowerCase() !== weatherData.name.toLowerCase()
                ),
            ].slice(0, 5));
        } catch (err) {
            setError(err.message || "Unable to update weather. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    function toggleFavorite(cityName) {
        setFavoriteCities((previousFavorites) => {
            const alreadyFavorite = previousFavorites.some(
                (favoriteCity) => favoriteCity.toLowerCase() === cityName.toLowerCase()
            );
            if (alreadyFavorite) {
                return previousFavorites.filter(
                    (favoriteCity) => favoriteCity.toLowerCase() !== cityName.toLowerCase()
                );
            }
            return [...previousFavorites, cityName];
        });
    }

    return (
        <div className={`app-container theme-${theme}`}>
            <div className="theme-toggle-bar">
                <button type="button" className="theme-toggle-btn" onClick={toggleTheme}>
                    {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                </button>
            </div>

            <Header />

            <main className="dashboard">
                <SearchBar
                    city={city}
                    setCity={setCity}
                    onSearch={handleSearch}
                    loading={loading}
                />

                {recentCities.length > 0 && (
                    <div className="recent-searches">
                        <span>Recent:</span>
                        {recentCities.map((recentCity) => (
                            <button
                                key={recentCity}
                                type="button"
                                disabled={loading}
                                onClick={() => handleSearchCity(recentCity)}
                            >
                                {recentCity}
                            </button>
                        ))}
                        <button
                            type="button"
                            className="clear-history-button"
                            disabled={loading}
                            onClick={() => setRecentCities([])}
                        >
                            Clear History
                        </button>
                    </div>
                )}

                {error && <p className="error-message">{error}</p>}

                {loading && (
                    <div className="loading-message" role="status" aria-live="polite">
                        <span className="loading-spinner" aria-hidden="true"></span>
                        <div className="loading-text">
                            <strong>Updating weather...</strong>
                            <span>Please wait while we fetch the latest data.</span>
                        </div>
                    </div>
                )}

                {weather && (
                    <div className="unit-switch">
                        <span>Temperature:</span>
                        <button
                            type="button"
                            className={unit === "C" ? "active" : ""}
                            onClick={() => setUnit("C")}
                        >
                            °C
                        </button>
                        <button
                            type="button"
                            className={unit === "F" ? "active" : ""}
                            onClick={() => setUnit("F")}
                        >
                            °F
                        </button>
                    </div>
                )}

                <CurrentWeather weather={weather} unit={unit} />

                {forecast && <HourlyForecast forecastData={forecast} unit={unit} />}

                {weather && forecast && (
                    <WeatherHighlights weather={weather} forecastData={forecast} />
                )}

                {weather && (
                    <div className="favorite-action">
                        <button
                            type="button"
                            className="favorite-button"
                            onClick={() => toggleFavorite(weather.name)}
                        >
                            {favoriteCities.some(
                                (favoriteCity) => favoriteCity.toLowerCase() === weather.name.toLowerCase()
                            )
                                ? "★ Remove from Favorites"
                                : "☆ Add to Favorites"}
                        </button>
                    </div>
                )}

                <WeatherDetails weather={weather} unit={unit} />

                <Forecast forecast={forecast} unit={unit} />

                {favoriteCities.length > 0 && (
                    <section className="favorites-section">
                        <h2>⭐ Favorite Cities</h2>
                        <div className="favorites-list">
                            {favoriteCities.map((favoriteCity) => (
                                <button
                                    type="button"
                                    key={favoriteCity}
                                    className="favorite-city"
                                    disabled={loading}
                                    onClick={() => handleSearchCity(favoriteCity)}
                                >
                                    🌍 {favoriteCity}
                                </button>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <footer className="app-footer">
                Made with ❤️ by Muhammad Nadeem
            </footer>
        </div>
    );
}

export default App;