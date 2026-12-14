import { exploreData } from '../data/exploreData';
import {
  FALLBACK_CITIES,
  FALLBACK_EVENTS,
  FALLBACK_LANGUAGE_TIPS,
  FALLBACK_RESTAURANTS,
  FALLBACK_STUDENT_DEALS,
  FALLBACK_TRANSPORT_ROUTES,
} from '../data/fallbackData';

export type SupportedCity = 'Mangalore' | 'Udupi' | 'Moodbidri' | 'Karkala';

interface CityGuide {
  food: { label: string; tags: string[] }[];
  stays: { label: string; tags: string[] }[];
  day1: string[];
  day2: string[];
}

const CITY_ALIASES: Record<SupportedCity, string[]> = {
  Mangalore: ['mangalore', 'mangaluru', 'panambur', 'surathkal', 'hampankatta', 'kadri', 'sasihithlu', 'mulki', 'milagres', 'sultan bathery'],
  Udupi: ['udupi', 'malpe', 'manipal', 'st. mary', 'st mary', 'krishna mutt', 'krishna matha', 'krishna temple', 'kapu', 'kaup', 'padubidri', 'kemmannu'],
  Moodbidri: ['moodbidri', 'moodbidre', 'moodabidri', 'basadi', 'saavira kambada', 'konajekallu', 'chowter'],
  Karkala: ['karkala', 'gomateshwara', 'bahubali', 'chaturmukha', 'parpale', 'parapaadi', 'arbi falls', 'nitte'],
};

const DISH_INFO: { keywords: string[]; text: string }[] = [
  { keywords: ['neer dosa'], text: 'Neer Dosa — Thin, lacy rice crepes served with coconut chutney & gassi.' },
  { keywords: ['chicken gassi', 'gassi'], text: 'Chicken Gassi — Traditional coconut and roasted spice coastal chicken curry.' },
  { keywords: ['fish thali', 'thali'], text: 'Coastal Fish Thali — Complete meal with fresh Kingfish curry, rice & pickle.' },
  { keywords: ['goli baje', 'bajji'], text: 'Goli Baje (Mangalore Bajji) — Crispy fried golden fritters made from maida and spiced curd.' },
  { keywords: ['kori rotti'], text: 'Kori Rotti — Spicy chicken curry served over crispy, wafer-thin dry rice crepes.' },
  { keywords: ['gadbad'], text: 'Gadbad Ice Cream — Iconic layered dessert with jelly, dry fruits, nuts & ice cream scoops (famous at Ideal Ice Cream, Mangalore).' },
  { keywords: ['mangalore buns', 'buns'], text: 'Mangalore Buns — Fluffy, mildly sweet pooris crafted with ripe bananas.' },
];

const EMERGENCY_CONTACTS = [
  { keywords: ['coastal'], line: 'Coastal Police: 112' },
  { keywords: ['tourist'], line: 'Tourist Police: 100' },
  { keywords: ['police'], line: 'Police: 100' },
  { keywords: ['ambulance', 'medical', 'hospital'], line: 'Ambulance: 108' },
  { keywords: ['women', 'woman'], line: 'Women Helpline: 1091' },
  { keywords: ['national', 'sos'], line: 'National Emergency: 112' },
];

