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

// AI Response generator (simulated - in production this would call an Edge Function)
const AI_RESPONSES = [
  "I've crafted a 2-day Udupi itinerary! Day 1: Krishna Mutt darshan early morning, then Malpe Beach & St. Mary's Island. Day 2: Kapu Lighthouse and a heavy breakfast at Mitra Samaj. Sound good?",
  "Craving local flavors? You have to try the Neer Dosa with Chicken Gassi in Mangalore, Goli Baje in Karkala, and finish with a Gadbad at Ideal Cafe! Budget: ₹800/day.",
  "The best way to get between Mangalore and Udupi is the frequent Express Buses from Statebank or KSRTC. Costs around ₹60 and takes about an hour!",
  "If you're here during Navaratri, you absolutely cannot miss the Mangaluru Dasara and the legendary Pili Vesha (Tiger Dance) troupes roaming the city.",
  "For a perfect beach day, head to Panambur Beach around 4 PM for beautiful sunset views. Try the surfing activities if you're feeling adventurous!",
  "Moodbidri is a hidden gem for history lovers. The Saavira Kambada Basadi (Thousand Pillar Temple) has incredible Jain architecture from the 15th century.",
];

export function generateAIResponse(input: string): string {
  const lowerInput = input.toLowerCase();

  if (lowerInput.includes('food') || lowerInput.includes('eat') || lowerInput.includes('restaurant')) {
    return "For authentic coastal cuisine, I recommend: Giri Manja's for seafood thali in Mangalore, Mitra Samaj for the best dosas in Udupi, and don't miss the famous Gadbad ice cream at Ideal Cafe! Want directions to any of these?";
  }

  if (lowerInput.includes('temple') || lowerInput.includes('spiritual') || lowerInput.includes('church')) {
    return "The must-visit spiritual spots are: Krishna Temple in Udupi (early morning darshan is special), Kudroli Gokarnanatheshwara Temple in Mangalore, and the ancient Jain Basadis in Moodbidri. Would you like me to plan a temple tour itinerary?";
  }

  if (lowerInput.includes('beach') || lowerInput.includes('swim') || lowerInput.includes('surf')) {
    return "Panambur Beach is great for sunsets and surfing lessons! Tannirbhavi Beach is quieter, perfect for relaxing. For a unique experience, take the ferry from Malpe to St. Mary's Island with stunning volcanic rock formations!";
  }

  if (lowerInput.includes('transport') || lowerInput.includes('bus') || lowerInput.includes('travel')) {
    return "Here are your transport options: Local buses are cheapest (₹10-25), autos for quick trips (₹30+), or use Uber/Ola apps. For scenic routes between cities, KSRTC buses run every 30 minutes. Need help with a specific route?";
  }

  return AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
}
