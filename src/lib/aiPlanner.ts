import { exploreData } from '../data/exploreData';
import {
  FALLBACK_CITIES,
  FALLBACK_EVENTS,
  FALLBACK_LANGUAGE_TIPS,
  FALLBACK_RESTAURANTS,
  FALLBACK_STUDENT_DEALS,
  FALLBACK_TRANSPORT_OPTIONS,
  FALLBACK_TRANSPORT_ROUTES,
} from '../data/fallbackData';

export type SupportedCity = 'Mangalore' | 'Udupi' | 'Moodbidri' | 'Karkala';

interface CityGuide {
  food: string[];
  stays: string[];
  day1: string[];
  day2: string[];
  busTip: string;
}

const CITY_ALIASES: Record<SupportedCity, string[]> = {
  Mangalore: ['mangalore', 'mangaluru', 'panambur', 'surathkal', 'hampankatta', 'kadri', 'sasihithlu', 'mulki', 'milagres', 'sultan bathery'],
  Udupi: ['udupi', 'malpe', 'manipal', 'st. mary', 'st mary', 'krishna mutt', 'krishna temple', 'kapu', 'kaup', 'padubidri', 'kemmannu'],
  Moodbidri: ['moodbidri', 'moodbidre', 'moodabidri', 'basadi', 'saavira kambada', 'konajekallu', 'chowter'],
  Karkala: ['karkala', 'gomateshwara', 'bahubali', 'chaturmukha', 'parpale', 'parapaadi', 'arbi falls', 'nitte'],
};