const CITY_GUIDES: Record<SupportedCity, CityGuide> = {
  Mangalore: {
    food: [
      { label: 'Giri Manjas (Bunder) — Coastal Seafood & Fish Thali', tags: ['seafood', 'fish', 'non-veg', 'lunch'] },
      { label: 'Machali — Fresh Seafood & Fish Thali', tags: ['seafood', 'fish', 'non-veg', 'lunch'] },
      { label: 'Ideal Ice Cream (Hampankatta) — Gadbad Ice Cream', tags: ['dessert', 'ice cream', 'gadbad', 'cafe'] },
      { label: 'Hotel Swadisht (Hampankatta) — Multicuisine Veg & Non-Veg', tags: ['veg', 'non-veg', 'dinner', 'seafood'] },
      { label: 'Nosh Restro Cafe (Bendoorwell) — Modern Fusion & Coastal Starters', tags: ['cafe', 'fusion', 'dinner'] },
      { label: 'Brick House Cafe (Alake) — Continental & Wood-fired Pizza', tags: ['cafe', 'pizza'] },
    ],
    stays: [
      { label: 'Zostel Mangalore (Light House Hill) — Hostel, ₹550–₹1,200/night', tags: ['budget', 'cheap', 'hostel', 'student'] },
      { label: 'Hotel Srinivas (K.S. Rao Road) — Budget, ₹1,100–₹1,800/night', tags: ['budget', 'cheap', 'student'] },
      { label: 'Hotel Deepa Comforts (M.G. Road) — Mid-Range, ₹2,400–₹3,800/night', tags: ['mid-range', 'student'] },
      { label: 'The Ocean Pearl (Kodialbail) — Boutique, ₹3,500–₹5,800/night', tags: ['boutique', 'mid-range'] },
      { label: 'Vivanta Mangalore (Old Port Road) — Luxury, ₹5,200–₹9,500/night', tags: ['luxury'] },
    ],
    day1: [
      'Morning (8:30 AM): Kadri Manjunatha Temple & Milagres Church.',
      'Lunch (1:00 PM): Fish Thali at Giri Manjas or Machali + Gadbad at Ideal Ice Cream.',
      'Afternoon (3:30 PM): Sultan Bathery stone watchtower.',
      'Evening (5:00 PM): Sunset at Panambur Beach.',
    ],
    day2: [
      'Morning: Mangalore Buns & Neer Dosa breakfast, then Hampankatta market.',
      'Afternoon: Surfing at Sasihithlu & Mulki or a trip to Padubidri Beach.',
      'Evening: Goli Baje & coastal dinner at Hotel Swadisht.',
    ],
  },
  Udupi: {
    food: [
      { label: 'Mitra Samaj (Car Street) — Classic Udupi Breakfast & Goli Baje', tags: ['veg', 'breakfast', 'tiffin', 'dosa'] },
      { label: 'Hotel Woodlands (Near Sri Krishna Matha) — Udupi Tiffin & Masala Dosa', tags: ['veg', 'breakfast', 'tiffin', 'dosa'] },
      { label: 'Hotel Gokul Krishna & Kediyoor (Car Street) — Tiffin & Bakery', tags: ['veg', 'breakfast', 'tiffin'] },
      { label: 'Swadisht Coastal Diner (Bannanje) — Seafood & Tandoori', tags: ['seafood', 'fish', 'non-veg', 'dinner'] },
    ],
    stays: [
      { label: 'Udupi Sri Krishna Temple Guest House (Car Street) — Pilgrim, ₹350–₹750/night', tags: ['budget', 'cheap', 'pilgrim', 'student'] },
      { label: 'Hotel Kediyoor / Sai Suraj — Budget/Mid-Range, ₹800–₹2,800/night', tags: ['budget', 'mid-range', 'student'] },
      { label: 'Paradise Lagoon Beach Resort (Malpe) — Resort, ₹3,600–₹6,500/night', tags: ['resort', 'luxury'] },
      { label: 'Country Inn & Suites by Radisson (Manipal–Udupi Hwy) — Luxury, ₹4,200–₹7,800/night', tags: ['luxury'] },
    ],
    day1: [
      'Morning (7:30 AM): Sri Krishna Matha darshan.',
      'Breakfast (9:00 AM): Masala Dosa at Mitra Samaj or Hotel Woodlands.',
      'Late Morning (10:30 AM): Malpe Harbor ferry to St. Mary’s Island.',
      'Evening (5:00 PM): Sunset at Kapu Beach & Lighthouse.',
    ],
    day2: [
      'Morning: Mangrove & Backwater Kayaking at Kemmannu / Shambhavi.',
      'Afternoon: Hasta Shilpa Heritage Village in Manipal.',
      'Evening: Padubidri Blue Flag Beach & Car Street dinner.',
    ],
  },
  Moodbidri: {
    food: [
      { label: 'Arihanth Ahaar Veg (Basadi Road) — Pure Vegetarian Jain Satvik Meals', tags: ['veg', 'jain', 'lunch', 'dinner'] },
      { label: 'Hotel Sagar Ratna (Main Road) — South Indian Thali', tags: ['veg', 'lunch', 'tiffin'] },
      { label: 'Hotel Omkar Family Restaurant (Gandhinagara) — Coastal Crab & Prawn Gassi', tags: ['seafood', 'non-veg', 'lunch', 'dinner'] },
      { label: 'Grub Monkeys Retro Diner (Alvas Campus Road) — Burgers & Hotdogs', tags: ['cafe', 'snacks', 'student'] },
    ],
    stays: [
      { label: 'Dharamshala (Near Saavira Kambada Basadi) — Pilgrim, ₹200–₹400/night', tags: ['budget', 'cheap', 'pilgrim', 'student'] },
      { label: 'Hotel Kadamba Heritage / Sanman — Mid-Range, ₹1,500–₹2,600/night', tags: ['mid-range', 'student'] },
      { label: 'Soans Holiday Plantation Resort (NH) — Resort, ₹2,200–₹3,900/night', tags: ['resort'] },
    ],
    day1: [
      'Morning (9:00 AM): Saavira Kambada Basadi (Thousand Pillar Jain Temple).',
      'Late Morning (11:15 AM): Chowter Palace wooden heritage architecture.',
      'Lunch (1:00 PM): Arihanth Ahaar Veg or Hotel Omkar Family Restaurant.',
      'Afternoon (3:30 PM): Konajekallu trek for sunset views.',
    ],
    day2: [
      'Morning: Visit nearby Karkala (Gomateshwara Statue & Chaturmukha Basadi).',
      'Afternoon: Parapaadi Arbi Falls & Parpale Mountain sunset.',
    ],
  },
  Karkala: {
    food: [
      { label: 'Hotel Vikas Lunch Home (Main Market) — Coastal Seafood & Fish Thali', tags: ['seafood', 'fish', 'non-veg', 'lunch'] },
      { label: 'Hotel Prakash (Gomateshwara Circle) — Goli Baje & Snacks', tags: ['veg', 'snacks', 'tiffin'] },
      { label: 'Hotel Sagar Ratna (Sanoor) — Pure Vegetarian South Indian Meals', tags: ['veg', 'lunch', 'tiffin'] },
      { label: 'Zorko Cafe Bistro (College Road) — Burgers, Shakes & Continental', tags: ['cafe', 'snacks', 'student'] },
    ],
    stays: [
      { label: 'Pilgrim Guest House (Near Gomateshwara) — Pilgrim, ₹250–₹500/night', tags: ['budget', 'cheap', 'pilgrim', 'student'] },
      { label: 'Hotel Prakash Heritage (Gomateshwara Hill Road) — Heritage, ₹1,400–₹2,500/night', tags: ['mid-range', 'heritage', 'student'] },
      { label: 'Nitte Valley Hill View Retreat (Nitte Campus Road) — Retreat, ₹1,800–₹3,200/night', tags: ['resort', 'mid-range', 'student'] },
    ],
    day1: [
      'Morning (8:30 AM): Gomateshwara (Bahubali) Statue hill climb.',
      'Late Morning (10:30 AM): Chaturmukha Basadi (1586 AD granite Jain temple).',
      'Lunch (1:00 PM): Hotel Vikas Lunch Home or Hotel Sagar Ratna.',
      'Afternoon (3:30 PM): Parapaadi Arbi Falls near Nitte.',
      'Evening (5:15 PM): Sunset from Parpale Mountain.',
    ],
    day2: [
      'Morning: Head to Moodbidri for Saavira Kambada Basadi & Chowter Palace.',
      'Afternoon: Konajekallu monolithic rock trek.',
    ],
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
      .filter(
        (w) =>
          w.length > 4 &&
          !['beach', 'palace', 'church', 'falls', 'sunset', 'point', 'mountain', 'temple', 'statue'].includes(w)
      );
    return lower.includes(nameLower) || keywords.some((kw) => lower.includes(kw));
  });
}

