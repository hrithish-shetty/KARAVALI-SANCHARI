// Utility functions for maps and external services

export function openGoogleMaps(location: string, latitude?: number, longitude?: number) {
  if (latitude && longitude) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`, '_blank');
  } else {
    const encodedLocation = encodeURIComponent(location + ', Coastal Karnataka, India');
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedLocation}`, '_blank');
  }
}

export function openGoogleMapsDirections(origin: string, destination: string) {
  const encodedOrigin = encodeURIComponent(origin + ', Karnataka, India');
  const encodedDest = encodeURIComponent(destination + ', Karnataka, India');
  window.open(`https://www.google.com/maps/dir/?api=1&origin=${encodedOrigin}&destination=${encodedDest}`, '_blank');
}

export function openStreetView(latitude: number, longitude: number) {
  window.open(`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${latitude},${longitude}`, '_blank');
}

export function openBookingSite(url: string | null | undefined) {
  if (url) {
    window.open(url, '_blank');
  }
}

export function makePhoneCall(phone: string | null | undefined) {
  if (phone) {
    window.open(`tel:${phone}`, '_self');
  }
}

export function sendEmergencySMS(message: string = 'Emergency! I need help. This is my current location.') {
  // Try to open SMS with location
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const googleMapsUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
        const fullMessage = `${message} My location: ${googleMapsUrl}`;
        window.open(`sms:?body=${encodeURIComponent(fullMessage)}`, '_self');
      },
      () => {
        window.open(`sms:?body=${encodeURIComponent(message)}`, '_self');
      }
    );
  } else {
    window.open(`sms:?body=${encodeURIComponent(message)}`, '_self');
  }
}

export function getCurrentLocation(): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      () => resolve(null)
    );
  });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

export function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export { generateAIResponse, askNammaAI } from './aiPlanner';
