import React from 'react'

function CurrentWeather({ weather, unit }) {
  if (!weather) {
    return (
      <div className="weather-empty">
        <div className="empty-icon">🌍</div>
        <h2>Explore the weather worldwide</h2>
        <p>Search for a city to see its current weather.</p>
      </div>
    )
  }

  const cityName = weather.name
  const country = weather.sys?.country || ''
  const celsius = weather.main?.temp ?? 0

  const temperature =
    unit === 'C'
      ? Math.round(celsius)
      : Math.round((celsius * 9) / 5 + 32)

  const condition = weather.weather?.[0]?.description || 'Clear sky'
  const iconCode = weather.weather?.[0]?.icon || '01d'
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`

  // Searched city ka accurate local time calculate karne ke liye helper function
  const formatCityTime = (dt, timezone) => {
    if (!dt || timezone === undefined) return ''
    const localDate = new Date((dt + timezone) * 1000)
    return localDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC'
    })
  }

  const cityTime = formatCityTime(weather.dt, weather.timezone)

  return (
    <section className="current-weather">
      <div className="weather-header-row">
        <div className="weather-location">
          <h2>
            {cityName}
            {country ? `, ${country}` : ''}
          </h2>

          <p className="weather-condition">{condition}</p>
        </div>

        {/* Right side par searched city ka live local time */}
        {cityTime && (
          <div className="city-local-time">
            <span className="time-label">Local Time</span>
            <h3 className="time-value">{cityTime}</h3>
          </div>
        )}
      </div>

      <div className="weather-main">
        <img
          className="current-weather-icon"
          src={iconUrl}
          alt={condition}
          width="100"
          height="100"
        />

        <div className="temperature">
          <span>{temperature}°</span>
          <span className="temperature-unit">{unit}</span>
        </div>
      </div>

      <p className="weather-message">Current weather conditions</p>
    </section>
  )
}

export default CurrentWeather