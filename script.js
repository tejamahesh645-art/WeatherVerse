document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('city_input');
    const searchBtn = document.getElementById('searchBtn');
    const locationBtn = document.getElementById('locationBtn');
    const api_key = "12ebf034687772df05bfcb441a590191";

    const currentWeatherCard = document.querySelector('.weather-left .card');
    const humidityVal = document.getElementById('humidityVal');
    const pressureVal = document.getElementById('pressureVal');
    const visibilityVal = document.getElementById('VisibilityVal');
    const windspeedVal = document.getElementById('windspeedVal');
    const feelsVal = document.getElementById('feelsVal');
    const sunriseCard = document.querySelectorAll('.Highlights .card')[1];
    const fiveDaysForecastCard = document.querySelector('.day-forecast');
    const hourlyForecastCard = document.querySelector('.hourly-forecast');
    const aqiCard = document.querySelectorAll('.Highlights .card')[0];
    const aqiList = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];

    function convertUnixToTime(timestamp, timezoneOffset) {
        const date = new Date((timestamp + timezoneOffset) * 1000);
        return date.toUTCString().match(/\d{2}:\d{2}/)[0];
    }

    function getWeatherdetails(name, lat, lon, country) {
        const FORECAST_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}`;
        const WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}`;
        const AIR_POLLUTION_API_URL = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${api_key}`;

        const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

        // AQI
        fetch(AIR_POLLUTION_API_URL)
        .then(res => {
            if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
            return res.json();
        })
        .then(data => {
            const { co, no, no2, o3, so2, pm2_5, pm10, nh3 } = data.list[0].components;
            aqiCard.innerHTML = `
                <div class="card-head">
                    <p>Air Quality Index</p>
                    <p class="air-index aqi-${data.list[0].main.aqi}">${aqiList[data.list[0].main.aqi - 1]}</p>
                </div>
                <div class="air-indices">
                    <div class="item"><p>PM2.5</p><h2>${pm2_5}</h2></div>
                    <div class="item"><p>PM10</p><h2>${pm10}</h2></div>
                    <div class="item"><p>SO2</p><h2>${so2}</h2></div>
                    <div class="item"><p>CO</p><h2>${co}</h2></div>
                    <div class="item"><p>NO</p><h2>${no}</h2></div>
                    <div class="item"><p>NO2</p><h2>${no2}</h2></div>
                    <div class="item"><p>NH3</p><h2>${nh3}</h2></div>
                    <div class="item"><p>O3</p><h2>${o3}</h2></div>
                </div>`;
        })
        .catch(err => {
            console.error("AQI Fetch Error:", err);
            alert("Failed to fetch Air Quality Index: " + err.message);
        });

        // Current Weather
        fetch(WEATHER_API_URL)
        .then(res => res.json())
        .then(data => {
            const weather = data.weather[0].main.toLowerCase();

document.body.className = "";

if (weather === "clear") {
    document.body.classList.add("clear");
} else if (weather === "clouds") {
    document.body.classList.add("clouds");
} else if (weather === "rain" || weather === "drizzle") {
    document.body.classList.add("rain");
} else if (weather === "thunderstorm") {
    document.body.classList.add("storm");
} else if (weather === "snow") {
    document.body.classList.add("snow");
} else if (weather === "mist" || weather === "fog" || weather === "haze") {
    document.body.classList.add("mist");
}
            
            const date = new Date();
            currentWeatherCard.innerHTML = `
                <div class="current-weather">
                    <div class="details">
                        <p>Now</p>
                        <h2>${(data.main.temp - 273.15).toFixed(1)}°C</h2>
                        <p>${data.weather[0].description}</p>
                    </div>
                    <div class="weather-icon">
                        <img class="gold-cloud" src="https://openweathermap.org/img/wn/02d@2x.png" alt="cloud">
                    </div>
                </div>
                <div class="card-footer">
                    <p><i class="fa fa-calendar"></i> ${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}</p>
                    <p><i class="fa fa-map-marker"></i> ${name}, ${country}</p>
                </div>`;

            let { sunrise, sunset } = data.sys;
            let { timezone, visibility = 0 } = data;
            let { humidity, pressure, feels_like = 0 } = data.main;
            let { speed = 0 } = data.wind || {};

            sunriseCard.innerHTML = `
                <div class="card-head"><p>Sunrise & Sunset</p></div>
                <div class="sunrise-sunset">
                    <div class="item">
                        <div class="icon"><i class="fa-solid fa-sun fa-4x"></i></div>
                        <div><p>Sunrise</p><h2>${convertUnixToTime(sunrise, timezone)}</h2></div>
                    </div>
                    <div class="item">
                        <div class="icon"><i class="fa-regular fa-sun fa-4x"></i></div>
                        <div><p>Sunset</p><h2>${convertUnixToTime(sunset, timezone)}</h2></div>
                    </div>
                </div>`;

            humidityVal.innerHTML = `${humidity}%`;
            pressureVal.innerHTML = `${pressure} hPa`;
            visibilityVal.innerHTML = `${(visibility / 1000).toFixed(1)} km`;
            windspeedVal.innerHTML = `${speed.toFixed(1)} m/s`;
            feelsVal.innerHTML = `${(feels_like - 273.15).toFixed(1)}°C`;
        })
        .catch(() => alert('Failed to fetch current weather'));

        // Forecast
        fetch(FORECAST_API_URL)
        .then(res => res.json())
        .then(data => {
            hourlyForecastCard.innerHTML = '';
            for (let i = 0; i <= 7; i++) {
                let hrForecastDate = new Date(data.list[i].dt_txt);
                let hr = hrForecastDate.getHours();
                let a = hr < 12 ? 'AM' : 'PM';
                if (hr === 0) hr = 12;
                if (hr > 12) hr -= 12;
                hourlyForecastCard.innerHTML += `
                    <div class="card">
                        <p>${hr} ${a}</p>
                        <img src="https://openweathermap.org/img/wn/${data.list[i].weather[0].icon}.png">
                        <p>${(data.list[i].main.temp - 273.15).toFixed(2)}°C</p>
                    </div>`;
            }

            let uniqueForecastDays = [];
            let fiveDaysForecast = data.list.filter(forecast => {
                let forecastDate = new Date(forecast.dt_txt).getDate();
                if (!uniqueForecastDays.includes(forecastDate)) {
                    uniqueForecastDays.push(forecastDate);
                    return true;
                }
                return false;
            });

fiveDaysForecastCard.innerHTML = '';
for (let i = 1; i < fiveDaysForecast.length; i++) {
    let date = new Date(fiveDaysForecast[i].dt_txt);
    fiveDaysForecastCard.innerHTML += `
        <div class="forecast-item">
            <div class="icon-wrapper">
                <img class="gold-cloud" src="https://openweathermap.org/img/wn/02d.png" alt="cloud">
                <span>${(fiveDaysForecast[i].main.temp - 273.15).toFixed(2)}°C</span>
            </div>
            <p>${date.getDate()} ${months[date.getMonth()]}</p>
            <p>${days[date.getDay()]}</p>
        </div>`;
}


        })
        .catch(() => alert('Failed to fetch weather forecast'));
    }

    function getcitycoordinates() {
        const cityName = cityInput.value.trim();
        if (!cityName) return;
        cityInput.value = '';

        const GEOCODING_API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${api_key}`;
        fetch(GEOCODING_API_URL)
        .then(res => res.json())
        .then(data => {
            if (!data.length) {
                alert("City not found");
                return;
            }
            const { name, lat, lon, country } = data[0];
            getWeatherdetails(name, lat, lon, country);
        })
        .catch(() => console.log(`Failed to fetch coordinates of ${cityName}`));
    }

    function getUsercoordinates() {
        navigator.geolocation.getCurrentPosition(position => {
            let { latitude, longitude } = position.coords;
            let REVERSE_GEOCODING_URL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${api_key}`;
            fetch(REVERSE_GEOCODING_URL)
            .then(res => res.json())
            .then(data => {
                let { name, country } = data[0];
                getWeatherdetails(name, latitude, longitude, country);
            })
            .catch(() => alert('Failed to fetch user Coordinates'));
        }, error => {
            if (error.code === error.PERMISSION_DENIED) {
                alert('Geolocation permission denied. Please reset location permission to grant access again.');
            }
        });
    }

    searchBtn.addEventListener('click', getcitycoordinates);
    locationBtn.addEventListener('click', getUsercoordinates);
    cityInput.addEventListener('keyup', e => e.key === 'Enter' && getcitycoordinates());
    window.addEventListener('load', getUsercoordinates);
});