const CITY_GUIDES: Record<SupportedCity, CityGuide> = {
  Mangalore: {
    food: [
      'Giri Manjas (Bunder) — Authentic Coastal Seafood & Fish Thali',
      'Machali — Famous Anjal Fry & Seafood Meals',
      'Ideal Ice Cream (Hampankatta) — Iconic Gadbad Ice Cream',
      'Hotel Swadisht (Hampankatta) & Nosh Restro Cafe (Bendoorwell)',
      'Must-try dishes: Neer Dosa with Chicken Gassi, Kori Rotti, Goli Baje, Mangalore Buns',
    ],
    stays: [
      'Zostel Mangalore (Light House Hill) — Hostel, ₹550–₹1,200/night (Student Friendly)',
      'Hotel Srinivas (K.S. Rao Road) — Budget, ₹1,100–₹1,800/night',
      'Hotel Deepa Comforts (M.G. Road) — Mid-Range, ₹2,400–₹3,800/night',
      'The Ocean Pearl (Kodialbail) — Boutique, ₹3,500–₹5,800/night',
      'Vivanta Mangalore (Old Port Road) — Luxury, ₹5,200–₹9,500/night',
    ],
    day1: [
      'Morning (8:30 AM): Kadri Manjunatha Temple & Milagres Church heritage visit.',
      'Lunch (1:00 PM): Seafood Thali at Giri Manjas or Machali, followed by Gadbad at Ideal Ice Cream.',
      'Afternoon (3:30 PM): Historic Sultan Bathery watchtower.',
      'Evening (5:00 PM): Sunset & surfing at Panambur Beach (or surfing at Sasihithlu/Mulki).',
    ],
    day2: [
      'Morning: Breakfast with Mangalore Buns & Neer Dosa, then local shopping in Hampankatta.',
      'Afternoon: Day excursion to Moodbidri (Saavira Kambada Basadi, ~45m by bus, ₹35–60) or Padubidri Blue Flag Beach.',
      'Evening: Local snacks (Goli Baje) and coastal dinner.',
    ],
    busTip: 'Local city buses cost ₹10–25 and autos start at ₹30+. KSRTC/Private buses from Statebank connect to Udupi (₹45–80, ~50–60m), Moodbidri (₹35–60, ~40–45m), and Karkala (₹45–75, ~55–60m).',
  },
  Udupi: {
    food: [
      'Mitra Samaj (Car Street) — Classic Udupi Breakfast & Goli Baje',
      'Hotel Woodlands (Near Krishna Matha) — Traditional Udupi Tiffin & Masala Dosa',
      'Hotel Gokul Krishna & Kediyoor (Car Street) — Tiffin & Bakery',
      'Swadisht Coastal Diner (Bannanje) — Seafood & Multi-cuisine',
    ],
    stays: [
      'Udupi Sri Krishna Temple Guest House (Car Street) — Pilgrim Stay, ₹350–₹750/night',
      'Hotel Kediyoor / Sai Suraj — Budget/Mid-Range, ₹800–₹2,800/night',
      'Paradise Lagoon Beach Resort (Near Malpe) — Resort, ₹3,600–₹6,500/night',
      'Country Inn & Suites by Radisson (Manipal–Udupi Hwy) — Luxury, ₹4,200–₹7,800/night',
    ],
    day1: [
      'Morning (7:30 AM): Early Darshan at Sri Krishna Matha (modest temple attire recommended).',
      'Breakfast (9:00 AM): Masala Dosa & filter coffee at Mitra Samaj or Hotel Woodlands.',
      'Late Morning (10:30 AM): Malpe Harbor ferry to St. Mary’s Island (₹300–400 return, ~30m boat ride; Oct–Feb has calm seas).',
      'Evening (5:00 PM): Sunset at Kapu Beach & Lighthouse (or Padubidri Blue Flag Beach).',
    ],
    day2: [
      'Morning: Mangrove & Backwater Kayaking near Kemmannu / Shambhavi.',
      'Afternoon: Hasta Shilpa Heritage Village in Manipal (restored traditional mansions & artefacts).',
      'Evening: Car Street stroll and classic Udupi vegetarian meals.',
    ],
    busTip: 'Local buses from Udupi Bus Stand reach Malpe Beach in ~20m (₹15–20). Buses to Mangalore take ~50–60m (₹45–80) and to Karkala ~35m (₹35–50).',
  },
  Moodbidri: {
    food: [
      'Arihanth Ahaar Veg (Basadi Road) — Pure Vegetarian Jain Satvik Meals',
      'Hotel Sagar Ratna (Main Road) — South Indian Thali',
      'Hotel Omkar Family Restaurant (Gandhinagara) — Coastal Crab & Prawn Gassi',
      'Grub Monkeys Retro Diner (Alvas Campus Road) — Burgers & Street Food',
    ],
    stays: [
      'Dharamshala (Near Saavira Kambada Basadi) — Pilgrim Stay, ₹200–₹400/night',
      'Hotel Kadamba Heritage / Sanman — Mid-Range, ₹1,500–₹2,600/night',
      'Soans Holiday Plantation Resort (National Highway) — Eco Resort, ₹2,200–₹3,900/night',
    ],
    day1: [
      'Morning (9:00 AM): Saavira Kambada Basadi (Thousand Pillar Jain Temple built in 1430) — allow 1.5–2 hours for the intricate stone pillars.',
      'Late Morning (11:15 AM): Chowter Palace to see traditional Tulunadu wooden architecture.',
      'Lunch (1:00 PM): Pure veg meals at Arihanth Ahaar Veg or coastal seafood at Hotel Omkar.',
      'Afternoon (3:30 PM): Trek up Konajekallu monolithic rock peak for panoramic sunset views (or visit Soans Farm).',
    ],
    day2: [
      'Morning: Continue to nearby Karkala (~25m by bus, ₹25–35) to visit Gomateshwara Statue & Chaturmukha Basadi.',
      'Afternoon: Relax at Parapaadi Arbi Falls and catch sunset from Parpale Mountain.',
    ],
    busTip: 'From Mangalore Statebank: Private/KSRTC buses run every 30–45 min (40–45m, ₹35–60). From Karkala: buses run every 30 min (25m, ₹25–35).',
  },
  Karkala: {
    food: [
      'Hotel Vikas Lunch Home (Main Market) — Coastal Seafood & Authentic Fish Thali',
      'Hotel Prakash (Near Gomateshwara Circle) — Goli Baje & Evening Snacks',
      'Hotel Sagar Ratna (Sanoor) — Pure Vegetarian South Indian Meals',
      'Zorko Cafe Bistro (College Road) — Burgers, Shakes & Cafe Bites',
    ],
    stays: [
      'Pilgrim Guest House (Near Gomateshwara) — Pilgrim Stay, ₹250–₹500/night',
      'Hotel Prakash Heritage (Gomateshwara Hill Road) — Heritage, ₹1,400–₹2,500/night',
      'Nitte Valley Hill View Retreat (Nitte Campus Road) — Retreat, ₹1,800–₹3,200/night',
    ],
    day1: [
      'Morning (8:30 AM): Climb the rocky hill to see the 42-foot monolithic Gomateshwara (Bahubali) Statue.',
      'Late Morning (10:30 AM): Visit Chaturmukha Basadi, the symmetrical 1586 AD granite Jain temple.',
      'Lunch (1:00 PM): Authentic Fish Thali at Hotel Vikas Lunch Home or Pure Veg meals at Sagar Ratna.',
      'Afternoon (3:30 PM): Visit Parapaadi Arbi Falls (seasonal) near Nitte.',
      'Evening (5:15 PM): Sunset views over Karkala from Parpale Mountain (Sunset Point).',
    ],
    day2: [
      'Morning: Quick bus ride to Moodbidri (~25m, ₹25–35) for Saavira Kambada Basadi & Chowter Palace.',
      'Afternoon: Konajekallu rock trek before heading back.',
    ],
    busTip: 'Cheap buses to Karkala: from Moodbidri ₹25–35 (~25m), from Udupi ₹35–50 (~35m), and from Mangalore ₹45–75 (~55–60m).',
  },
};

