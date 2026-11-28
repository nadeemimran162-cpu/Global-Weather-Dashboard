import React from 'react'

function convertTemperature(celsius, unit) {
  return unit === 'C'
    ? Math.round(celsius)
    : Math.round((celsius * 9) / 5 + 32)
}

function formatDay(dateString) {
  return new Date(`${dateString}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC'
  })
}

function formatDate(dateString) {
  return new Date(`${dateString}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  })
}

function Forecast({ forecast, unit }) {
  if (!forecast?.list?.length) {
    return null
  }

  const timezoneOffset = forecast.city?.timezone ?? 0

  // City ke local timezone ke mutabiq aaj ki date nikalna
  const cityNow = new Date(Date.now() + timezoneOffset * 1000)
  const today = cityNow.toISOString().slice(0, 10)

  const dailyForecast = {}

  forecast.list.forEach((item) => {
    if (!item?.dt_txt || !item?.main) return

    const [date] = item.dt_txt.split(' ')

    // Aaj ka din exclude kar ke aage aane wale din lena
    if (!date || date <= today) {
      return
    }

    if (!dailyForecast[date]) {
      dailyForecast[date] = []
    }

    dailyForecast[date].push(item)
  })

  const days = Object.entries(dailyForecast)
    .map(([date, records]) => {
      const temperatures = records.map((record) => record.main.temp)

      // 12:00 PM ke sab se qareeb record select karna
      const middayRecord = records.reduce((closest, record) => {
        const hour = Number(record.dt_txt.slice(11, 13))
        const closestHour = Number(closest.dt_txt.slice(11, 13))

        return Math.abs(hour - 12) < Math.abs(closestHour - 12)
          ? record
          : closest
      })

      return {
        date,
        minTemp: Math.min(...temperatures),
        maxTemp: Math.max(...temperatures),
        condition: middayRecord.weather?.[0]?.description || 'Forecast',
        icon: middayRecord.weather?.[0]?.icon || '01d'
      }
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)

  if (days.length === 0) {
    return null
  }

  return (
    <section className="forecast-section">
      <h2>5-Day Forecast</h2>

      <p className="forecast-date">
        Upcoming days · Estimated temperature range
      </p>

      <div className="forecast-grid">
        {days.map((day) => {
          const maxVal = convertTemperature(day.maxTemp, unit)
          const minVal = convertTemperature(day.minTemp, unit)

          return (
            <article className="forecast-card" key={day.date}>
              <h3>{formatDay(day.date)}</h3>

              <p className="forecast-date">{formatDate(day.date)}</p>

              <img
                src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                alt={day.condition}
                loading="lazy"
              />

              <p className="forecast-condition">{day.condition}</p>

              <div className="forecast-temperatures">
                <span
                  className="forecast-max"
                  aria-label={`Estimated highest available temperature: ${maxVal} degrees`}
                >
                  {maxVal}°
                </span>

                <span
                  className="forecast-min"
                  aria-label={`Estimated lowest available temperature: ${minVal} degrees`}
                >
                  {minVal}°
                </span>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default Forecast