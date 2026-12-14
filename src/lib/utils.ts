// Utility functions for maps and external services

const EXACT_PLACE_QUERIES: Record<string, string> = {
  // Cities
  'mangalore': 'Mangaluru, Karnataka, India',
  'udupi': 'Udupi, Karnataka, India',
  'moodbidri': 'Moodabidri, Karnataka, India',
  'karkala': 'Karkala, Karnataka, India',

  // Trending Experiences
  'panambur beach sunset & surfing': 'Panambur Beach, Mangaluru, Karnataka, India',
  'krishna mutt darshan': 'Udupi Sri Krishna Matha, Car Street, Udupi, Karnataka, India',
  'saavira kambada basadi walk': 'Saavira Kambada Basadi, Moodabidri, Karnataka, India',
  'gomateshwara hill climb': 'Gomateshwara Statue, Karkala, Karnataka, India',
  'pili vesha (tiger dance)': 'Kudroli Sri Gokarnanatheshwara Temple, Mangaluru, Karnataka, India',
  'pili vesha (tiger dance) workshop': 'Kudroli Sri Gokarnanatheshwara Temple, Mangaluru, Karnataka, India',
  'malpe to st. marys island ferry': "St. Mary's Island, Malpe, Udupi, Karnataka, India",

  // Explore Destinations
  'panambur beach': 'Panambur Beach, Mangaluru, Karnataka, India',
  'surfing at sasihithlu & mulki': 'Sasihithlu Beach, Mulki, Karnataka, India',
  'mangrove & backwater kayaking': 'Kemmannu Hanging Bridge, Udupi, Karnataka, India',
  'konajekallu': 'Konaje Kallu, Moodabidri, Karnataka, India',
  'island hopping & sea walks at malpe': "St. Mary's Island, Malpe, Udupi, Karnataka, India",
  'eco-beach lounging at padubidri': 'Padubidri End Point Beach, Padubidri, Karnataka, India',
  'kapu beach & lighthouse': 'Kaup Lighthouse, Kaup, Karnataka, India',
  'parpale mountain (sunset point)': 'Parpale Gudda, Nitte, Karkala, Karnataka, India',
  'parapaadi arbi falls': 'Arbi Falls, Nitte, Karkala, Karnataka, India',
  'yakshagana': 'Udupi Sri Krishna Matha, Udupi, Karnataka, India',
  'kambala buffalo race': 'Moodabidri, Karnataka, India',
  'bhoota kola': 'Mangaluru, Karnataka, India',
  'saavira kambada basadi': 'Saavira Kambada Basadi, Moodabidri, Karnataka, India',
  'gomateshwara statue': 'Gomateshwara Statue, Karkala, Karnataka, India',
  'kadri manjunatha temple': 'Kadri Sri Manjunatha Temple, Mangaluru, Karnataka, India',
  'sultan bathery': 'Sultan Bathery, Boloor, Mangaluru, Karnataka, India',
  'chowter palace': 'Chowtara Aramane, Moodabidri, Karnataka, India',
  'chaturmukha basadi': 'Chaturmukha Basadi, Karkala, Karnataka, India',
  'milagres church': 'Our Lady of Miracles Church, Milagres, Mangaluru, Karnataka, India',
  'hasta shilpa heritage village': 'Hasta Shilpa Heritage Village, Manipal, Karnataka, India',

  // Restaurants & Stays
  'giri manjas': 'Giri Manja Restaurant, Bunder, Mangaluru, Karnataka, India',
  'mitra samaj': 'Hotel Mitra Samaj, Car Street, Udupi, Karnataka, India',
  'ideal ice cream': 'Pabbas Ideal Cafe, Lalbagh, Mangaluru, Karnataka, India',
  'machali': 'Machali Restaurant, Kodialbail, Mangaluru, Karnataka, India',
  'vivanta mangalore (taj gateway)': 'Vivanta Mangalore, Old Port Road, Mangaluru, Karnataka, India',
  'taj gateway': 'Vivanta Mangalore, Old Port Road, Mangaluru, Karnataka, India',
  'hotel deepa comforts': 'Hotel Deepa Comforts, M.G. Road, Mangaluru, Karnataka, India',
  'zostel mangalore': 'Zostel Mangalore, Light House Hill Road, Mangaluru, Karnataka, India',
  'udupi sri krishna temple guest house': 'Udupi Sri Krishna Matha, Car Street, Udupi, Karnataka, India',
  'paradise lagoon beach resort': 'Paradise Lagoon, Kemmannu, Malpe, Udupi, Karnataka, India',
  'soans holiday plantation resort': 'Soans Farm, Moodabidri, Karnataka, India',
};

export function resolveExactPlaceQuery(location: string): string {
  const trimmed = location.trim();
  if (!trimmed) return 'Coastal Karnataka, India';

  const fullKey = trimmed.toLowerCase();
  if (EXACT_PLACE_QUERIES[fullKey]) {
    return EXACT_PLACE_QUERIES[fullKey];
  }

  const baseName = trimmed.split(',')[0].trim().toLowerCase();
  if (EXACT_PLACE_QUERIES[baseName]) {
    return EXACT_PLACE_QUERIES[baseName];
  }

  if (/karnataka|india/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}, Coastal Karnataka, India`;
}

export function getGoogleMapsEmbedUrl(location: string, latitude?: number, longitude?: number): string {
  const query = location.trim()
    ? resolveExactPlaceQuery(location)
    : latitude && longitude
      ? `${latitude},${longitude}`
      : 'Coastal Karnataka, India';
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}

export function openGoogleMaps(location: string, latitude?: number, longitude?: number) {
  if (location.trim()) {
    const exactQuery = resolveExactPlaceQuery(location);
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(exactQuery)}`,
      '_blank'
    );
  } else if (latitude && longitude) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`, '_blank');
  } else {
    window.open('https://www.google.com/maps/search/?api=1&query=Coastal+Karnataka%2C+India', '_blank');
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