function formatRoutesResponse(lower: string, targetCity: SupportedCity | null): string {
  const mentionsCheap = hasAny(lower, ['cheap', 'budget', 'affordable', 'lowest']);
  const mentionedCities = (Object.keys(CITY_ALIASES) as SupportedCity[]).filter((c) =>
    CITY_ALIASES[c].some((kw) => lower.includes(kw))
  );

  // Check directional "from X to Y"
  const fromMatch = lower.match(/\bfrom\s+([a-z.\s]+?)(?:\s+to\b|$)/);
  const toMatch = lower.match(/\bto\s+([a-z.\s]+?)(?:\s+by|\s+via|$)/);
  const fromCity = fromMatch ? detectCity(fromMatch[1]) : null;
  const toCity = toMatch ? detectCity(toMatch[1]) : null;

  let matchedRoutes = FALLBACK_TRANSPORT_ROUTES;
  if (fromCity && toCity) {
    matchedRoutes = matchedRoutes.filter(
      (r) =>
        r.origin.toLowerCase().includes(fromCity.toLowerCase()) &&
        r.destination.toLowerCase().includes(toCity.toLowerCase())
    );
  } else if (mentionedCities.length >= 2) {
    matchedRoutes = matchedRoutes.filter(
      (r) =>
        mentionedCities.some((c) => r.origin.toLowerCase().includes(c.toLowerCase())) &&
        mentionedCities.some((c) => r.destination.toLowerCase().includes(c.toLowerCase()))
    );
  } else if (toCity) {
    matchedRoutes = matchedRoutes.filter((r) => r.destination.toLowerCase().includes(toCity.toLowerCase()));
  } else if (fromCity) {
    matchedRoutes = matchedRoutes.filter((r) => r.origin.toLowerCase().includes(fromCity.toLowerCase()));
  } else if (targetCity) {
    matchedRoutes = matchedRoutes.filter(
      (r) =>
        r.origin.toLowerCase().includes(targetCity.toLowerCase()) ||
        r.destination.toLowerCase().includes(targetCity.toLowerCase())
    );
  }

  // Filter by transport mode if explicitly specified
  if (hasAny(lower, ['bus', 'ksrtc'])) {
    matchedRoutes = matchedRoutes.filter((r) => r.transport_type.toLowerCase().includes('bus'));
  } else if (lower.includes('ferry')) {
    matchedRoutes = matchedRoutes.filter((r) => r.transport_type.toLowerCase().includes('ferry'));
  } else if (hasAny(lower, ['cab', 'uber', 'ola', 'taxi'])) {
    matchedRoutes = matchedRoutes.filter((r) => r.transport_type.toLowerCase().includes('cab'));
  } else if (lower.includes('auto')) {
    matchedRoutes = matchedRoutes.filter((r) => r.transport_type.toLowerCase().includes('auto'));
  }

  if (matchedRoutes.length === 0) {
    return 'No exact route matched your query. Available routes connect Mangalore, Udupi, Moodbidri, Karkala, Malpe Beach, and St. Marys Island.';
  }

  const sortedRoutes = mentionsCheap
    ? [...matchedRoutes].sort((a, b) => a.cost_min - b.cost_min)
    : matchedRoutes;

  return sortedRoutes
    .slice(0, 6)
    .map(
      (r) =>
        `• ${r.origin} → ${r.destination} (${r.transport_type}): ₹${r.cost_min}–₹${r.cost_max}, ~${r.duration_minutes}m (${r.frequency}, ${r.operating_hours})`
    )
    .join('\n');
}

