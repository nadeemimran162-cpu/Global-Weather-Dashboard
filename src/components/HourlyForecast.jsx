import React, { useRef } from 'react';

function HourlyForecast({ forecastData, unit }) {
  const scrollRef = useRef(null);

  if (!forecastData || !Array.isArray(forecastData.list)) {
    return null;
  }

  const hourlyList = forecastData.list.slice(0, 12);
  const timezone = forecastData.city?.timezone ?? 0;

  const convertTemp = (temp) => {
    if (unit === 'F') {
      return Math.round((temp * 9) / 5 + 32);
    }
    return Math.round(temp);
  };

  const formatHour = (dt_txt, tzOffset) => {
    if (!dt_txt) return '';
    const utcMs = Date.parse(dt_txt.replace(' ', 'T') + 'Z');
    if (Number.isNaN(utcMs)) return '';

    const localDate = new Date(utcMs + tzOffset * 1000);
    return localDate
      .toLocaleTimeString([], {
        hour: '2-digit',
        hour12: true,
        timeZone: 'UTC'
      })
      .toLowerCase();
  };

  const handleScroll = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 260, behavior: 'smooth' });
    }
  };

  return (
    <div className="hourly-forecast-card">
      <div className="hourly-card-header">
        <h3>Hourly Forecast (24 Hours)</h3>
        <button
          type="button"
          className="hourly-scroll-btn"
          onClick={handleScroll}
        >
          Scroll for more ›
        </button>
      </div>

      <div className="hourly-scroll-container" ref={scrollRef}>
        {hourlyList.map((item, index) => {
          const popPercentage = Math.round((item.pop || 0) * 100);
          const temp = convertTemp(item.main?.temp ?? 0);
          const icon = item.weather?.[0]?.icon || '01d';
          const description = item.weather?.[0]?.description || 'Forecast';

          return (
            <div key={item.dt || index} className="hourly-item">
              <span className="hourly-time">
                {formatHour(item.dt_txt, timezone)}
              </span>

              <img
                src={`https://openweathermap.org/img/wn/${icon}.png`}
                alt={description}
                className="hourly-icon"
              />

              <strong className="hourly-temp">{temp}°</strong>

              <div className="hourly-pop">
                <span>💧</span>
                <small>{popPercentage}%</small>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default HourlyForecast;