import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { openGoogleMaps } from '../lib/utils';
import { useState } from 'react';

interface HotelItem {
  id: string;
  name: string;
  city: string;
  type: string;
  rating: number;
  price_min: number;
  price_max: number;
  address: string;
  phone?: string;
  image: string;
  amenities: string[];
  check_in?: string;
  check_out?: string;
  is_student_friendly: boolean;
}

// Curated hotels & eateries for food (Restaurants / Lunch Homes / Mess)
const curatedRestaurants = [
  // Karkala
  {
    id: 'r1',
    name: 'Hotel Vikas Lunch Home',
    city: 'Karkala',
    cuisine: 'Coastal Seafood & Authentic Fish Thali',
    rating: 4.7,
    is_local_favorite: true,
    address: 'Main Market, Karkala',
    image: '/images/hotels/vikas-lunch-home.jpg',
  },
  {
    id: 'r2',
    name: 'Hotel Sagar Ratna',
    city: 'Karkala',
    cuisine: 'Pure Vegetarian South Indian Meals',
    rating: 4.3,
    is_local_favorite: false,
    address: 'Sanoor, Karkala',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'r3',
    name: 'Zorko Cafe Bistro',
    city: 'Karkala',
    cuisine: 'Burgers, Shakes & Continental',
    rating: 4.3,
    is_local_favorite: false,
    address: 'College Road, Karkala',
    image: '/images/hotels/zorko.jpg',
  },

  // Mangalore
  {
    id: 'r4',
    name: 'Brick House Cafe',
    city: 'Mangalore',
    cuisine: 'Continental & Wood-fired Pizza',
    rating: 4.3,
    is_local_favorite: false,
    address: 'Alake, Mangaluru',
    image: '/images/hotels/brick-house.jpg',
  },
  {
    id: 'r5',
    name: 'Nosh Restro Cafe',
    city: 'Mangalore',
    cuisine: 'Modern Fusion & Coastal Starters',
    rating: 4.5,
    is_local_favorite: true,
    address: 'Bendoorwell, Mangaluru',
    image: '/images/hotels/nosh.jpg',
  },
  {
    id: 'r6',
    name: 'Hotel Swadisht Multicuisine',
    city: 'Mangalore',
    cuisine: 'Multicuisine Veg & Non-Veg | Coastal Specialties',
    rating: 4.5,
    is_local_favorite: true,
    address: 'Hampankatta, Mangaluru',
    image: '/images/hotels/swadisht.jpg',
  },

  // Udupi
  {
    id: 'r7',
    name: 'Hotel Woodlands',
    city: 'Udupi',
    cuisine: 'Classic Udupi Tiffin & Masala Dosa',
    rating: 4.6,
    is_local_favorite: true,
    address: 'Near Sri Krishna Matha, Udupi',
    image: '/images/hotels/woodlands.jpg',
  },
  {
    id: 'r8',
    name: 'Hotel Gokul Krishna & Kediyoor',
    city: 'Udupi',
    cuisine: 'Traditional Tiffin, Bakery & Confectionery',
    rating: 4.5,
    is_local_favorite: true,
    address: 'Car Street, Udupi',
    image: '/images/hotels/kediyoor.jpg',
  },
  {
    id: 'r9',
    name: 'Swadisht Coastal Diner',
    city: 'Udupi',
    cuisine: 'Multi-cuisine Seafood & Tandoori',
    rating: 4.4,
    is_local_favorite: false,
    address: 'Bannanje, Udupi',
    image: '/images/hotels/swadisht.jpg',
  },

  // Moodbidri
  {
    id: 'r10',
    name: 'Hotel Omkar Family Restaurant',
    city: 'Moodbidri',
    cuisine: 'Coastal Crab & Prawn Gassi',
    rating: 4.3,
    is_local_favorite: true,
    address: 'Gandhinagara, Moodbidri',
    image: '/images/hotels/omkar.jpg',
  },
  {
    id: 'r11',
    name: 'Grub Monkeys Retro Diner',
    city: 'Moodbidri',
    cuisine: 'American Street Food, Burgers & Hotdogs',
    rating: 4.4,
    is_local_favorite: false,
    address: 'Alvas Campus Road, Moodbidri',
    image: '/images/hotels/grub-monkeys.jpg',
  },
  {
    id: 'r12',
    name: 'Arihanth Ahaar Veg',
    city: 'Moodbidri',
    cuisine: 'Pure Vegetarian Jain Satvik Meals',
    rating: 4.2,
    is_local_favorite: true,
    address: 'Basadi Road, Moodbidri',
    image: '/images/hotels/arihant-ahaar.jpg',
  },
];

