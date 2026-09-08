

export const DEFAULT_CENTER = { lat: 7.8731, lng: 80.7718 };

export function getValidPlaces(places = []) {
  if (!Array.isArray(places)) return [];

  return places
    .map((p, index) => ({
      id: p.id || index + 1,
      name: p.name || 'Unknown Location',
      details: p.details || '',
      img: p.image_url || p.imageUrl || 'https://images.unsplash.com/photo-1588598198321-993466181f62?w=100&q=80',
      dist: p.dist || '-- km',
      time: p.time || '--',
      lat: p.lat !== undefined && p.lat !== null ? Number(p.lat) : null,
      lng: p.lng !== undefined && p.lng !== null ? Number(p.lng) : null,
    }))
    .filter((p) => p.lat !== null && p.lng !== null && !isNaN(p.lat) && !isNaN(p.lng));
}


export function getMapCenter(validPlaces = []) {
  if (validPlaces.length > 0) {
    const avgLat = validPlaces.reduce((sum, p) => sum + p.lat, 0) / validPlaces.length;
    const avgLng = validPlaces.reduce((sum, p) => sum + p.lng, 0) / validPlaces.length;
    return { lat: avgLat, lng: avgLng };
  }
  return DEFAULT_CENTER;
}