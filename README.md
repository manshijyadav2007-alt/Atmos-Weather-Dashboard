

# 🌤 Atmos — Live Weather Dashboard

Atmos is a modern, responsive weather dashboard that provides real-time weather information and five-day forecasts for cities around the world.

It combines live weather data with beautiful city photography to create an interactive weather experience.

## ✨ Features

- **City Search:** Search for cities worldwide.
- **Live Weather:** View current temperature and weather conditions.
- **Dynamic City Backgrounds:** Displays location-related photographs.
- **Five-Day Forecast:** View upcoming daily weather conditions and temperature ranges.
- **Weather Highlights:** Displays humidity, wind speed, UV index and sunrise time.
- **Temperature Chart:** Visualizes daily maximum and minimum temperatures.
- **Weather Insights:** Provides simple weather-based suggestions.
- **Search History:** Remembers the last searched city using LocalStorage.
- **Responsive Design:** Works across desktop, tablet and mobile devices.
- **Error Handling:** Displays friendly messages for empty searches, unavailable cities and network problems.

## 🛠 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Application functionality |
| Fetch API | Retrieving live weather data |
| Async/Await | Handling asynchronous requests |
| Open-Meteo API | Weather and geocoding data |
| Wikimedia Commons API | City photographs |
| Chart.js | Temperature visualization |
| LocalStorage | Remembering previous searches |
| Google Fonts | Plus Jakarta Sans typography |

## 🌍 APIs Used

**1. Open-Meteo Geocoding API**

Converts searched city names into geographic coordinates.

https://geocoding-api.open-meteo.com/

**2. Open-Meteo Forecast API**

Provides current weather conditions and five-day forecasts.

https://open-meteo.com/en/docs

**3. Wikimedia Commons API**

Retrieves photographs related to searched locations.

https://www.mediawiki.org/wiki/API:Main_page

## 🚀 Getting Started

### Prerequisites

- Visual Studio Code
- Web browser
- Internet connection
- Live Server extension (recommended)

### Installation

1. Clone this repository:

   ```bash
   git clone https://github.com/manshijyadav2007-alt/Atmos-Weather-Dashboard.git
   ```

2. Navigate to the project folder:

   ```bash
   cd Atmos-Weather-Dashboard
   ```

3. Open the folder in Visual Studio Code.

4. Run `index.html` using Live Server.

5. Search for a city to view its weather information.

## 📁 Project Structure

```text
Atmos-Weather-Dashboard/
│
├── index.html
├── style.css
├── app.js
└── README.md
```

## ⚠️ Error Handling

Atmos handles different situations to provide a reliable user experience:

- **Empty input:** Prompts users to enter a city name.
- **Unknown city:** Displays a city-not-found message.
- **API errors:** Checks HTTP response status before processing JSON.
- **Network errors:** Displays a message asking users to check their connection.
- **Loading state:** Disables the search button while weather data is being fetched.
- **Image loading errors:** Uses a fallback landscape image if a city photograph cannot be retrieved.

The application uses `textContent` when displaying user-facing text to avoid interpreting it as HTML.

## 💾 Data Storage

The last searched city is stored using browser LocalStorage.

No account or API key is required.

## 🔮 Future Improvements

- Hourly weather forecast
- Automatic location detection
- Weather alerts and notifications
- Save multiple favourite cities
- Weather map integration
- Improved city landmark image matching

## 👩‍💻 Author

Developed as part of the InternCircle Full Stack Web Development Internship — Project 04.

## 📄 License

This project is created for educational and portfolio purposes.

