const fs = require('fs');
const path = require('path');

const activities = {
  "Paris": [
    { name: "Eiffel Tower Summit & Champagne", category: "Sightseeing", duration: "2-3 hours", cost: 65, rating: 4.9, img: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=800&auto=format&fit=crop&q=80", desc: "Ascend to the summit for panoramic views of Paris with French champagne." },
    { name: "Louvre Museum Masterpieces Tour", category: "Culture", duration: "3 hours", cost: 75, rating: 4.8, img: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800&auto=format&fit=crop&q=80", desc: "Skip-the-line walkthrough of the Mona Lisa and Venus de Milo." },
    { name: "Seine River Sunset Dinner Cruise", category: "Food", duration: "2.5 hours", cost: 110, rating: 4.9, img: "https://images.unsplash.com/photo-1509439581779-6298f75bf6e5?w=800&auto=format&fit=crop&q=80", desc: "Enjoy a 3-course gourmet dinner gliding past illuminated bridges." },
    { name: "Montmartre & Sacré-Cœur Food Walk", category: "Food", duration: "3 hours", cost: 55, rating: 4.7, img: "https://images.unsplash.com/photo-1520939817895-060bdef4ad1b?w=800&auto=format&fit=crop&q=80", desc: "Taste artisan cheeses, warm baguettes, and macarons." },
    { name: "Palace of Versailles Grand Tour", category: "Culture", duration: "Half day", cost: 45, rating: 4.8, img: "https://images.unsplash.com/photo-1584467541268-b040f83be3fd?w=800&auto=format&fit=crop&q=80", desc: "Marvel at the Hall of Mirrors and majestic Royal Gardens." }
  ],
  "Tokyo": [
    { name: "Shibuya Crossing & Sky Night Tour", category: "Entertainment", duration: "3 hours", cost: 50, rating: 4.9, img: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=800&auto=format&fit=crop&q=80", desc: "Experience the pulse of Tokyo and secret izakayas in Shinjuku." },
    { name: "Tsukiji Outer Market Food Tour", category: "Food", duration: "2.5 hours", cost: 60, rating: 4.9, img: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80", desc: "Taste fresh nigiri sushi, tamagoyaki, wagyu, and matcha treats." },
    { name: "Senso-ji Temple & Rickshaw Tour", category: "Culture", duration: "2 hours", cost: 40, rating: 4.8, img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80", desc: "Visit Tokyo's oldest Buddhist temple and ride through Asakusa." },
    { name: "teamLab Planets Digital Art", category: "Culture", duration: "2.5 hours", cost: 38, rating: 4.9, img: "https://images.unsplash.com/photo-1508873696983-2df5293cb32f?w=800&auto=format&fit=crop&q=80", desc: "Wade through water and walk through infinite crystal worlds." },
    { name: "Akihabara Pop Culture Safari", category: "Shopping", duration: "2 hours", cost: 30, rating: 4.6, img: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=80", desc: "Explore multi-level retro gaming, anime arcades, and collectables." }
  ],
  "Rome": [
    { name: "Colosseum Arena & Forum Underground", category: "Culture", duration: "3 hours", cost: 70, rating: 4.9, img: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=800&auto=format&fit=crop&q=80", desc: "Step directly onto the gladiator arena floor and Roman Senate ruins." },
    { name: "Vatican Museums & Sistine Chapel", category: "Sightseeing", duration: "3.5 hours", cost: 80, rating: 4.8, img: "https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=800&auto=format&fit=crop&q=80", desc: "Gaze up at Michelangelo's Sistine Chapel and St. Peter's Basilica." },
    { name: "Trastevere Pasta & Wine Crawl", category: "Food", duration: "3 hours", cost: 65, rating: 4.9, img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80", desc: "Taste authentic carbonara, cacio e pepe, supplì, and fine wines." },
    { name: "Trevi Fountain & Gelato Walking Tour", category: "Sightseeing", duration: "1.5 hours", cost: 20, rating: 4.7, img: "https://images.unsplash.com/photo-1525874684015-58379d421a52?w=800&auto=format&fit=crop&q=80", desc: "Toss a coin into Trevi Fountain and sample Rome's top artisanal gelato." }
  ],
  "Barcelona": [
    { name: "Sagrada Família Towers & Basilica Tour", category: "Culture", duration: "2 hours", cost: 45, rating: 4.9, img: "https://images.unsplash.com/photo-1561632669-7f55f7975606?w=800&auto=format&fit=crop&q=80", desc: "Admire Gaudí's masterpiece with tower elevator views of Barcelona." },
    { name: "Park Güell Sunset Walk", category: "Sightseeing", duration: "2 hours", cost: 25, rating: 4.7, img: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&auto=format&fit=crop&q=80", desc: "Wander past colorful ceramic lizards and serpentine benches." },
    { name: "Gothic Quarter Tapas Crawl", category: "Food", duration: "3 hours", cost: 55, rating: 4.8, img: "https://images.unsplash.com/photo-1515443961218-a51367888e4b?w=800&auto=format&fit=crop&q=80", desc: "Sample Jamón Ibérico, patatas bravas, and sangria in historic alleys." },
    { name: "Barceloneta Beach Sailing Cruise", category: "Adventure", duration: "2 hours", cost: 65, rating: 4.8, img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80", desc: "Sail on a luxury catamaran along the Mediterranean coastline." }
  ],
  "New York City": [
    { name: "Summit One Vanderbilt Skyline", category: "Sightseeing", duration: "2 hours", cost: 52, rating: 4.9, img: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=800&auto=format&fit=crop&q=80", desc: "Interactive glass ledges with skyline views of the Empire State." },
    { name: "Central Park Bike Tour", category: "Nature", duration: "2.5 hours", cost: 40, rating: 4.7, img: "https://images.unsplash.com/photo-1568515045052-f9a854d70bfd?w=800&auto=format&fit=crop&q=80", desc: "Ride through Bethesda Terrace, Bow Bridge, and Strawberry Fields." },
    { name: "Broadway Musical Show", category: "Entertainment", duration: "3 hours", cost: 140, rating: 4.9, img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80", desc: "World-class musical theater experience in the heart of Times Square." }
  ],
  "Bali": [
    { name: "Mount Batur Sunrise Volcano Hike", category: "Adventure", duration: "Half day", cost: 45, rating: 4.9, img: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&auto=format&fit=crop&q=80", desc: "Hike an active volcano in pre-dawn darkness to watch the golden sunrise." },
    { name: "Ubud Monkey Forest & Rice Terraces", category: "Nature", duration: "4 hours", cost: 30, rating: 4.8, img: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800&auto=format&fit=crop&q=80", desc: "Visit sacred temple macaques and swing over Tegallalang terraces." },
    { name: "Nusa Penida Manta Ray Snorkeling", category: "Adventure", duration: "Full day", cost: 75, rating: 4.9, img: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&auto=format&fit=crop&q=80", desc: "Swim with giant manta rays and explore Kelingking T-Rex cliff." }
  ]
};

// Fill general defaults for other cities
const genericCategories = [
  { name: "City Highlights & Landmark Walk", cat: "Sightseeing", cost: 35, dur: "2.5 hours" },
  { name: "Local Street Food & Market Tour", cat: "Food", cost: 45, dur: "3 hours" },
  { name: "Historical Museum & Heritage Tour", cat: "Culture", cost: 30, dur: "2 hours" },
  { name: "Scenic Coastal / Panoramic Excursion", cat: "Adventure", cost: 60, dur: "4 hours" }
];

fs.writeFileSync(path.join(__dirname, 'activities_data.json'), JSON.stringify(activities, null, 2), 'utf8');
console.log('Activities data written successfully.');
