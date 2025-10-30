function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  return Math.sqrt(dLat * dLat + dLon * dLon) * 111.32;
}

export function calculateSpeedKmH(currentIndex, routeData) {
  if (currentIndex === 0 || routeData.length <= 1) return "0.00";
  const curr = routeData[currentIndex];
  const prev = routeData[currentIndex - 1];
  if (!prev || !curr) return "0.00";
  const dist = calculateDistanceKm(prev.lat, prev.lng, curr.lat, curr.lng);
  const timeDelta = new Date(curr.timestamp) - new Date(prev.timestamp);
  const hrs = timeDelta / (1000 * 60 * 60);
  return (dist / hrs).toFixed(2);
}
