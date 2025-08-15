// index.jsx
const { execSync } = require("child_process");
const path = require("path");
const { OPENWEATHER_KEY, LOCATION, SHOW_COUNTDOWN, MAPS_URL } = require("./config.js");

// Helpers
const fmtHM = (d) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const daysUntil = (eventDate) => {
  const now = new Date();
  const diff = new Date(eventDate).setHours(0,0,0,0) - now.setHours(0,0,0,0);
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

// Fetch calendar events
const fetchCalendarEvents = () => {
  try {
    const scriptPath = path.join(__dirname, "calendar.applescript");
    const raw = execSync(`osascript "${scriptPath}"`).toString();
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error fetching calendar events:", e);
    return [];
  }
};

// Fetch Ottawa weather
const fetchWeather = async () => {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${LOCATION.lat}&lon=${LOCATION.lon}&appid=${OPENWEATHER_KEY}&units=metric`
    );
    return await res.json();
  } catch (e) {
    console.error("Error fetching weather:", e);
    return null;
  }
};

// Select background PNG based on time and weather
const selectBackground = (weather) => {
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour > 18;
  if (isNight && weather && weather.weather[0].main.toLowerCase().includes("rain")) {
    return "night_rain.png";
  }
  return isNight ? "night_clear.png" : "day_clear.png";
};

// Calendar UI HTML generator (safe default for events)
const generateCalendarHTML = (events = []) => {
  const today = new Date().getDate();
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  let html = '<div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); display:flex; flex-wrap:wrap; justify-content:center; width:500px;">';
  for (let d = 1; d <= daysInMonth; d++) {
    const eventToday = events.find(ev => new Date(ev.date).getDate() === d);
    html += `<div style="width:40px; height:40px; margin:4px; position:relative; display:inline-block; text-align:center; color:white; font-weight:bold; font-size:16px; font-family:Persona, sans-serif;">${d}`;
    if (d === today) {
      html += `<img src="assets/knife.png" style="position:absolute; top:-15px; left:10px; width:20px; height:20px;" />`;
    }
    if (eventToday && !eventToday.birthday) {
      html += `<img src="assets/calling_card.png" style="position:absolute; bottom:-10px; left:10px; width:24px; height:24px;" />`;
    }
    if (eventToday && eventToday.birthday) {
      html += `<img src="assets/cake.png" style="position:absolute; bottom:-10px; left:10px; width:24px; height:24px;" />`;
    }
    html += `</div>`;
  }
  html += '</div>';
  return html;
};

// Main command
export const command = async () => {
  const events = fetchCalendarEvents();
  const weather = await fetchWeather();
  const bgImage = selectBackground(weather);
  const nextEvent = events.length ? events[0] : null;
  return { events, nextEvent, bgImage };
};

export const refreshFrequency = 60000; // refresh every minute

export const render = ({ events = [], nextEvent, bgImage }) => {
  return `
    <div style="width:100vw; height:100vh; position:fixed; top:0; left:0;">
      <img src="assets/${bgImage}" alt="Background" style="width:100%; height:100%; object-fit:cover; transition:opacity 1s ease-in-out; position:absolute; top:0; left:0; z-index:-1;" />
      
      ${generateCalendarHTML(events)}
      
      ${SHOW_COUNTDOWN && nextEvent ? `
        <div style="position:absolute; top:20px; right:20px; color:white; text-shadow:0 0 5px black;">
          Next: ${nextEvent.title} · ${fmtHM(new Date(nextEvent.date))} · in ${daysUntil(nextEvent.date)} days
        </div>
      ` : ''}
      
      <a href="${MAPS_URL}" target="_blank" style="position:absolute; top:20px; left:20px; color:white; text-shadow:0 0 5px black; text-decoration:none; font-weight:bold;">
        🗺️ Metaverse Navigator
      </a>
    </div>
  `;
};

export const className = { fontFamily: "sans-serif" };
