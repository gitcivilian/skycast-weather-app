const cityInput = document.querySelector('#city');
const searchButton = document.querySelector('#search');
const statusMessage = document.querySelector('#status');
const locationName = document.querySelector('#location');
const temperature = document.querySelector('#temperature');
const wind = document.querySelector('#wind');
const condition = document.querySelector('#condition');
const forecast = document.querySelector('#forecast');

function describeWeather(code) {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45, 48].includes(code)) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if ([85, 86].includes(code)) return 'Snow showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Unknown condition';
}

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

searchButton.addEventListener('click', async () => {
  const city = cityInput.value.trim();
  if (!city) {
    statusMessage.textContent = 'Enter a city name.';
    return;
  }

  searchButton.disabled = true;
  statusMessage.textContent = 'Loading…';
  forecast.replaceChildren();
  locationName.textContent = temperature.textContent = wind.textContent = condition.textContent = '—';

  try {
    const geo = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    if (!geo.results?.length) {
      statusMessage.textContent = 'City not found. Check the spelling and try again.';
      return;
    }

    const { name, latitude, longitude } = geo.results[0];
    console.log('City coordinates:', latitude, longitude);

    const query = new URLSearchParams({
      latitude,
      longitude,
      current_weather: 'true',
      daily: 'weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum',
      timezone: 'auto',
      forecast_days: '5'
    });
    const { current_weather: current, daily } = await getJson(`https://api.open-meteo.com/v1/forecast?${query}`);

    locationName.textContent = name;
    temperature.textContent = `${current.temperature} °C`;
    wind.textContent = `${current.windspeed} km/h`;
    condition.textContent = describeWeather(current.weathercode);

    for (let i = 0; i < daily.time.length; i++) {
      const row = document.createElement('tr');
      const values = [daily.time[i], describeWeather(daily.weathercode[i]),
        daily.temperature_2m_max[i], daily.temperature_2m_min[i], daily.precipitation_sum[i]];
      for (const value of values) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      forecast.append(row);
    }

    statusMessage.textContent = '';
  } catch (error) {
    statusMessage.textContent = 'Could not load weather. Please try again.';
    console.error(error);
  } finally {
    searchButton.disabled = false;
  }
});
