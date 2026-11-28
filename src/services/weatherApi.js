const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Common function to fetch weather data and handle errors
async function fetchWeatherData(url) {
    let response;

    try {
        response = await fetch(url);
    } catch {
        throw new Error(
            "Unable to connect. Please check your internet connection and try again."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(
                "City not found. Please check the city name and try again."
            );
        }

        if (response.status === 401) {
            throw new Error(
                "Invalid API key or the API key is not activated yet."
            );
        }

        if (response.status === 429) {
            throw new Error(
                "Too many requests. Please try again later."
            );
        }

        throw new Error(
            data?.message ||
            "Unable to load weather data. Please try again."
        );
    }

    return data;
}

function buildCityUrl(endpoint, city) {
    if (!API_KEY) {
        throw new Error(
            "API key is missing. Please check your .env configuration."
        );
    }

    const cleanCity = typeof city === "string" ? city.trim() : "";
    if (!cleanCity) {
        throw new Error("Please enter a valid city name.");
    }

    return (
        `${BASE_URL}/${endpoint}?q=${encodeURIComponent(cleanCity)}` +
        `&appid=${API_KEY}&units=metric`
    );
}

// Fetch current weather for a city
export async function getWeatherByCity(city) {
    const url = buildCityUrl("weather", city);
    return fetchWeatherData(url);
}

// Fetch 5-day forecast for a city
export async function getForecastByCity(city) {
    const url = buildCityUrl("forecast", city);
    return fetchWeatherData(url);
}