// Curated hotels for accommodation / stays
const curatedHotels: HotelItem[] = [
  // Mangalore
  {
    id: 'h1',
    name: 'Vivanta Mangalore (Taj Gateway)',
    city: 'Mangalore',
    type: 'Luxury',
    rating: 4.6,
    price_min: 5200,
    price_max: 9500,
    address: 'Old Port Road, Bunder, Mangalore',
    phone: '+91 824 245 6789',
    image: '/images/hotels/vivanta.jpg',
    amenities: ['Pool', 'Sea View', 'Spa', 'WiFi', 'Fine Dining'],
    check_in: '2:00 PM',
    check_out: '12:00 PM',
    is_student_friendly: false,
  },
  {
    id: 'h2',
    name: 'Hotel Deepa Comforts',
    city: 'Mangalore',
    type: 'Mid-Range',
    rating: 4.3,
    price_min: 2400,
    price_max: 3800,
    address: 'M.G. Road, Bunts Hostel, Mangalore',
    phone: '+91 824 242 5566',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=700&auto=format&fit=crop&q=80',
    amenities: ['Restaurant', 'WiFi', 'AC', 'Room Service'],
    check_in: '12:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },
  {
    id: 'h3',
    name: 'The Ocean Pearl',
    city: 'Mangalore',
    type: 'Boutique',
    rating: 4.5,
    price_min: 3500,
    price_max: 5800,
    address: 'Navabharath Circle, Kodialbail, Mangalore',
    phone: '+91 824 245 1122',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&auto=format&fit=crop&q=80',
    amenities: ['Gym', 'Multi-Cuisine', 'WiFi', 'Banquet'],
    check_in: '2:00 PM',
    check_out: '12:00 PM',
    is_student_friendly: false,
  },
  {
    id: 'h4',
    name: 'Zostel Mangalore',
    city: 'Mangalore',
    type: 'Hostel',
    rating: 4.4,
    price_min: 550,
    price_max: 1200,
    address: 'Near Light House Hill, Mangalore',
    phone: '+91 824 244 8899',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=700&auto=format&fit=crop&q=80',
    amenities: ['Lockers', 'WiFi', 'Common Lounge', 'Student Hub'],
    check_in: '1:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },
  {
    id: 'h5',
    name: 'Hotel Srinivas',
    city: 'Mangalore',
    type: 'Budget',
    rating: 4.1,
    price_min: 1100,
    price_max: 1800,
    address: 'K.S. Rao Road, Mangalore',
    phone: '+91 824 242 2233',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=700&auto=format&fit=crop&q=80',
    amenities: ['Free WiFi', 'AC Rooms', 'Near Station'],
    check_in: '12:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },

  // Udupi
  {
    id: 'h6',
    name: 'Paradise Lagoon Beach Resort',
    city: 'Udupi',
    type: 'Resort',
    rating: 4.5,
    price_min: 3600,
    price_max: 6500,
    address: 'Near Malpe Beach & Backwaters, Udupi',
    phone: '+91 820 256 3344',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&auto=format&fit=crop&q=80',
    amenities: ['Backwater View', 'Boating', 'Pool', 'Restaurant'],
    check_in: '2:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: false,
  },
  {
    id: 'h7',
    name: 'Udupi Sri Krishna Temple Guest House',
    city: 'Udupi',
    type: 'Pilgrim',
    rating: 4.2,
    price_min: 350,
    price_max: 750,
    address: 'Car Street, Near Krishna Matha, Udupi',
    phone: '+91 820 252 0800',
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=700&auto=format&fit=crop&q=80',
    amenities: ['Pure Veg Food', 'Temple Access', 'Clean Rooms'],
    check_in: '12:00 PM',
    check_out: '10:00 AM',
    is_student_friendly: true,
  },
  {
    id: 'h8',
    name: 'Country Inn & Suites by Radisson',
    city: 'Udupi',
    type: 'Luxury',
    rating: 4.6,
    price_min: 4200,
    price_max: 7800,
    address: 'Manipal - Udupi Highway',
    phone: '+91 820 270 1000',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=700&auto=format&fit=crop&q=80',
    amenities: ['Pool', 'Fitness Center', 'Buffet', 'WiFi'],
    check_in: '2:00 PM',
    check_out: '12:00 PM',
    is_student_friendly: false,
  },

  // Moodbidri
  {
    id: 'h9',
    name: 'Soans Holiday Plantation Resort',
    city: 'Moodbidri',
    type: 'Resort',
    rating: 4.4,
    price_min: 2200,
    price_max: 3900,
    address: 'Soans Farm, National Highway, Moodbidri',
    phone: '+91 8258 236 480',
    image: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=700&auto=format&fit=crop&q=80',
    amenities: ['Plantation Tour', 'Eco Stays', 'Fresh Organic Food'],
    check_in: '12:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },
  {
    id: 'h10',
    name: 'Hotel Kadamba Heritage',
    city: 'Moodbidri',
    type: 'Mid-Range',
    rating: 4.1,
    price_min: 1500,
    price_max: 2600,
    address: 'Near Thousand Pillar Basadi, Moodbidri',
    phone: '+91 8258 238 900',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=700&auto=format&fit=crop&q=80',
    amenities: ['Basadi View', 'Vegetarian Kitchen', 'AC Rooms'],
    check_in: '12:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },

  // Karkala
  {
    id: 'h11',
    name: 'Hotel Prakash Heritage',
    city: 'Karkala',
    type: 'Heritage',
    rating: 4.3,
    price_min: 1400,
    price_max: 2500,
    address: 'Near Gomateshwara Hill Road, Karkala',
    phone: '+91 8258 221 345',
    image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=700&auto=format&fit=crop&q=80',
    amenities: ['Hill View', 'AC', 'Parking', 'Coastal Dining'],
    check_in: '12:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },
  {
    id: 'h12',
    name: 'Nitte Valley Hill View Retreat',
    city: 'Karkala',
    type: 'Resort',
    rating: 4.2,
    price_min: 1800,
    price_max: 3200,
    address: 'Nitte Campus Road, Karkala',
    phone: '+91 8258 281 200',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&auto=format&fit=crop&q=80',
    amenities: ['Valley View', 'WiFi', 'Student Lounge', 'Cafe'],
    check_in: '1:00 PM',
    check_out: '11:00 AM',
    is_student_friendly: true,
  },
];

const curatedCuisines = [
  {
    name: 'Neer Dosa',
    desc: 'Thin, lacy rice crepes served with coconut chutney & gassi',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Chicken Gassi',
    desc: 'Traditional coconut and roasted spice coastal chicken curry',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Coastal Fish Thali',
    desc: 'Complete meal with fresh Kingfish curry, rice & pickle',
    image: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Goli Baje (Mangalore Bajji)',
    desc: 'Crispy fried golden fritters made from maida and spiced curd',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Kori Rotti',
    desc: 'Spicy chicken curry served over crispy, wafer-thin dry rice crepes',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Gadbad Ice Cream',
    desc: 'Legendary layered dessert with jelly, dry fruits, nuts & scoops',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Mangalore Buns',
    desc: 'Fluffy, mildly sweet pooris crafted with ripe bananas',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
  },
];

export function FoodPage() {
  const [selectedCity, setSelectedCity] = useState('All');

  // Filter restaurants by city
  const filteredRestaurants = selectedCity === 'All'
    ? curatedRestaurants
    : curatedRestaurants.filter((r) => r.city === selectedCity);

  // Filter hotels by city
  const filteredHotels = selectedCity === 'All'
    ? curatedHotels
    : curatedHotels.filter((h) => h.city === selectedCity);

  return (
    <div className="space-y-12 px-4 py-6 md:px-8">
      <SectionHeader
        title="Food & Lifestyle"
        subtitle="Eat authentic coastal food and discover comfortable stays in Karavali"
        accent="from-orange-600 to-amber-500"
      />

      {/* City Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCity('All')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
            selectedCity === 'All'
              ? 'bg-orange-600 border-orange-600 text-white shadow-lg shadow-orange-600/20'
              : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
          }`}
        >
          📍 All Cities
        </button>
        {['Mangalore', 'Udupi', 'Moodbidri', 'Karkala'].map((cityName) => (
          <button
            key={cityName}
            onClick={() => setSelectedCity(cityName)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
              selectedCity === cityName
                ? 'bg-orange-600 border-orange-600 text-white shadow-lg shadow-orange-600/20'
                : 'bg-white border-orange-200 text-gray-700 hover:bg-orange-50'
            }`}
          >
            {cityName}
          </button>
        ))}
      </div>

      {/* 1. HOTELS & EATERIES (DINING) FIRST */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-gray-900 font-bold text-2xl">Hotels & Restaurants (Dining)</h3>
            <p className="text-gray-600 text-sm">Famous lunch homes, mess, seafood restaurants & tiffin spots</p>
          </div>
          <span className="text-xs text-orange-700 bg-orange-100 border border-orange-200 px-3 py-1 rounded-full font-medium">
            {filteredRestaurants.length} Places Found
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((r) => (
            <GlassCard
              key={r.id}
              className="p-0 overflow-hidden group cursor-pointer border border-orange-200/80 hover:border-orange-500 transition-all duration-300"
              onClick={() => openGoogleMaps(`${r.name}, ${r.address}`)}
            >
              {/* Restaurant Food Photo */}
              <div className="relative h-44 w-full overflow-hidden bg-orange-100">
                <img
                  src={r.image}
                  alt={r.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=600&auto=format&fit=crop&q=80';
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                <div className="absolute top-3 left-3">
                  <Badge color={r.is_local_favorite ? 'emerald' : 'violet'}>
                    {r.is_local_favorite ? 'Local Secret' : 'Popular Spot'}
                  </Badge>
                </div>

                <div className="absolute bottom-3 left-3 text-xs font-semibold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/20">
                  📍 {r.city}
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="text-gray-900 font-bold text-lg group-hover:text-orange-600 transition-colors">
                    {r.name}
                  </div>
                  <div className="text-orange-500 text-xs font-bold">
                    ★ {r.rating}
                  </div>
                </div>

                <div className="text-gray-600 text-xs mt-1">
                  {r.cuisine}
                </div>

                <div className="text-gray-500 text-xs mt-2 flex items-center gap-1.5">
                  <span className="text-gray-500">Address:</span>
                  <span className="text-gray-700 truncate">{r.address}</span>
                </div>

                <div className="mt-4 pt-3 border-t border-orange-100 flex items-center justify-between text-xs text-orange-600 font-medium">
                  <span>Explore on Google Maps</span>
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* 2. HOTEL STAYS & ACCOMMODATIONS SECOND */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-gray-900 font-bold text-2xl">Hotel Stays & Accommodations</h3>
            <p className="text-gray-600 text-sm">Resorts, lodges, student hostels & boutique hotels</p>
          </div>
          <span className="text-xs text-orange-700 bg-orange-100 border border-orange-200 px-3 py-1 rounded-full font-medium">
            {filteredHotels.length} Stays Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => (
            <GlassCard
              key={hotel.id}
              className="p-0 overflow-hidden group cursor-pointer border border-orange-200/80 hover:border-orange-500 transition-all duration-300"
              onClick={() => openGoogleMaps(`${hotel.name}, ${hotel.address}`)}
            >
              {/* Hotel Photo Banner */}
              <div className="relative h-48 w-full overflow-hidden bg-orange-100">
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80';
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge color={
                    hotel.type === 'Luxury' ? 'amber' :
                    hotel.type === 'Hostel' ? 'cyan' :
                    hotel.type === 'Resort' ? 'emerald' :
                    'violet'
                  }>
                    {hotel.type}
                  </Badge>
                  {hotel.is_student_friendly && (
                    <Badge color="rose">Student Friendly</Badge>
                  )}
                </div>

                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 text-orange-400 font-bold text-sm">
                  ₹{hotel.price_min}–₹{hotel.price_max}
                  <span className="text-gray-300 text-xs font-normal"> /night</span>
                </div>
              </div>

              {/* Hotel Details */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-gray-900 font-bold text-lg group-hover:text-orange-600 transition-colors">
                    {hotel.name}
                  </div>
                  <div className="text-orange-700 text-xs font-semibold whitespace-nowrap bg-orange-100 px-2 py-0.5 rounded border border-orange-200">
                    ★ {hotel.rating}
                  </div>
                </div>

                <div className="text-gray-600 text-xs mt-1">
                  📍 {hotel.city} · {hotel.address}
                </div>

                {/* Amenities */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {hotel.amenities.map((a) => (
                    <span
                      key={a}
                      className="text-[11px] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded text-gray-700"
                    >
                      ✓ {a}
                    </span>
                  ))}
                </div>

                {/* Phone & Directions */}
                <div className="mt-4 pt-3 border-t border-orange-100 flex items-center justify-between text-xs">
                  {hotel.phone ? (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`tel:${hotel.phone}`, '_self');
                      }}
                      className="text-gray-600 hover:text-orange-600 transition flex items-center gap-1"
                    >
                      📞 {hotel.phone}
                    </span>
                  ) : (
                    <span className="text-gray-500">Verified Stay</span>
                  )}
                  <span className="text-orange-600 font-semibold group-hover:underline">
                    View on Map →
                  </span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* 3. MUST-TRY COASTAL CUISINES THIRD */}
      <div>
        <div className="mb-4">
          <h3 className="text-gray-900 font-bold text-2xl">Must-Try Coastal Delicacies</h3>
          <p className="text-gray-600 text-sm">Authentic dishes you cannot miss in Tulunadu</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {curatedCuisines.map((c) => (
            <GlassCard
              key={c.name}
              className="p-3 group cursor-pointer border border-orange-200/80 hover:border-orange-500 transition-all duration-200"
              onClick={() => openGoogleMaps(`${c.name} Mangalore Udupi`)}
            >
              <div className="relative h-32 w-full rounded-xl overflow-hidden mb-3 bg-orange-100">
                <img
                  src={c.image}
                  alt={c.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-2 left-2 text-white font-bold text-sm">
                  {c.name}
                </div>
              </div>
              <p className="text-gray-600 text-xs line-clamp-2 leading-relaxed">
                {c.desc}
              </p>
              <div className="mt-2 text-[11px] text-orange-600 font-medium group-hover:underline">
                Find where to eat →
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
