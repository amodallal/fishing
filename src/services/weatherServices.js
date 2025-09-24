// weatherService.js

// Convert wind direction in degrees to compass notation
const getWindDirection = (deg) => {
  const directions = ['N','NE','E','SE','S','SW','W','NW','N'];
  return directions[Math.round(deg / 45) % 8];
};

/**
 * Fetch weather for a specific city and date.
 * Returns current weather if the date is today, otherwise forecast for that date.
 * @param {string} city - City name
 * @param {string} tripDate - Date of the trip in ISO format
 * @returns {object|null} - { temp, windSpeed, windDir, weatherCode }
 */
export const getWeatherForTrip = async (city, tripDate) => {
  try {
    const coords = {
      Jounieh: { lat: 34.2742, lon: 35.6255 },
      Beirut: { lat: 33.8938, lon: 35.5018 },
      Amchit: { lat: 34.1233, lon: 35.6511 },
      Daoura: { lat: 34.1233, lon: 35.6511 },
      Ouzai: { lat: 34.1233, lon: 35.6511 }
    }[city];

    if (!coords) return null;

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,temperature_2m_min,windspeed_10m_max,winddirection_10m_dominant&current_weather=true&timezone=auto`
    );
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();

    const tripDay = new Date(tripDate).toISOString().split('T')[0];

    // Check if trip is today, use current weather
    const today = new Date().toISOString().split('T')[0];
    if (tripDay === today) {
      return {
        temp: data.current_weather.temperature,
        windSpeed: data.current_weather.windspeed,
        windDir: getWindDirection(data.current_weather.winddirection),
        weatherCode: data.current_weather.weathercode
      };
    }

    // Otherwise, find forecast for that day
    const dayIndex = data.daily.time.findIndex(d => d === tripDay);
    if (dayIndex === -1) return null;

    return {
      temp: data.daily.temperature_2m_max[dayIndex],
      windSpeed: data.daily.windspeed_10m_max[dayIndex],
      windDir: getWindDirection(data.daily.winddirection_10m_dominant[dayIndex]),
      weatherCode: null
    };
  } catch (err) {
    console.error("Weather service error:", err);
    return null;
  }
};
