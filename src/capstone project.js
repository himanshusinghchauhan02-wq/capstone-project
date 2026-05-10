import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const API_KEY = "ff67bc23eef4c4142b331f7ceeec1153";

export default function App() {
  const [city, setCity] = useState("Delhi");
  const [airData, setAirData] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchAirQuality(city);
  }, []);

  const fetchAirQuality = async (cityName) => {
    try {
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`,
      );

      const geoData = await geoRes.json();

      if (!geoData.length) {
        alert("City not found");
        return;
      }

      const { lat, lon } = geoData[0];

      const airRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`,
      );

      const airJson = await airRes.json();

      const data = airJson.list[0];

      const formattedData = {
        aqi: data.main.aqi,
        pm2_5: data.components.pm2_5,
        pm10: data.components.pm10,
        co: data.components.co,
        no2: data.components.no2,
        so2: data.components.so2,
        time: new Date().toLocaleTimeString(),
      };

      setAirData(formattedData);

      setHistory((prev) => [...prev.slice(-6), formattedData]);
    } catch (error) {
      console.error(error);
    }
  };

  const getAQIText = (aqi) => {
    switch (aqi) {
      case 1:
        return "Good 😊";
      case 2:
        return "Fair 🙂";
      case 3:
        return "Moderate 😐";
      case 4:
        return "Poor 😷";
      case 5:
        return "Very Poor ☠️";
      default:
        return "Unknown";
    }
  };

  const getAQIColor = (aqi) => {
    switch (aqi) {
      case 1:
        return "#2ecc71";
      case 2:
        return "#f1c40f";
      case 3:
        return "#e67e22";
      case 4:
        return "#e74c3c";
      case 5:
        return "#8e44ad";
      default:
        return "#3498db";
    }
  };

  const cardStyle = {
    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(10px)",
    borderRadius: "15px",
    padding: "20px",
    color: "white",
    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "30px",
        fontFamily: "Poppins, sans-serif",
        background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: "white",
          marginBottom: "10px",
        }}
      >
        🌍 Air Quality Dashboard
      </h1>

      <p
        style={{
          textAlign: "center",
          color: "#dfe6e9",
          marginBottom: "30px",
        }}
      >
        Real-Time Pollution Monitoring System
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "30px",
          gap: "10px",
        }}
      >
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          style={{
            padding: "12px",
            width: "250px",
            borderRadius: "10px",
            border: "none",
            outline: "none",
            fontSize: "16px",
          }}
        />

        <button
          onClick={() => fetchAirQuality(city)}
          style={{
            padding: "12px 20px",
            border: "none",
            borderRadius: "10px",
            background: "#00cec9",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "15px",
          }}
        >
          Search
        </button>
      </div>

      {airData && (
        <>
          <div
            style={{
              ...cardStyle,
              marginBottom: "25px",
              textAlign: "center",
            }}
          >
            <h2>{city}</h2>

            <h1
              style={{
                color: getAQIColor(airData.aqi),
                fontSize: "50px",
                margin: "10px 0",
              }}
            >
              AQI {airData.aqi}
            </h1>

            <h3>{getAQIText(airData.aqi)}</h3>

            <p>
              Updated: {new Date().toLocaleDateString()} |{" "}
              {new Date().toLocaleTimeString()}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "20px",
              marginBottom: "30px",
            }}
          >
            <div style={cardStyle}>
              <h3>PM2.5</h3>
              <h2>{airData.pm2_5}</h2>
            </div>

            <div style={cardStyle}>
              <h3>PM10</h3>
              <h2>{airData.pm10}</h2>
            </div>

            <div style={cardStyle}>
              <h3>CO</h3>
              <h2>{airData.co}</h2>
            </div>

            <div style={cardStyle}>
              <h3>NO₂</h3>
              <h2>{airData.no2}</h2>
            </div>

            <div style={cardStyle}>
              <h3>SO₂</h3>
              <h2>{airData.so2}</h2>
            </div>
          </div>

          <div style={cardStyle}>
            <h2 style={{ marginBottom: "20px" }}>📈 AQI Trend Analysis</h2>

            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00cec9" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#00cec9" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />

                <XAxis dataKey="time" stroke="#fff" />

                <YAxis stroke="#fff" />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="aqi"
                  stroke="#00cec9"
                  fillOpacity={1}
                  fill="url(#colorAqi)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
