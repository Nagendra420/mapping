import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polyline, Marker } from "react-leaflet";
import L from "leaflet";
import { calculateSpeedKmH } from "./utils";
import "leaflet/dist/leaflet.css";

const INITIAL_CENTER = [17.385044, 78.486671];

const vehicleIcon = L.divIcon({
  className: "text-2xl",
  html: '<span class="text-red-600">🚗</span>',
  iconSize: [24, 24],
});

function VehicleMap() {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef(null);

  // Fetch route data
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/dummy-route.json");
        const data = await res.json();
        setRouteData(
          data.map((p) => ({
            lat: p.latitude,
            lng: p.longitude,
            timestamp: p.timestamp,
          }))
        );
      } catch (err) {
        console.error("Error loading route:", err);
      }
    };
    loadData();
  }, []);

  // Simulation logic
  useEffect(() => {
    if (isPlaying && routeData.length > 0 && currentIndex < routeData.length - 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((i) => i + 1);
      }, 2000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, currentIndex, routeData]);

  if (!routeData.length) return <div>Loading map data...</div>;

  const currentPosition = routeData[currentIndex];
  const traveledRoute = routeData.slice(0, currentIndex + 1);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const resetSimulation = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  return (
    <div className="h-screen w-full relative">
      <MapContainer center={INITIAL_CENTER} zoom={15} scrollWheelZoom={true} className="h-full w-full z-0">
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Planned route (gray) */}
        <Polyline pathOptions={{ color: "gray", weight: 3, opacity: 0.5 }}
          positions={routeData.map((p) => [p.lat, p.lng])} />

        {/* Traveled route (red) */}
        <Polyline pathOptions={{ color: "red", weight: 5, opacity: 0.8 }}
          positions={traveledRoute.map((p) => [p.lat, p.lng])} />

        {/* Vehicle marker */}
        <Marker position={[currentPosition.lat, currentPosition.lng]} icon={vehicleIcon} />
      </MapContainer>

      {/* Controls */}
      <div className="absolute top-4 right-4 z-[1000] p-4 bg-white shadow-xl rounded-lg w-full max-w-xs">
        <h2 className="text-lg font-bold mb-3">Vehicle Status</h2>
        <p className="text-sm">
          <b>Coordinates:</b> {currentPosition.lat.toFixed(6)}, {currentPosition.lng.toFixed(6)}
        </p>
        <p className="text-sm">
          <b>Timestamp:</b>{" "}
          {currentPosition.timestamp
            ? new Date(currentPosition.timestamp).toLocaleTimeString()
            : "N/A"}
        </p>
        <p className="text-sm">
          <b>Speed:</b> {calculateSpeedKmH(currentIndex, routeData)} km/h
        </p>

        <div className="mt-4 flex gap-2">
          <button
            onClick={togglePlay}
            className={`flex-1 px-4 py-2 text-white font-semibold rounded-lg ${
              isPlaying ? "bg-red-500" : "bg-green-500"
            }`}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            onClick={resetSimulation}
            className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

export default VehicleMap;
