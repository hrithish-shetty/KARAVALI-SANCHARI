
export interface Destination {
  id?: string;
  name: string;
  desc: string;
  location: string;
  city: string;
  category: 'Nature' | 'Culture' | 'History';
  localImage: string;
  onlineImage: string;
  openingHours?: string;
  entryFee?: string;
  googleMapsUrl?: string;
}

export const exploreData: Destination[] = [
  // NATURE
  {
  name: 'Panambur Beach',
  category: 'Nature',
  city: 'Mangalore',
  location: 'Mangalore',
  desc: 'Golden sands and beautiful sunsets of the Arabian Sea.',
  localImage: '/images/explore/panambur-beach.jpg',
  onlineImage: ''
},
  {
    name: 'Surfing at Sasihithlu & Mulki',
    desc: "Known as India's surfing hub, attracting beginners and experienced surfers.",
    location: 'Mulki',
    city: 'Mangalore',
    category: 'Nature',
    localImage: '/images/explore/sasihithlu-surfing.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=900',
  },
  {
    name: 'Mangrove & Backwater Kayaking',
    desc: 'Explore calm palm-fringed waters near Kemmannu and Shambhavi backwaters.',
    location: 'Udupi / Mulki',
    city: 'Udupi',
    category: 'Nature',
    localImage: '/images/explore/backwater-kayaking.webp',
    onlineImage: 'https://images.unsplash.com/photo-1472745942893-4b9f730c7668?w=900',
  },
  {
    name: 'Konajekallu',
    desc: 'A monolithic rock peak with scenic trekking trails and panoramic views.',
    location: 'Moodbidri',
    city: 'Moodbidri',
    category: 'Nature',
    localImage: '/images/explore/konajekallu.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900',
  },
  {
    name: 'Island Hopping & Sea Walks at Malpe',
    desc: "Explore St. Mary's Island and its remarkable hexagonal basalt formations.",
    location: 'Malpe',
    city: 'Udupi',
    category: 'Nature',
    localImage: '/images/explore/malpe-island.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=900',
  },
  {
    name: 'Eco-Beach Lounging at Padubidri',
    desc: 'A Blue Flag beach with clean sands and beautiful sunset walkways.',
    location: 'Padubidri',
    city: 'Udupi',
    category: 'Nature',
    localImage: '/images/explore/padubidri-beach.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=900',
  },
  {
    name: 'Kapu Beach & Lighthouse',
    desc: 'A scenic beach featuring a historic lighthouse and coastal views.',
    location: 'Udupi',
    city: 'Udupi',
    category: 'Nature',
    localImage: '/images/explore/kapu-lighthouse.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1498307833015-e7b400441eb8?w=900',
  },
  {
    name: 'Parpale Mountain (Sunset Point)',
    desc: 'A scenic hill near Attur offering views of Karkala and beautiful sunsets.',
    location: 'Nitte Parapady',
    city: 'Karkala',
    category: 'Nature',
    localImage: '/images/explore/parpale-mountain.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900',
  },
  {
    name: 'Parapaadi Arbi Falls',
    desc: 'A seasonal waterfall tucked away between Karkala and Nitte.',
    location: 'Nitte Parapady',
    city: 'Karkala',
    category: 'Nature',
    localImage: '/images/explore/parapaadi-falls.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900',
  },

  // CULTURE
  {
    name: 'Yakshagana',
    desc: 'Traditional theatre with colourful costumes, music and mythological stories.',
    location: 'Coastal Karnataka',
    city: 'All',
    category: 'Culture',
    localImage: '/images/explore/yakshagana.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=900',
  },
  {
    name: 'Pili Vesha (Tiger Dance)',
    desc: 'A famous folk performance associated with Dasara celebrations.',
    location: 'Mangalore',
    city: 'Mangalore',
    category: 'Culture',
    localImage: '/images/explore/pili-vesha.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=900',
  },
  {
    name: 'Kambala Buffalo Race',
    desc: 'Traditional buffalo racing through muddy paddy fields.',
    location: 'Mangalore',
    city: 'Mangalore',
    category: 'Culture',
    localImage: '/images/explore/kambala.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900',
  },
  {
    name: 'Bhoota Kola',
    desc: 'A traditional Tulu ritual performance honouring local guardian spirits.',
    location: 'Tulunadu',
    city: 'All',
    category: 'Culture',
    localImage: '/images/explore/bhoota-kola.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900',
  },

  // HISTORY
  {
    name: 'Saavira Kambada Basadi',
    desc: 'The famous Thousand Pillar Jain Temple with intricate carvings.',
    location: 'Moodbidri',
    city: 'Moodbidri',
    category: 'History',
    localImage: '/images/explore/saavira-kambada.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=900',
  },
  {
    name: 'Gomateshwara Statue',
    desc: 'A 42-foot monolithic statue of Bahubali on a hilltop.',
    location: 'Karkala',
    city: 'Karkala',
    category: 'History',
    localImage: '/images/explore/gomateshwara.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=900',
  },
  {
    name: 'Kadri Manjunatha Temple',
    desc: 'An ancient temple showcasing historic architecture and spiritual heritage.',
    location: 'Mangalore',
    city: 'Mangalore',
    category: 'History',
    localImage: '/images/explore/kadri-temple.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=900',
  },
  {
    name: 'Sultan Bathery',
    desc: 'An old stone watchtower associated with Tipu Sultan.',
    location: 'Mangalore',
    city: 'Mangalore',
    category: 'History',
    localImage: '/images/explore/sultan-bathery.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?w=900',
  },
  {
    name: 'Chowter Palace',
    desc: 'Traditional Tulunadu wooden architecture associated with the Chowta dynasty.',
    location: 'Moodbidri',
    city: 'Moodbidri',
    category: 'History',
    localImage: '/images/explore/chowter-palace.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900',
  },
  {
    name: 'Chaturmukha Basadi',
    desc: 'A symmetrical granite Jain temple completed in 1586 AD.',
    location: 'Karkala',
    city: 'Karkala',
    category: 'History',
    localImage: '/images/explore/chaturmukha-basadi.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1545126178-862cdb469409?w=900',
  },
  {
    name: 'Milagres Church',
    desc: 'A historic church with Portuguese colonial architectural influences.',
    location: 'Mangalore',
    city: 'Mangalore',
    category: 'History',
    localImage: '/images/explore/milagres-church.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1548625149-720134c8f4e7?w=900',
  },
  {
    name: 'Hasta Shilpa Heritage Village',
    desc: 'An open-air museum featuring restored traditional mansions and artefacts.',
    location: 'Manipal',
    city: 'Udupi',
    category: 'History',
    localImage: '/images/explore/hasta-shilpa.jpg',
    onlineImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900',
  },
];
