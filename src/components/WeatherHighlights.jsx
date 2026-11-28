import React, { useState, useEffect } from 'react';

function WeatherHighlights({ weather, forecastData }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const getHighlights = () => {
    if (!weather || !forecastData || !Array.isArray(forecastData.list)) {
      return [
        {
          type: 'sunrise',
          icon: '🌅',
          title: "Don't miss tomorrow's sunrise",
          sunriseTime: '06:11 AM'
        },
        {
          type: 'humidity',
          icon: '💧',
          title: 'Humidity & Moisture',
          humidityVal: 50,
          circumference: 2 * Math.PI * 28,
          humidityOffset: (2 * Math.PI * 28) / 2,
          desc: 'Relative humidity is currently at 50%'
        }
      ];
    }

    const timezone = weather.timezone ?? 0;
    const sunriseTimestamp = weather.sys?.sunrise ?? 0;
    const sunriseTime = new Date(
      (sunriseTimestamp + timezone) * 1000
    ).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC'
    });

    const humidity = Math.max(
      0,
      Math.min(100, Number(weather.main?.humidity) || 0)
    );
    const circumference = 2 * Math.PI * 28;
    const humidityOffset = circumference - (humidity / 100) * circumference;

    const currentTemp = Number(weather.main?.temp) || 0;
    const nextTemp = Number(forecastData.list[1]?.main?.temp ?? currentTemp);

    let tempMessage = 'Temperature is stable compared to earlier';
    let isRising = true;
    if (nextTemp > currentTemp) {
      tempMessage = 'Temperature a little higher than today';
      isRising = true;
    } else if (nextTemp < currentTemp) {
      tempMessage = 'Temperature a little lower than today';
      isRising = false;
    }

    return [
      {
        type: 'sunrise',
        icon: '🌅',
        title: "Don't miss tomorrow's sunrise",
        sunriseTime
      },
      {
        type: 'humidity',
        icon: '💧',
        title: 'Humidity & Moisture',
        humidityVal: humidity,
        circumference,
        humidityOffset,
        desc: `Relative humidity is currently at ${humidity}%`
      },
      {
        type: 'temp',
        icon: '🌡️',
        title: 'Temperature Trend',
        isRising,
        desc: tempMessage
      }
    ];
  };

  const highlights = getHighlights();

  useEffect(() => {
    setCurrentSlide(0);
  }, [highlights.length]);

  useEffect(() => {
    if (highlights.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % highlights.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [highlights.length]);

  if (highlights.length === 0) return null;

  const active = highlights[currentSlide] || highlights[0];

  return (
    <div className="weather-highlights-card">
      <div className="highlight-slide-content">
        <div className="highlight-header-row">
          <span className="highlight-icon">{active.icon}</span>
          <div className="highlight-titles">
            <h4>{active.title}</h4>
            {active.type === 'sunrise' ? (
              <p className="sunrise-sub-text">
                Sunrise will be at {active.sunriseTime}
              </p>
            ) : (
              <p>{active.desc}</p>
            )}
          </div>
        </div>

        {/* 1. Sunrise Arc */}
        {active.type === 'sunrise' && (
          <div className="slider-visual-container">
            <svg viewBox="0 0 300 60" className="slider-visual-svg">
              <path
                className="slider-arc-track"
                d="M 15 55 Q 150 5 285 55"
              />
              <path
                className="slider-arc-progress"
                d="M 15 55 Q 150 5 285 55"
              />
            </svg>
          </div>
        )}

        {/* 2. Humidity Ring */}
        {active.type === 'humidity' && (
          <div className="slider-visual-container humidity-ring-container">
            <svg viewBox="0 0 70 70" className="slider-humidity-svg">
              <circle
                className="slider-h-track"
                cx="35"
                cy="35"
                r="28"
              />
              <circle
                className="slider-h-progress"
                cx="35"
                cy="35"
                r="28"
                strokeDasharray={active.circumference}
                strokeDashoffset={active.humidityOffset}
              />
            </svg>
            <span className="slider-h-val">{active.humidityVal}%</span>
          </div>
        )}

        {/* 3. Temperature Wave Chart */}
        {active.type === 'temp' && (
          <div className="slider-visual-container temp-wave-container">
            <svg viewBox="0 0 280 40" className="slider-temp-svg">
              <path
                className="slider-temp-track"
                d={
                  active.isRising
                    ? 'M 10 30 Q 140 5 270 10'
                    : 'M 10 10 Q 140 35 270 30'
                }
              />
            </svg>
            <span className="temp-trend-arrow">
              {active.isRising ? '↗ Warm' : '↘ Cool'}
            </span>
          </div>
        )}
      </div>

      {/* Minimal Dots */}
      <div className="slider-minimal-dots">
        {highlights.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Show highlight ${index + 1}`}
            className={`minimal-dot ${index === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}

export default WeatherHighlights;