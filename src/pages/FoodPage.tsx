import { useState, useMemo, useCallback } from 'react';
import { GlassCard, Badge, SectionHeader } from '../components/UI';
import { PlaceEngagementModal } from '../components/PlaceEngagementModal';
import { useAuth } from '../hooks/useAuth';
import { useCities, useFavorites, useHotels, useRestaurants } from '../hooks/useData';
import { openGoogleMaps } from '../lib/utils';

const DEFAULT_RESTAURANT_IMAGE =
  'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=600&auto=format&fit=crop&q=80';
const DEFAULT_HOTEL_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format&fit=crop&q=80';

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
  const [reviewTarget, setReviewTarget] = useState<{
    type: 'restaurant' | 'hotel';
    id: string;
    name: string;
    city: string;
  } | null>(null);

  const { user } = useAuth();
  const { cities } = useCities();
  const { restaurants, loading: restaurantsLoading } = useRestaurants();
  const { hotels, loading: hotelsLoading } = useHotels();
  const { isFavorite, toggleFavorite } = useFavorites(user?.id);

  const cityNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of cities) {
      map[c.id] = c.name;
    }
    return map;
  }, [cities]);

  const resolveCityName = useCallback(
    (cityId: string, fallbackCity?: string) =>
      fallbackCity || cityNameById[cityId] || 'Coastal Karnataka',
    [cityNameById]
  );

  const filteredRestaurants = useMemo(
    () =>
      selectedCity === 'All'
        ? restaurants
        : restaurants.filter((r) => resolveCityName(r.city_id, r.city) === selectedCity),
    [restaurants, selectedCity, resolveCityName]
  );

  const filteredHotels = useMemo(
    () =>
      selectedCity === 'All'
        ? hotels
        : hotels.filter((h) => resolveCityName(h.city_id, h.city) === selectedCity),
    [hotels, selectedCity, resolveCityName]
  );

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

        {restaurantsLoading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((r) => {
              const cityLabel = resolveCityName(r.city_id, r.city);
              const fav = isFavorite('restaurant', r.id);
              const imgSrc = r.image_url || DEFAULT_RESTAURANT_IMAGE;

              return (
                <GlassCard
                  key={r.id}
                  className="p-0 overflow-hidden group border border-orange-200/80 hover:border-orange-500 transition-all duration-300"
                >
                  {/* Restaurant Food Photo */}
                  <div
                    onClick={() => openGoogleMaps(`${r.name}, ${r.address || cityLabel}`)}
                    className="relative h-44 w-full overflow-hidden bg-orange-100 cursor-pointer"
                  >
                    <img
                      src={imgSrc}
                      alt={r.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_RESTAURANT_IMAGE;
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                    <div className="absolute top-3 left-3">
                      <Badge color={r.is_local_favorite ? 'emerald' : 'violet'}>
                        {r.is_local_favorite ? 'Local Secret' : 'Popular Spot'}
                      </Badge>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite({
                          target_type: 'restaurant',
                          target_id: r.id,
                          target_name: r.name,
                          city: cityLabel,
                          image_url: imgSrc,
                        }).catch(() => {});
                      }}
                      aria-label={fav ? 'Remove from favorites' : 'Save restaurant'}
                      className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 border border-orange-200 flex items-center justify-center text-sm shadow-sm hover:scale-110 transition"
                    >
                      {fav ? '❤️' : '🤍'}
                    </button>

                    <div className="absolute bottom-3 left-3 text-xs font-semibold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/20">
                      📍 {cityLabel}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        onClick={() => openGoogleMaps(`${r.name}, ${r.address || cityLabel}`)}
                        className="cursor-pointer text-gray-900 font-bold text-lg group-hover:text-orange-600 transition-colors"
                      >
                        {r.name}
                      </div>
                      <div className="text-orange-500 text-xs font-bold whitespace-nowrap">
                        ★ {r.rating}
                      </div>
                    </div>

                    <div className="text-gray-600 text-xs mt-1">
                      {r.cuisine} {r.price_range ? `· ${r.price_range}` : ''}
                    </div>

                    {r.address && (
                      <div className="text-gray-500 text-xs mt-2 flex items-center gap-1.5">
                        <span className="text-gray-500">Address:</span>
                        <span className="text-gray-700 truncate">{r.address}</span>
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-orange-100 flex items-center justify-between text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => openGoogleMaps(`${r.name}, ${r.address || cityLabel}`)}
                        className="text-orange-600 hover:underline"
                      >
                        Explore on Maps →
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setReviewTarget({
                            type: 'restaurant',
                            id: r.id,
                            name: r.name,
                            city: cityLabel,
                          })
                        }
                        className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-orange-700 hover:bg-orange-100 transition"
                      >
                        ★ Reviews
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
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

        {hotelsLoading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => {
              const cityLabel = resolveCityName(hotel.city_id, hotel.city);
              const fav = isFavorite('hotel', hotel.id);
              const imgSrc = hotel.image_url || DEFAULT_HOTEL_IMAGE;

              return (
                <GlassCard
                  key={hotel.id}
                  className="p-0 overflow-hidden group border border-orange-200/80 hover:border-orange-500 transition-all duration-300"
                >
                  {/* Hotel Photo Banner */}
                  <div
                    onClick={() => openGoogleMaps(`${hotel.name}, ${hotel.address}`)}
                    className="relative h-48 w-full overflow-hidden bg-orange-100 cursor-pointer"
                  >
                    <img
                      src={imgSrc}
                      alt={hotel.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_HOTEL_IMAGE;
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute top-3 left-3 flex gap-2">
                      <Badge
                        color={
                          hotel.type === 'Luxury'
                            ? 'amber'
                            : hotel.type === 'Hostel'
                              ? 'cyan'
                              : hotel.type === 'Resort'
                                ? 'emerald'
                                : 'violet'
                        }
                      >
                        {hotel.type}
                      </Badge>
                      {hotel.is_student_friendly && <Badge color="rose">Student Friendly</Badge>}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite({
                          target_type: 'hotel',
                          target_id: hotel.id,
                          target_name: hotel.name,
                          city: cityLabel,
                          image_url: imgSrc,
                        }).catch(() => {});
                      }}
                      aria-label={fav ? 'Remove stay from favorites' : 'Save stay'}
                      className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 border border-orange-200 flex items-center justify-center text-sm shadow-sm hover:scale-110 transition"
                    >
                      {fav ? '❤️' : '🤍'}
                    </button>

                    <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 text-orange-400 font-bold text-sm">
                      {hotel.currency || '₹'}
                      {hotel.price_per_night_min}–{hotel.currency || '₹'}
                      {hotel.price_per_night_max}
                      <span className="text-gray-300 text-xs font-normal"> /night</span>
                    </div>
                  </div>

                  {/* Hotel Details */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        onClick={() => openGoogleMaps(`${hotel.name}, ${hotel.address}`)}
                        className="cursor-pointer text-gray-900 font-bold text-lg group-hover:text-orange-600 transition-colors"
                      >
                        {hotel.name}
                      </div>
                      <div className="text-orange-700 text-xs font-semibold whitespace-nowrap bg-orange-100 px-2 py-0.5 rounded border border-orange-200">
                        ★ {hotel.rating}
                      </div>
                    </div>

                    <div className="text-gray-600 text-xs mt-1">
                      📍 {cityLabel} · {hotel.address}
                    </div>

                    {/* Amenities */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(hotel.amenities || []).map((a) => (
                        <span
                          key={a}
                          className="text-[11px] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded text-gray-700"
                        >
                          ✓ {a}
                        </span>
                      ))}
                    </div>

                    {/* Phone, Reviews & Directions */}
                    <div className="mt-4 pt-3 border-t border-orange-100 flex items-center justify-between gap-2 text-xs">
                      {hotel.phone ? (
                        <button
                          type="button"
                          onClick={() => window.open(`tel:${hotel.phone}`, '_self')}
                          className="text-gray-600 hover:text-orange-600 transition flex items-center gap-1"
                        >
                          📞 {hotel.phone}
                        </button>
                      ) : (
                        <span className="text-gray-500">Verified Stay</span>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setReviewTarget({
                              type: 'hotel',
                              id: hotel.id,
                              name: hotel.name,
                              city: cityLabel,
                            })
                          }
                          className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-orange-700 hover:bg-orange-100 transition font-medium"
                        >
                          ★ Reviews
                        </button>
                        <button
                          type="button"
                          onClick={() => openGoogleMaps(`${hotel.name}, ${hotel.address}`)}
                          className="text-orange-600 font-semibold hover:underline"
                        >
                          Map →
                        </button>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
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
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80';
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-2 left-2 text-white font-bold text-sm">{c.name}</div>
              </div>
              <p className="text-gray-600 text-xs line-clamp-2 leading-relaxed">{c.desc}</p>
              <div className="mt-2 text-[11px] text-orange-600 font-medium group-hover:underline">
                Find where to eat →
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {reviewTarget && (
        <PlaceEngagementModal
          targetType={reviewTarget.type}
          targetId={reviewTarget.id}
          targetName={reviewTarget.name}
          city={reviewTarget.city}
          onClose={() => setReviewTarget(null)}
        />
      )}
    </div>
  );
}
