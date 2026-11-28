import React from 'react'

function WeatherDetails({ weather, unit }) {
  if (!weather || !weather.main) {
    return null
  }

  const temperatureUnit = unit === 'C' ? '°C' : '°F'

  const convertTemperature = (temperature) => {
    if (unit === 'F') {
      return Math.round((temperature * 9) / 5 + 32)
    }
    return Math.round(temperature)
  }

  // UTC + City Timezone offset calculation
  const formatTime = (timestamp, timezone) => {
    if (!timestamp || timezone === undefined) return '--:--'
    const localDate = new Date((timestamp + timezone) * 1000)
    return localDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC'
    })
  }

  // Humidity gauge
  const humidity = Math.max(
    0,
    Math.min(100, Number(weather.main.humidity) || 0)
  )

  // Pressure gauge
  const pressure = Number(weather.main.pressure) || 0
  const pressureMin = 950
  const pressureMax = 1050
  const pressurePercent = Math.max(
    0,
    Math.min(
      100,
      ((pressure - pressureMin) / (pressureMax - pressureMin)) * 100
    )
  )

  // Wind speed & Direction
  const windSpeed = Math.max(0, Number(weather.wind?.speed) || 0)
  const windDeg = Number(weather.wind?.deg) || 0

  const getWindDirection = (deg) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    const index = Math.round((deg % 360) / 45)
    return directions[index % 8]
  }
  const windDirText = getWindDirection(windDeg)

  // Visibility
  const visibilityKm = Math.max(
    0,
    (Number(weather.visibility) || 0) / 1000
  )

  // Cloudiness
  const cloudiness = Math.max(
    0,
    Math.min(100, Number(weather.clouds?.all) || 0)
  )

  // Sunrise & Sunset time
  const sunriseTime = formatTime(weather.sys?.sunrise, weather.timezone)
  const sunsetTime = formatTime(weather.sys?.sunset, weather.timezone)

  const circumference = 2 * Math.PI * 38
  const humidityOffset = circumference - (humidity / 100) * circumference

  return (
    <section className="weather-details">
      <h2>Weather Details</h2>

      <div className="details-grid">
        {/* 1. Feels Like Card */}
        <div className="detail-card feels-card">
          <div className="card-heading">
            <span className="detail-icon">🌡️</span>
            <p className="detail-label">Feels Like</p>
          </div>
          <div className="feels-value-container">
            <strong>
              {convertTemperature(weather.main.feels_like)}
              {temperatureUnit}
            </strong>
          </div>
          <p className="feels-caption">
            {convertTemperature(weather.main.feels_like) > convertTemperature(weather.main.temp)
              ? 'Humidity makes it feel warmer'
              : 'Similar to actual temperature'}
          </p>
        </div>

        {/* 2. Wind Speed Card (Compass Style) */}
        <div className="detail-card wind-card">
          <div className="card-heading">
            <span className="detail-icon">💨</span>
            <p className="detail-label">Wind</p>
          </div>

          <div className="wind-compass-container">
            <div className="compass-ring">
              <span className="compass-n">N</span>
              <span className="compass-e">E</span>
              <span className="compass-s">S</span>
              <span className="compass-w">W</span>
              <div
                className="compass-needle"
                style={{ transform: `rotate(${windDeg}deg)` }}
              />
              <div className="compass-inner-value">
                <strong>{Math.round(windSpeed * 3.6)}</strong>
                <span>km/h</span>
              </div>
            </div>
          </div>
          <p className="card-status-text">
            {windDirText} • {windSpeed < 2 ? "It's calm" : 'Breezy'}
          </p>
        </div>

        {/* 3. Humidity Card */}
        <div className="detail-card humidity-card">
          <div className="card-heading">
            <span className="detail-icon">💧</span>
            <p className="detail-label">Humidity</p>
          </div>

          <div className="humidity-gauge">
            <svg
              viewBox="0 0 100 100"
              className="humidity-gauge-svg"
              role="img"
              aria-label={`Humidity ${humidity}%`}
            >
              <circle className="humidity-gauge-track" cx="50" cy="50" r="38" />
              <circle
                className="humidity-gauge-progress"
                cx="50"
                cy="50"
                r="38"
                strokeDasharray={circumference}
                strokeDashoffset={humidityOffset}
              />
            </svg>

            <div className="humidity-gauge-value">
              <strong>{humidity}%</strong>
              <span>Humidity</span>
            </div>
          </div>
          <p className="humidity-caption">Relative humidity</p>
        </div>

        {/* 4. Pressure Card */}
        <div className="detail-card pressure-card">
          <div className="card-heading">
            <span className="detail-icon">🔵</span>
            <p className="detail-label">Pressure</p>
          </div>

          <p className="card-status-text">
            {pressure > 1013 ? 'Currently rising' : 'Currently steady'}
          </p>

          <div className="pressure-gauge-large">
            <svg viewBox="0 0 200 110" className="pressure-svg">
              <path
                className="pressure-gauge-track"
                d="M 20 100 A 80 80 0 0 1 180 100"
              />
              <path
                className="pressure-gauge-progress"
                d="M 20 100 A 80 80 0 0 1 180 100"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - pressurePercent}
              />
            </svg>

            <div className="pressure-gauge-value">
              <strong>{pressure}</strong>
              <span>hPa</span>
            </div>
          </div>
        </div>

        {/* 5. Visibility Card */}
        <div className="detail-card visibility-card">
          <div className="card-heading">
            <span className="detail-icon">👁️</span>
            <p className="detail-label">Visibility</p>
          </div>

          <p className="card-status-text">
            {visibilityKm > 6 ? 'Clear right now' : 'Moderate right now'}
          </p>

          <div className="visibility-display-value">
            <strong>{visibilityKm.toFixed(2)} km</strong>
          </div>
        </div>

        {/* 6. Cloudiness Card */}
        <div className="detail-card cloudiness-card">
          <div className="card-heading">
            <span className="detail-icon">☁️</span>
            <p className="detail-label">Cloudiness</p>
          </div>

          <p className="card-status-text">
            {cloudiness > 70
              ? 'Overcast sky'
              : cloudiness > 20
              ? 'Partly cloudy'
              : 'Clear sky'}
          </p>

          <div className="cloudiness-meter">
            <div className="cloudiness-meter-track">
              <div
                className="cloudiness-meter-progress"
                style={{ width: `${cloudiness}%` }}
              />
            </div>
            <div className="cloudiness-meter-value">
              <strong>{cloudiness}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Sunrise & Sunset Card */}
      <div className="sun-arc-card">
        <div className="sun-arc-container">
          <svg
            viewBox="0 0 1000 220"
            preserveAspectRatio="none"
            className="sun-arc-svg"
          >
            <path
              className="sun-arc-track"
              d="M 0 190 Q 500 10 1000 190"
            />
            <path
              className="sun-arc-progress"
              d="M 0 190 Q 500 10 1000 190"
            />
          </svg>
        </div>

        <div className="sun-arc-times">
          <div className="sun-time-item">
            <span className="sun-time-label">Sunrise</span>
            <strong>{sunriseTime}</strong>
          </div>
          <div className="sun-time-item text-right">
            <span className="sun-time-label">Sunset</span>
            <strong>{sunsetTime}</strong>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WeatherDetails