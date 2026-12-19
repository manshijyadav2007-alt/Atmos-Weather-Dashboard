
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const status = document.getElementById("status");
const searchButton = searchForm.querySelector("button");

let weatherChart;
let searchRequest = 0;

// Weather descriptions and icons
const weatherCodes = {
  0: ["Clear sky", "☀"],
  1: ["Mainly clear", "🌤"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁"],
  45: ["Foggy", "🌫"],
  48: ["Rime fog", "🌫"],
  51: ["Light drizzle", "🌦"],
  53: ["Drizzle", "🌦"],
  55: ["Heavy drizzle", "🌧"],
  61: ["Light rain", "🌧"],
  63: ["Moderate rain", "🌧"],
  65: ["Heavy rain", "🌧"],
  71: ["Light snow", "🌨"],
  73: ["Snow", "❄"],
  75: ["Heavy snow", "❄"],
  80: ["Rain showers", "🌦"],
  81: ["Moderate showers", "🌧"],
  82: ["Heavy showers", "⛈"],
  95: ["Thunderstorm", "⛈"],
  96: ["Thunderstorm with hail", "⛈"],
  99: ["Heavy thunderstorm", "⛈"]
};

function getWeatherInfo(code) {
  return weatherCodes[code] || ["Unknown conditions", "🌡"];
}

// 1. Find city coordinates
async function findCity(name) {
  const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}` +
    `&count=1&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("City search service is unavailable.");
  }

  const data = await response.json();

  if (!data.results || !data.results.length) {
    throw new Error("City not found. Try another city.");
  }

  return data.results[0];
}

// 2. Fetch live weather
async function getWeather(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,uv_index_max` +
    `&forecast_days=5&timezone=auto`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not load the weather forecast.");
  }

  return response.json();
}

// 3. Find a photograph matching the city
async function getCityImage(cityName, country) {
  const query = encodeURIComponent(
    `${cityName} ${country} city skyline landscape`
  );

  const url =
    `https://commons.wikimedia.org/w/api.php?action=query` +
    `&generator=search&gsrsearch=${query}` +
    `&gsrnamespace=6&gsrlimit=15` +
    `&prop=imageinfo&iiprop=url&iiurlwidth=1400` +
    `&format=json&origin=*`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Image search unavailable");
    }

    const data = await response.json();

    const pages = Object.values(data.query?.pages || {});

    const images = pages
      .map(page => ({
        title: page.title || "",
        url: page.imageinfo?.[0]?.thumburl || ""
      }))
      .filter(image =>
        image.url &&
        /\.(jpg|jpeg|png|webp)(\?|$)/i.test(image.url)
      );

    return images[0]?.url || null;

  } catch (error) {
    console.error("City image error:", error);
    return null;
  }
}

// 4. Update hero background
async function updateCityBackground(city, requestId) {
  const hero = document.querySelector(".hero-card");

  const image = await getCityImage(city.name, city.country);

  // Prevent an older search from replacing the latest image
  if (requestId !== searchRequest) return;

  if (image) {
    const background = new Image();

    background.onload = () => {
      if (requestId === searchRequest) {
        hero.style.backgroundImage =
          `linear-gradient(0deg, rgba(5,32,28,.45), rgba(5,32,28,.05)), url("${image}")`;
      }
    };

    background.onerror = () => {
      setFallbackBackground(hero);
    };

    background.src = image;
  } else {
    setFallbackBackground(hero);
  }
}

function setFallbackBackground(hero) {
  hero.style.backgroundImage =
    'linear-gradient(0deg, rgba(5,32,28,.45), transparent), url("https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1400&auto=format&fit=crop&q=85")';
}

// 5. Format date and time
function formatDay(dateString) {
  return new Date(dateString + "T12:00:00").toLocaleDateString(
    "en-US",
    { weekday: "short" }
  );
}