export function detectCity(text: string): SupportedCity | null {
  const lower = text.toLowerCase();
  for (const [city, keywords] of Object.entries(CITY_ALIASES) as [SupportedCity, string[]][]) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return city;
    }
  }
  return null;
}

export function detectDays(text: string): number {
  const lower = text.toLowerCase();
  if (/\b(3|three)\s*-?\s*days?\b/.test(lower)) return 3;
  if (/\b(2|two)\s*-?\s*days?\b|\bweekend\b/.test(lower)) return 2;
  if (/\b(1|one)\s*-?\s*days?\b|\bday\s*trip\b|\btoday\b/.test(lower)) return 1;
  return 1;
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function findMatchingDestination(lower: string) {
  return exploreData.find((place) => {
    const nameLower = place.name.toLowerCase();
    const keywords = nameLower
      .replace(/[()&]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 4 && !['beach', 'palace', 'church', 'falls', 'sunset', 'point', 'mountain', 'temple', 'statue'].includes(w));
    return lower.includes(nameLower) || keywords.some((kw) => lower.includes(kw));
  });
}

function formatRoutesResponse(lower: string, targetCity: SupportedCity | null): string {
  const mentionsCheap = hasAny(lower, ['cheap', 'budget', 'affordable', 'cost', 'fare', 'price', 'ticket', 'money']);
  const mentionedCities = (Object.keys(CITY_ALIASES) as SupportedCity[]).filter((c) =>
    CITY_ALIASES[c].some((kw) => lower.includes(kw))
  );

  let matchedRoutes = FALLBACK_TRANSPORT_ROUTES;
  if (mentionedCities.length >= 2) {
    matchedRoutes = FALLBACK_TRANSPORT_ROUTES.filter(
      (r) =>
        mentionedCities.some((c) => r.origin.toLowerCase().includes(c.toLowerCase())) &&
        mentionedCities.some((c) => r.destination.toLowerCase().includes(c.toLowerCase()))
    );
  } else if (targetCity) {
    matchedRoutes = FALLBACK_TRANSPORT_ROUTES.filter(
      (r) =>
        r.origin.toLowerCase().includes(targetCity.toLowerCase()) ||
        r.destination.toLowerCase().includes(targetCity.toLowerCase())
    );
  }

  if (matchedRoutes.length === 0 && targetCity) {
    return `Transport Guide for ${targetCity}:\n${CITY_GUIDES[targetCity].busTip}`;
  }

  const sortedRoutes = mentionsCheap
    ? [...matchedRoutes].sort((a, b) => a.cost_min - b.cost_min)
    : matchedRoutes;

  const lines = sortedRoutes.slice(0, 5).map(
    (r) =>
      `• ${r.origin} → ${r.destination} (${r.transport_type}): ₹${r.cost_min}–₹${r.cost_max}, ~${r.duration_minutes}m (${r.frequency}, ${r.operating_hours})`
  );

  const tips = [
    mentionsCheap ? 'Tip: Private & KSRTC buses are the cheapest options. Students can use a KSRTC Student Pass for even lower fares.' : '',
    targetCity ? CITY_GUIDES[targetCity].busTip : '',
  ]
    .filter(Boolean)
    .join('\n');

  const optionsSummary =
    matchedRoutes.length === FALLBACK_TRANSPORT_ROUTES.length
      ? `\n\nLocal options: ${FALLBACK_TRANSPORT_OPTIONS.map((o) => `${o.name} (${o.price_range})`).join(', ')}.`
      : '';

  return `Transport & Routes${targetCity ? ` for ${targetCity}` : ''}:\n${lines.join('\n')}${optionsSummary}${tips ? `\n\n${tips}` : ''}`;
}

function formatItineraryResponse(city: SupportedCity, days: number): string {
  const guide = CITY_GUIDES[city];
  if (days >= 2) {
    return `${days}-Day ${city} Itinerary:\n\nDay 1:\n${guide.day1.map((s) => `• ${s}`).join('\n')}\n\nDay 2:\n${guide.day2.map((s) => `• ${s}`).join('\n')}\n\nGetting Around:\n${guide.busTip}`;
  }
  return `1-Day ${city} Itinerary:\n${guide.day1.map((s) => `• ${s}`).join('\n')}\n\nGetting Around:\n${guide.busTip}`;
}

export function generateAIResponse(input: string): string {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  if (!trimmed) {
    return 'Ask me anything about Coastal Karnataka — itineraries, local food, transport fares, stays, beaches, or events!';
  }

  // Greetings & polite small talk
  if (/^(hi+|hello+|hey+|namaskara|namaste|yo|hola|good\s+(morning|afternoon|evening))\b/i.test(lower)) {
    return "Namaskara! I'm Namma AI, your Coastal Karnataka travel planner. Ask me to plan a 1-day or 2-day trip to Mangalore, Udupi, Moodbidri, or Karkala, find cheap buses, suggest authentic food spots, or recommend stays and beaches.";
  }

  if (/\b(thanks|thank\s*you|thx|ty)\b/i.test(lower)) {
    return "You're welcome! Let me know if you need transport timings, food recommendations, or another Coastal Karnataka itinerary.";
  }

  const targetCity = detectCity(lower);
  const days = detectDays(lower);

  const asksItinerary = hasAny(lower, ['plan', 'itinerary', 'day trip', '1-day', '1 day', '2-day', '2 day', '3-day', '3 day', 'weekend', 'schedule', 'trip to', 'visit']);
  const asksTransport = hasAny(lower, ['transport', 'bus', 'ksrtc', 'auto', 'cab', 'uber', 'ola', 'ferry', 'how to reach', 'how to get', 'fare', 'ticket', 'cheap', 'route', 'travel from', 'go to']);
  const asksFood = hasAny(lower, ['food', 'eat', 'restaurant', 'breakfast', 'lunch', 'dinner', 'seafood', 'fish', 'dosa', 'ice cream', 'gadbad', 'goli baje', 'kori rotti', 'buns', 'thali', 'veg', 'cafe', 'dining', 'dish', 'cuisine']);
  const asksStay = hasAny(lower, ['hotel', 'stay', 'hostel', 'resort', 'room', 'lodge', 'accommodation', 'zostel', 'sleep', 'night']);
  const asksBeach = hasAny(lower, ['beach', 'surf', 'island', 'kayak', 'sunset', 'sea', 'ocean', 'water']);
  const asksSpiritualOrHistory = hasAny(lower, ['temple', 'mutt', 'matha', 'basadi', 'church', 'spiritual', 'history', 'heritage', 'statue', 'palace', 'monument', 'jain']);
  const asksEvents = hasAny(lower, ['event', 'festival', 'dasara', 'kambala', 'yakshagana', 'pili vesha', 'bhoota kola', 'virasat', 'paryaya', 'janmashtami', 'celebration', 'culture']);
  const asksLanguage = hasAny(lower, ['language', 'tulu', 'kannada', 'konkani', 'beary', 'phrase', 'speak', 'translate', 'word']);
  const asksStudent = hasAny(lower, ['student', 'discount', 'offer', 'pass', 'college']);
  const asksSafety = hasAny(lower, ['safety', 'sos', 'emergency', 'police', 'ambulance', 'helpline', 'safe']);
  const asksWeather = hasAny(lower, ['weather', 'rain', 'monsoon', 'climate', 'temperature', 'best time', 'season', 'when to visit', 'wear', 'clothes']);

  // Specific transport queries (e.g., "Cheap transport to Karkala", "How to reach Udupi")
  if (asksTransport && !asksItinerary) {
    return formatRoutesResponse(lower, targetCity);
  }

  // Food queries (e.g., "Udupi food spots", "Best seafood in Mangalore")
  if (asksFood && !asksItinerary) {
    if (targetCity) {
      return `Top Food & Dining Spots in ${targetCity}:\n${CITY_GUIDES[targetCity].food.map((f) => `• ${f}`).join('\n')}`;
    }
    const restList = FALLBACK_RESTAURANTS.map((r) => `• ${r.name} (${r.address || r.city_id}) — ${r.cuisine} (★ ${r.rating})`).join('\n');
    return `Must-Try Coastal Karnataka Food:\n${restList}\n\nSignature Dishes: Neer Dosa with Chicken Gassi, Coastal Fish Thali, Kori Rotti, Goli Baje, Mangalore Buns, and Gadbad Ice Cream.`;
  }

  // Stay / Hotel queries
  if (asksStay && !asksItinerary) {
    if (targetCity) {
      return `Recommended Stays in ${targetCity}:\n${CITY_GUIDES[targetCity].stays.map((s) => `• ${s}`).join('\n')}`;
    }
    return `Top Stays Across Coastal Karnataka:\n• Budget/Student: Zostel Mangalore (₹550–₹1,200), Sri Krishna Temple Guest House Udupi (₹350–₹750), Dharamshala Moodbidri (₹200–₹400)\n• Mid-Range: Hotel Deepa Comforts Mangalore, Hotel Kediyoor Udupi, Hotel Prakash Heritage Karkala\n• Luxury/Resorts: Vivanta Mangalore, Paradise Lagoon Beach Resort Udupi, Soans Plantation Resort Moodbidri`;
  }

  // Language phrase queries
  if (asksLanguage) {
    const phrases = FALLBACK_LANGUAGE_TIPS.map((t) => `• ${t.language}: "${t.phrase}" — ${t.meaning}`).join('\n');
    return `Useful Local Phrases in Tulunadu:\n${phrases}`;
  }

  // Student discount queries
  if (asksStudent) {
    const deals = FALLBACK_STUDENT_DEALS.map((d) => `• ${d.brand}: ${d.discount} (${d.deal_type}) — ${d.description}`).join('\n');
    return `Student Travel Discounts & Tips:\n${deals}\n\nTip: Carry your College ID to unlock KSRTC student passes and hostel/cinema discounts.`;
  }

  // Safety / Emergency queries
  if (asksSafety) {
    return `Coastal Karnataka Emergency Helplines:\n• National Emergency / Coastal Police: 112\n• Police / Tourist Police: 100\n• Ambulance: 108\n• Women Helpline: 1091\n\nSafety tips: Swim only in lifeguard-monitored beach zones, use official transport at night, and use the Safety Center page to share your live GPS coordinates.`;
  }

  // Weather / Best time queries
  if (asksWeather) {
    return `Best Time & Weather in Coastal Karnataka:\n• Best Season: October to March (pleasant 25°C–33°C, calm seas for St. Mary’s Island ferries).\n• Monsoon: June to September (lush greenery and waterfalls like Arbi Falls, but heavy rain).\n• Summer: April to May (warm & humid ~32°C–35°C).\n• What to pack: Light cotton clothes; modest attire covering shoulders and knees for temples.`;
  }

  // Events & Festivals queries
  if (asksEvents) {
    const filteredEvents = targetCity
      ? FALLBACK_EVENTS.filter((e) => e.city_id === `city-${targetCity.toLowerCase()}`)
      : FALLBACK_EVENTS;
    const eventsToShow = filteredEvents.length > 0 ? filteredEvents : FALLBACK_EVENTS;
    return `Major Festivals & Cultural Events:\n${eventsToShow.map((e) => `• ${e.name} (${e.event_date}) — ${e.description}`).join('\n')}`;
  }

  // Beaches & Surfing queries
  if (asksBeach && !asksItinerary) {
    return `Top Beaches & Coastal Experiences:\n• Panambur Beach (Mangalore) — Sunsets, surfing & beach events\n• Sasihithlu & Mulki — India's premier surfing hub\n• Malpe & St. Mary’s Island (Udupi) — Hexagonal basalt rock island via 30m ferry (₹300–400, Oct–Feb)\n• Padubidri Beach — Clean Blue Flag eco-beach\n• Kapu Beach & Lighthouse (Udupi) — Historic lighthouse & coastal views\n• Kemmannu / Shambhavi — Mangrove & backwater kayaking`;
  }

  // Spiritual & Heritage queries
  if (asksSpiritualOrHistory && !asksItinerary) {
    const places = exploreData.filter((p) =>
      p.category === 'History' && (!targetCity || p.city === targetCity)
    );
    const list = places.map((p) => `• ${p.name} (${p.location}) — ${p.desc}`).join('\n');
    return `Temples & Heritage Sites${targetCity ? ` in ${targetCity}` : ''}:\n• Sri Krishna Matha (Udupi) — Famous 13th-century Krishna temple (open early morning; wear modest attire)\n${list}`;
  }

  // Specific place lookup (e.g., "Tell me about Konajekallu" or "Sultan Bathery")
  const matchedPlace = findMatchingDestination(lower);
  if (matchedPlace && !asksItinerary) {
    return `${matchedPlace.name} (${matchedPlace.location} · ${matchedPlace.category}):\n${matchedPlace.desc}\n\n${CITY_GUIDES[matchedPlace.city as SupportedCity]?.busTip || 'Check the Explore or Map page for directions.'}`;
  }

  // Itinerary or City overview queries (e.g., "1-day Moodbidri", "Plan a day trip to Karkala", "Udupi")
  if (targetCity) {
    return formatItineraryResponse(targetCity, days);
  }

  // Generic multi-city itinerary when no specific city was named
  if (asksItinerary) {
    return `${days >= 2 ? '2-Day' : '1-Day'} Coastal Karnataka Highlights:\n\nDay 1 (Mangalore & Moodbidri):\n• Morning: Kadri Temple & Saavira Kambada Basadi (Moodbidri)\n• Lunch: Coastal Fish Thali at Giri Manjas or Machali + Gadbad at Ideal\n• Evening: Panambur Beach sunset\n\nDay 2 (Udupi & Karkala):\n• Morning: Udupi Sri Krishna Matha & breakfast at Mitra Samaj\n• Late Morning: Malpe to St. Mary’s Island ferry (₹300–400)\n• Afternoon: Gomateshwara Statue & Parpale Mountain sunset in Karkala\n\nAsk about any specific city (Mangalore, Udupi, Moodbidri, or Karkala) for a detailed plan!`;
  }

  // Honest fallback if question doesn't match any travel topic
  const cityNames = FALLBACK_CITIES.map((c) => c.name).join(', ');
  return `I specialize in Coastal Karnataka travel (${cityNames}). Try asking me something like:\n• "1-day Moodbidri"\n• "Plan a 2-day trip to Udupi"\n• "Best seafood in Mangalore"\n• "Cheap transport to Karkala"\n• "Best beaches or hotels in Udupi"\n• "Local Tulu phrases" or "Best time to visit"`;
}
