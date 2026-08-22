const fs = require('fs');
const path = require('path');

const cities = [
  { name: 'Paris', country: 'France', region: 'Europe', desc: 'The City of Light with art, fashion, and gastronomy.', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.9 },
  { name: 'Tokyo', country: 'Japan', region: 'Asia', desc: 'Futuristic neon skyline meets ancient shrines.', img: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 5.0 },
  { name: 'Rome', country: 'Italy', region: 'Europe', desc: 'Millennia of ancient architecture and Roman cuisine.', img: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1000&auto=format&fit=crop&q=80', cost: 2, pop: 4.9 },
  { name: 'Barcelona', country: 'Spain', region: 'Europe', desc: 'Gaudí architecture, golden beaches, and tapas.', img: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1000&auto=format&fit=crop&q=80', cost: 2, pop: 4.8 },
  { name: 'New York City', country: 'USA', region: 'North America', desc: 'Broadway, iconic skyline, and vibrant culture.', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.9 },
  { name: 'Bali', country: 'Indonesia', region: 'Asia', desc: 'Tropical rice paddies, spiritual temples, and surf.', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000&auto=format&fit=crop&q=80', cost: 1, pop: 4.9 },
  { name: 'London', country: 'UK', region: 'Europe', desc: 'Royal history, museums, and Thames river life.', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.8 },
  { name: 'Kyoto', country: 'Japan', region: 'Asia', desc: 'Zen rock gardens, torii gates, and bamboo groves.', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1000&auto=format&fit=crop&q=80', cost: 2, pop: 4.9 },
  { name: 'Cape Town', country: 'South Africa', region: 'Africa', desc: 'Table Mountain, coastal vistas, and winelands.', img: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=1000&auto=format&fit=crop&q=80', cost: 2, pop: 4.8 },
  { name: 'Sydney', country: 'Australia', region: 'Oceania', desc: 'Opera House, Bondi Beach, and vibrant harbor.', img: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.8 },
  { name: 'Dubai', country: 'UAE', region: 'Middle East', desc: 'Burj Khalifa, desert safaris, and luxury marina.', img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.8 },
  { name: 'Cairo', country: 'Egypt', region: 'Africa', desc: 'Giza Pyramids, Sphinx, and historic Nile cruises.', img: 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=1000&auto=format&fit=crop&q=80', cost: 1, pop: 4.7 },
  { name: 'Rio de Janeiro', country: 'Brazil', region: 'South America', desc: 'Christ the Redeemer, Copacabana, and samba beats.', img: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1000&auto=format&fit=crop&q=80', cost: 1, pop: 4.8 },
  { name: 'Bangkok', country: 'Thailand', region: 'Asia', desc: 'Grand Palace, floating markets, and street food.', img: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=1000&auto=format&fit=crop&q=80', cost: 1, pop: 4.8 },
  { name: 'Reykjavik', country: 'Iceland', region: 'Europe', desc: 'Northern lights, geothermal lagoons, and glaciers.', img: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.9 },
  { name: 'Mumbai', country: 'India', region: 'Asia', desc: 'Gateway of India, Marine Drive, and Bollywood pulse.', img: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=1000&auto=format&fit=crop&q=80', cost: 1, pop: 4.7 },
  { name: 'Amsterdam', country: 'Netherlands', region: 'Europe', desc: 'Canals, Rijksmuseum, and world-famous cycling.', img: 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.8 },
  { name: 'Singapore', country: 'Singapore', region: 'Asia', desc: 'Gardens by the Bay, Supertrees, and hawker feasts.', img: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.9 },
  { name: 'Florence', country: 'Italy', region: 'Europe', desc: 'Renaissance Duomo, Uffizi masterpieces, and wine.', img: 'https://images.unsplash.com/photo-1543429776-2782fc8e1acd?w=1000&auto=format&fit=crop&q=80', cost: 2, pop: 4.9 },
  { name: 'Santorini', country: 'Greece', region: 'Europe', desc: 'Caldera cliffside villages and iconic blue domes.', img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1000&auto=format&fit=crop&q=80', cost: 3, pop: 4.9 }
];

fs.writeFileSync(path.join(__dirname, 'cities_data.json'), JSON.stringify(cities, null, 2), 'utf8');
console.log('Cities data written successfully.');