function formatTime(timeString) {
  if (!timeString) return "--:--";

  const time = timeString.split("T")[1];

  if (!time) return "--:--";

  const [hours, minutes] = time.split(":");
  const date = new Date();

  date.setHours(Number(hours), Number(minutes));

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

// 6. Render current weather
function renderCurrent(city, weather) {
  const current = weather.current;
  const daily = weather.daily;

  const [description, icon] = getWeatherInfo(
    current.weather_code
  );

  document.getElementById("location").textContent =
    `${city.name}, ${city.country}`;

  document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

  document.getElementById("temperature").textContent =
    `${Math.round(current.temperature_2m)}°`;

  document.getElementById("condition").textContent = description;

  document.getElementById("weatherIcon").textContent = icon;

  document.getElementById("feelsLike").textContent =
    `Feels like ${Math.round(current.apparent_temperature)}°C`;

  document.getElementById("heroMinMax").textContent =
    `H: ${Math.round(daily.temperature_2m_max[0])}°C | L: ${Math.round(daily.temperature_2m_min[0])}°C`;

  document.getElementById("humidity").textContent =
    `${current.relative_humidity_2m}%`;

  document.getElementById("wind").textContent =
    `${current.wind_speed_10m} km/h`;

  document.getElementById("uv").textContent =
    daily.uv_index_max[0];

  document.getElementById("sunrise").textContent =
    formatTime(daily.sunrise[0]);

  document.getElementById("sunTime").textContent =
    `Sunrise: ${formatTime(daily.sunrise[0])}`;
}

// 7. Render five-day forecast
function renderForecast(weather) {
  const daily = weather.daily;
  const container = document.getElementById("forecast");

  container.innerHTML = "";

  daily.time.forEach((date, index) => {
    const [description, icon] = getWeatherInfo(
      daily.weather_code[index]
    );

    const card = document.createElement("article");
    card.className = "forecast-day";

    const day = document.createElement("p");
    day.className = "day-name";
    day.textContent = formatDay(date);

    const weatherIcon = document.createElement("div");
    weatherIcon.className = "day-icon";
    weatherIcon.textContent = icon;

    const condition = document.createElement("p");
    condition.className = "day-condition";
    condition.textContent = description;

    const temperature = document.createElement("p");
    temperature.className = "day-temp";
    temperature.textContent =
      `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;

    card.append(day, weatherIcon, condition, temperature);
    container.appendChild(card);
  });
}

// 8. Render temperature chart
function renderChart(weather) {
  const daily = weather.daily;

  const context = document.getElementById("weatherChart");

  if (weatherChart) {
    weatherChart.destroy();
  }

  weatherChart = new Chart(context, {
    type: "line",

    data: {
      labels: daily.time.map(formatDay),

      datasets: [
        {
          label: "Maximum",
          data: daily.temperature_2m_max,
          borderColor: "#16865b",
          backgroundColor: "rgba(22,134,91,0.12)",
          fill: true,
          tension: 0.4
        },
        {
          label: "Minimum",
          data: daily.temperature_2m_min,
          borderColor: "#91bfa9",
          fill: false,
          tension: 0.4
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          position: "bottom",
          labels: {
            boxWidth: 8,
            font: { size: 10 }
          }
        }
      },

      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 9 } }
        },

        y: {
          grid: { color: "#edf1ed" },
          ticks: { font: { size: 9 } }
        }
      }
    }
  });
}

// 9. Weather advice
function renderTip(weather) {
  const temperature = weather.current.temperature_2m;
  const humidity = weather.current.relative_humidity_2m;
  const code = weather.current.weather_code;

  let tip =
    "Enjoy your day and keep an eye on changing weather conditions.";

  if ([61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
    tip =
      "Rain is expected. Carry an umbrella and plan outdoor activities carefully.";
  } else if (temperature >= 35) {
    tip =
      "It is very hot. Stay hydrated and avoid prolonged exposure to direct sunlight.";
  } else if (temperature <= 10) {
    tip =
      "It is quite cold. Wear warm clothing when heading outside.";
  } else if (humidity >= 80) {
    tip =
      "Humidity is high. Wear breathable clothing and stay hydrated.";
  }

  document.getElementById("weatherTip").textContent = tip;
}

// 10. Main search function
async function searchWeather(cityName) {
  const name = cityName.trim();

  if (!name) {
    status.textContent = "Please enter a city name.";
    cityInput.focus();
    return;
  }

  const requestId = ++searchRequest;

  searchButton.disabled = true;
  searchButton.textContent = "Loading...";
  status.textContent = "Fetching live weather data...";

  try {
    const city = await findCity(name);
    const weather = await getWeather(
      city.latitude,
      city.longitude
    );

    if (requestId !== searchRequest) return;

    renderCurrent(city, weather);
    renderForecast(weather);
    renderChart(weather);
    renderTip(weather);

    document.getElementById("lastCity").textContent =
      city.name;

    localStorage.setItem("atmos_last_city", city.name);

    status.textContent =
      `Weather successfully updated for ${city.name}.`;

    // Load city-specific photograph
    updateCityBackground(city, requestId);

  } catch (error) {
    if (requestId !== searchRequest) return;

    status.textContent =
      error instanceof TypeError
        ? "Network problem. Check your internet connection and try again."
        : error.message;

  } finally {
    if (requestId === searchRequest) {
      searchButton.disabled = false;
      searchButton.textContent = "Search";
    }
  }
}

// 11. Form event
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

// 12. Restore previous search
const savedCity = localStorage.getItem("atmos_last_city");

if (savedCity) {
  cityInput.value = savedCity;
  searchWeather(savedCity);
}

// Initial background
setFallbackBackground(document.querySelector(".hero-card"));