function formatItineraryResponse(city: SupportedCity, days: number): string {
  const guide = CITY_GUIDES[city];
  if (days >= 2) {
    return `Day 1 (${city}):\n${guide.day1.map((s) => `• ${s}`).join('\n')}\n\nDay 2:\n${guide.day2.map((s) => `• ${s}`).join('\n')}`;
  }
  return `1-Day ${city} Itinerary:\n${guide.day1.map((s) => `• ${s}`).join('\n')}`;
}

export function generateAIResponse(input: string): string {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  if (!trimmed) {
    return 'Please enter a question about Coastal Karnataka.';
  }

  if (/^(hi+|hello+|hey+|namaskara|namaste|yo|hola|good\s+(morning|afternoon|evening))\b/i.test(lower)) {
    return "Namaskara! Ask me any travel question about Mangalore, Udupi, Moodbidri, or Karkala.";
  }

  if (/\b(thanks|thank\s*you|thx|ty)\b/i.test(lower)) {
    return "You're welcome!";
  }

  const targetCity = detectCity(lower);
  const days = detectDays(lower);

  const asksItinerary = hasAny(lower, ['plan', 'itinerary', 'day trip', '1-day', '1 day', '2-day', '2 day', '3-day', '3 day', 'weekend', 'schedule', 'trip to']);
  const asksTransport = hasAny(lower, ['transport', 'bus', 'ksrtc', 'auto', 'cab', 'uber', 'ola', 'ferry', 'how to reach', 'how to get', 'fare', 'ticket', 'route', 'travel from']);
  const asksFood = hasAny(lower, ['food', 'eat', 'restaurant', 'breakfast', 'lunch', 'dinner', 'seafood', 'fish', 'dosa', 'ice cream', 'gadbad', 'goli baje', 'kori rotti', 'buns', 'thali', 'veg', 'cafe', 'dining', 'dish', 'cuisine', 'spot']);
  const asksStay = hasAny(lower, ['hotel', 'stay', 'hostel', 'resort', 'room', 'lodge', 'accommodation', 'zostel']);
  const asksBeach = hasAny(lower, ['beach', 'surf', 'island', 'kayak', 'sunset']);
  const asksSpiritualOrHistory = hasAny(lower, ['temple', 'mutt', 'matha', 'basadi', 'church', 'spiritual', 'history', 'heritage', 'statue', 'palace', 'monument', 'jain']);
  const asksEvents = hasAny(lower, ['event', 'festival', 'dasara', 'kambala', 'yakshagana', 'pili vesha', 'bhoota kola', 'virasat', 'paryaya', 'janmashtami']);
  const asksLanguage = hasAny(lower, ['language', 'tulu', 'kannada', 'konkani', 'beary', 'phrase', 'speak', 'translate']);
  const asksStudent = hasAny(lower, ['student', 'discount', 'offer', 'pass', 'bookmyshow', 'sugama']);
  const asksSafety = hasAny(lower, ['safety', 'sos', 'emergency', 'police', 'ambulance', 'helpline']);
  const asksBestTime = hasAny(lower, ['best time', 'when to visit', 'season']);
  const asksWear = hasAny(lower, ['wear', 'clothes', 'dress', 'attire', 'pack']);
  const asksWeather = hasAny(lower, ['weather', 'rain', 'monsoon', 'climate', 'temperature']);

  // 1. Specific dish question
  const matchedDish = DISH_INFO.find((d) => d.keywords.some((kw) => lower.includes(kw)));
  if (matchedDish && !targetCity && !asksItinerary) {
    return matchedDish.text;
  }

  // 2. Transport queries
  if (asksTransport && !asksItinerary) {
    return formatRoutesResponse(lower, targetCity);
  }

  // 3. Food queries
  if (asksFood && !asksItinerary) {
    if (targetCity) {
      let spots = CITY_GUIDES[targetCity].food;
      if (hasAny(lower, ['seafood', 'fish', 'crab', 'prawn', 'non-veg'])) {
        spots = spots.filter((s) => s.tags.includes('seafood') || s.tags.includes('non-veg'));
      } else if (hasAny(lower, ['veg', 'vegetarian', 'jain', 'dosa', 'breakfast', 'tiffin'])) {
        spots = spots.filter((s) => s.tags.includes('veg') || s.tags.includes('breakfast'));
      } else if (hasAny(lower, ['cafe', 'ice cream', 'dessert', 'gadbad', 'snacks'])) {
        spots = spots.filter((s) => s.tags.includes('cafe') || s.tags.includes('dessert') || s.tags.includes('snacks'));
      }
      if (spots.length === 0) spots = CITY_GUIDES[targetCity].food;
      return spots.map((s) => `• ${s.label}`).join('\n');
    }
    let rests = FALLBACK_RESTAURANTS;
    if (hasAny(lower, ['seafood', 'fish'])) {
      rests = rests.filter((r) => (r.cuisine || '').toLowerCase().includes('seafood') || (r.cuisine || '').toLowerCase().includes('fish'));
    }
    return rests.map((r) => `• ${r.name} (${r.address || r.city_id}) — ${r.cuisine} (★ ${r.rating})`).join('\n');
  }

  // 4. Stay / Hotel queries
  if (asksStay && !asksItinerary) {
    if (targetCity) {
      let stays = CITY_GUIDES[targetCity].stays;
      if (hasAny(lower, ['budget', 'cheap', 'student', 'hostel'])) {
        stays = stays.filter((s) => s.tags.includes('budget') || s.tags.includes('cheap') || s.tags.includes('student'));
      } else if (lower.includes('luxury')) {
        stays = stays.filter((s) => s.tags.includes('luxury'));
      } else if (lower.includes('resort')) {
        stays = stays.filter((s) => s.tags.includes('resort'));
      } else if (lower.includes('pilgrim')) {
        stays = stays.filter((s) => s.tags.includes('pilgrim'));
      }
      if (stays.length === 0) stays = CITY_GUIDES[targetCity].stays;
      return stays.map((s) => `• ${s.label}`).join('\n');
    }
    const allStays = (Object.entries(CITY_GUIDES) as [SupportedCity, CityGuide][]).flatMap(([city, g]) =>
      g.stays
        .filter((s) => {
          if (hasAny(lower, ['budget', 'cheap', 'student', 'hostel'])) return s.tags.includes('budget') || s.tags.includes('student');
          if (lower.includes('luxury')) return s.tags.includes('luxury');
          if (lower.includes('resort')) return s.tags.includes('resort');
          return true;
        })
        .slice(0, 1)
        .map((s) => `• ${city}: ${s.label}`)
    );
    return allStays.join('\n');
  }

  // 5. Language queries
  if (asksLanguage) {
    const specific = FALLBACK_LANGUAGE_TIPS.filter((t) => lower.includes(t.language.toLowerCase()));
    const list = specific.length > 0 ? specific : FALLBACK_LANGUAGE_TIPS;
    return list.map((t) => `• ${t.language}: "${t.phrase}" — ${t.meaning}`).join('\n');
  }

  // 6. Student discount queries
  if (asksStudent) {
    const specific = FALLBACK_STUDENT_DEALS.filter((d) => lower.includes(d.brand.toLowerCase()));
    const list = specific.length > 0 ? specific : FALLBACK_STUDENT_DEALS;
    return list.map((d) => `• ${d.brand}: ${d.discount} (${d.deal_type}) — ${d.description}`).join('\n');
  }

  // 7. Safety / Emergency queries
  if (asksSafety) {
    if (lower.includes('tip')) {
      return '• Beach Safety: Swim only in designated areas and check with lifeguards.\n• Night Travel: Stick to well-lit areas and official transport.\n• Valuables: Keep document copies and use hotel safes.\n• Health: Stay hydrated and keep your hotel address handy.';
    }
    const matchedContacts = EMERGENCY_CONTACTS.filter((c) => c.keywords.some((kw) => lower.includes(kw)));
    if (matchedContacts.length > 0) {
      return matchedContacts.map((c) => `• ${c.line}`).join('\n');
    }
    return '• National Emergency / Coastal Police: 112\n• Police / Tourist Police: 100\n• Ambulance: 108\n• Women Helpline: 1091';
  }

  // 8. Best time / What to wear / Weather
  if (asksBestTime) {
    return 'October to March is the best time to visit Coastal Karnataka (pleasant weather; calm seas for St. Mary’s Island ferries). Monsoon (June–September) brings heavy rainfall.';
  }
  if (asksWear) {
    return 'Light cotton clothes are best for the warm coastal climate. For temples, wear modest attire covering shoulders and knees.';
  }
  if (asksWeather) {
    return 'Coastal Karnataka is warm and humid (~30°C–33°C, ~85% humidity). October–March is pleasant; June–September is monsoon with heavy rain.';
  }

  // 9. Events & Festivals queries
  if (asksEvents) {
    let matchedEvents = FALLBACK_EVENTS.filter((e) =>
      lower.includes(e.name.toLowerCase()) ||
      (lower.includes('pili vesha') && e.name.toLowerCase().includes('dasara')) ||
      (lower.includes('kambala') && e.name.toLowerCase().includes('kambala')) ||
      (lower.includes('dasara') && e.name.toLowerCase().includes('dasara')) ||
      (lower.includes('virasat') && e.name.toLowerCase().includes('virasat')) ||
      (lower.includes('paryaya') && e.name.toLowerCase().includes('paryaya')) ||
      (lower.includes('janmashtami') && e.name.toLowerCase().includes('janmashtami')) ||
      (lower.includes('mahamastakabhisheka') && e.name.toLowerCase().includes('mahamastakabhisheka'))
    );
    if (matchedEvents.length === 0 && lower.includes('yakshagana')) {
      return '• Yakshagana (Coastal Karnataka) — Traditional theatre with colourful costumes, music and mythological stories.';
    }
    if (matchedEvents.length === 0 && lower.includes('bhoota kola')) {
      return '• Bhoota Kola (Tulunadu) — Traditional Tulu ritual performance honouring local guardian spirits.';
    }
    if (matchedEvents.length === 0 && targetCity) {
      matchedEvents = FALLBACK_EVENTS.filter((e) => e.city_id === `city-${targetCity.toLowerCase()}`);
    }
    if (matchedEvents.length === 0) matchedEvents = FALLBACK_EVENTS;
    return matchedEvents.map((e) => `• ${e.name} (${e.event_date}) — ${e.description}`).join('\n');
  }

  // 10. Specific place lookup (before general category/city fallback)
  const matchedPlace = findMatchingDestination(lower);
  if (matchedPlace && !asksItinerary) {
    return `${matchedPlace.name} (${matchedPlace.location} · ${matchedPlace.category}): ${matchedPlace.desc}`;
  }
  if (hasAny(lower, ['krishna mutt', 'krishna matha', 'krishna temple']) && !asksItinerary) {
    return 'Sri Krishna Matha (Udupi · Spiritual): Famous 13th-century Krishna temple in Udupi known for early morning darshan and Udupi cuisine.';
  }

  // 11. Beaches & Surfing queries
  if (asksBeach && !asksItinerary) {
    const beachPlaces = exploreData.filter(
      (p) =>
        (p.name.toLowerCase().includes('beach') ||
          p.name.toLowerCase().includes('surf') ||
          p.name.toLowerCase().includes('malpe') ||
          p.name.toLowerCase().includes('kayak')) &&
        (!targetCity || p.city === targetCity)
    );
    return beachPlaces.map((p) => `• ${p.name} (${p.location}) — ${p.desc}`).join('\n');
  }

  // 12. Spiritual & Heritage queries
  if (asksSpiritualOrHistory && !asksItinerary) {
    const lines: string[] = [];
    if (!targetCity || targetCity === 'Udupi') {
      lines.push('• Sri Krishna Matha (Udupi) — Famous Krishna temple in Car Street, Udupi.');
    }
    const places = exploreData.filter(
      (p) => p.category === 'History' && (!targetCity || p.city === targetCity)
    );
    for (const p of places) {
      lines.push(`• ${p.name} (${p.location}) — ${p.desc}`);
    }
    return lines.join('\n');
  }

  // 13. Itinerary or City overview
  if (targetCity) {
    return formatItineraryResponse(targetCity, days);
  }

  if (asksItinerary) {
    return `${days >= 2 ? '2-Day' : '1-Day'} Coastal Karnataka Plan:\n• Day 1: Mangalore (Kadri Temple, Panambur Beach) & Moodbidri (Saavira Kambada Basadi)\n• Day 2: Udupi (Sri Krishna Matha, St. Mary’s Island) & Karkala (Gomateshwara Statue)`;
  }

  // 14. Math or Date/Time questions
  const mathResult = tryEvaluateMath(trimmed);
  if (mathResult !== null) {
    return `${mathResult}`;
  }

  if (/\b(what(?:'s| is)\s+(?:the\s+)?(?:time|date|day)|today'?s\s+date|current\s+time)\b/i.test(lower)) {
    const now = new Date();
    if (lower.includes('time') && !lower.includes('date')) {
      return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }
    return now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  // 15. Generic fallback sentinel (used when offline or non-travel query hits sync helper)
  const cityNames = FALLBACK_CITIES.map((c) => c.name).join(', ');
  return `I'm Namma AI! Ask me any question — general knowledge, math, or Coastal Karnataka travel (${cityNames}).`;
}

function tryEvaluateMath(raw: string): number | null {
  const cleaned = raw
    .toLowerCase()
    .replace(/^(what\s+is|calculate|compute|solve|evaluate)\s+/i, '')
    .replace(/[=?]/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .trim();

  if (!/^[0-9+\-*/().^\s]+$/.test(cleaned) || !/\d/.test(cleaned) || !/[+\-*/^]/.test(cleaned)) {
    return null;
  }

  let pos = 0;
  const skipWs = () => {
    while (pos < cleaned.length && cleaned[pos] === ' ') pos++;
  };

  const parseExpr = (): number => {
    let val = parseTerm();
    while (true) {
      skipWs();
      if (cleaned[pos] === '+') {
        pos++;
        val += parseTerm();
      } else if (cleaned[pos] === '-') {
        pos++;
        val -= parseTerm();
      } else {
        return val;
      }
    }
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (true) {
      skipWs();
      if (cleaned[pos] === '*') {
        pos++;
        val *= parsePower();
      } else if (cleaned[pos] === '/') {
        pos++;
        const divisor = parsePower();
        if (divisor === 0) throw new Error('Division by zero');
        val /= divisor;
      } else {
        return val;
      }
    }
  };

  const parsePower = (): number => {
    const base = parseFactor();
    skipWs();
    if (cleaned[pos] === '^') {
      pos++;
      return Math.pow(base, parsePower());
    }
    return base;
  };

  const parseFactor = (): number => {
    skipWs();
    if (cleaned[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpr();
      skipWs();
      if (cleaned[pos] !== ')') throw new Error('Mismatched paren');
      pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    if (pos === start) throw new Error('Invalid token');
    const num = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Invalid number');
    return num;
  };

  try {
    const result = parseExpr();
    skipWs();
    if (pos !== cleaned.length || !Number.isFinite(result)) return null;
    return Number.isInteger(result) ? result : Number(result.toFixed(6));
  } catch {
    return null;
  }
}

async function fetchWikipediaSummary(query: string): Promise<string | null> {
  const topic = query
    .replace(/^(who|what|where|when|why|how)\s+(is|are|was|were|did|do|does)\s+(a|an|the)?\s*/i, '')
    .replace(/^(tell me about|explain|define|describe)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .trim();

  if (topic.length < 2) return null;

  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&srlimit=1&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) return null;
    const searchData = (await searchRes.json()) as {
      query?: { search?: { title?: string }[] };
    };
    const title = searchData?.query?.search?.[0]?.title;
    if (!title) return null;

    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const summaryRes = await fetch(summaryUrl);
    if (!summaryRes.ok) return null;
    const summaryData = (await summaryRes.json()) as { extract?: string };
    return summaryData?.extract?.trim() || null;
  } catch {
    return null;
  }
}

export interface AIChatMessage {
  role: 'ai' | 'user';
  text: string;
}

export async function askNammaAI(messages: AIChatMessage[]): Promise<string> {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text || '';

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });

    if (response.ok) {
      const data = (await response.json()) as { reply?: string };
      if (data?.reply && data.reply.trim().length > 0) {
        return data.reply.trim();
      }
    }
  } catch (err) {
    console.warn('Backend AI request failed, using fallback:', err);
  }

  const localAnswer = generateAIResponse(lastUserMsg);
  if (!localAnswer.startsWith("I'm Namma AI! Ask me any question")) {
    return localAnswer;
  }

  const wikiSummary = await fetchWikipediaSummary(lastUserMsg);
  if (wikiSummary) {
    return wikiSummary;
  }

  return localAnswer;
}
