// Otoro Club — preferred venues. The single source of venue facts (Dec 20 2026, OTO-100).
//
// This file is NOT served (data/ is in .vercelignore). build.mjs reads it and writes
// only what the browser needs into the pages: the venue map list (<!--@venuemap-->)
// and the activation builder's venue cards (<!--@actvenues-->).
//
//   published: false  -> gone from the list, the map and the builder.
//   showAddress: false -> "Address on request", no Directions, and the pin sits on the
//                         neighbourhood (areaLat/areaLng). The street address and exact
//                         coordinates are stripped at build time and never reach a page.
//   type               -> 'venue' today; later 'artist', 'supplier', 'bar'. Type filters
//                         appear only once more than one type is published.
//   builder            -> a number: listed as a card, in that order, in "Build your activation" (/occasions/corporate#brand).
//   logo               -> optional venue logo, a LIGHT mark on transparent (shown as is on green,
//                         printed dark on the builder's white cards). Decorative: the name is text.
//   photo              -> a file in assets/library (thumb + full), or a site path. Never use
//                         one venue's photo on another. No photo: the card is text only.
//
// Coordinates: looked up once with OpenStreetMap Nominatim (Dec 20 2026), checked
// against street and neighbourhood. Not from Google Maps. null = not found; no pin.
// Capacities differ between our documents: confirm before quoting a number.

export default [
  {
    id: "roam", type: "venue", name: "ROAM Homeware", area: "La Jolla",
    address: "5661 La Jolla Blvd, La Jolla, CA 92037",
    lat: 32.8150073, lng: -117.2701643, areaLat: 32.8458529, areaLng: -117.2575702, // 5661 La Jolla Blvd, Bird Rock
    capacity: 200, room: "",
    note: "Dinner Circle, 2026",
    photo: "roam-homeware27.jpg", photoAlt: "The crowd at the cutting at ROAM Homeware.",
    showAddress: true, published: true, builder: 2,
  },
  {
    id: "lotus", type: "venue", name: "The Lotus House", area: "La Jolla",
    // Not the similarly named places in North Park or Clairemont.
    address: "7799 Starlight Dr, La Jolla, CA 92037",
    lat: 32.8519172, lng: -117.24294, areaLat: 32.8458529, areaLng: -117.2575702, // Starlight Dr, Hidden Valley
    capacity: 100, room: "",
    note: "",
    photo: "/assets/photos/venues/lotus-house.jpg", photoThumb: "/assets/photos/venues/lotus-house-thumb.jpg",
    photoAlt: "The Lotus House on the hillside in La Jolla at sunset.",
    showAddress: true, published: true, builder: 4,
  },
  {
    id: "medina", type: "venue", name: "Medina Art Studios", area: "Pacific Beach",
    address: "4502 Cass St, Second Floor, San Diego, CA 92109",
    lat: 32.797606, lng: -117.252211, areaLat: 32.7978268, areaLng: -117.2403183, // 4502 Cass St, Pacific Beach
    capacity: 40, room: "",
    note: "Sushi + Art Nites 1 and 2, 2026",
    photo: "/assets/photos/venues/medina-art-studios.jpg", photoThumb: "/assets/photos/venues/medina-art-studios-thumb.jpg",
    photoAlt: "A bright room at Medina Art Studios with sheer curtains, a lounge chair and a tall mirror.",
    showAddress: true, published: true, builder: 3,
  },
  {
    id: "tori", type: "venue", name: "Tori Cafe", area: "East Village",
    address: "1100 F St, San Diego, CA 92101",
    lat: 32.71373, lng: -117.154535, areaLat: 32.713731, areaLng: -117.1536398, // 1100 F St, East Village
    capacity: 80, room: "",
    note: "Tuna Test Kitchen, 2026",
    photo: "tuna-test-kitchen9.jpg", photoAlt: "Tori Cafe, the full room.",
    showAddress: true, published: true, builder: 1,
  },
  {
    id: "granger", type: "venue", name: "The Granger Hotel", area: "Gaslamp",
    address: "964 Fifth Ave, San Diego, CA 92101",
    lat: 32.7154912, lng: -117.1604523, areaLat: 32.7114994, areaLng: -117.1601398, // 964 5th Ave, Gaslamp Quarter
    capacity: 40, room: "Parlor",
    logo: "/assets/photos/venues/logos/granger-hotel.png",
    note: "",
    photo: "/assets/photos/venues/granger-hotel.jpg", photoAlt: "The Granger Hotel, downtown, at dusk.",
    showAddress: true, published: true, builder: 6,
  },
  {
    id: "guild", type: "venue", name: "The Guild Hotel", area: "Downtown",
    address: "500 W Broadway, San Diego, CA 92101",
    lat: 32.7160045, lng: -117.1677154, areaLat: 32.7089266, areaLng: -117.1642635, // 500 W Broadway, Core–Columbia
    capacity: 20, room: "Penthouse",
    logo: "/assets/photos/venues/logos/guild-hotel.svg",
    note: "",
    photo: "/assets/photos/venues/guild-hotel.jpg", photoAlt: "The Guild Hotel, downtown.",
    showAddress: true, published: true, builder: 5,
  },
  {
    id: "heroic", type: "venue", name: "Heroic Athletic Club", area: "East Village",
    address: "1460 Island Ave, San Diego, CA 92101",
    lat: 32.7105355, lng: -117.1509923, areaLat: 32.713731, areaLng: -117.1536398, // 1460 Island Ave, East Village
    capacity: 200, room: "",
    logo: "/assets/photos/venues/logos/heroic-athletic-club.png",
    note: "",
    photo: "/assets/photos/venues/heroic-athletic-club.jpg", photoThumb: "/assets/photos/venues/heroic-athletic-club-thumb.jpg",
    photoAlt: "Inside Heroic Athletic Club: timber beams over indoor courts, with a display case in front.",
    showAddress: true, published: true, builder: false,
  },
  {
    id: "kiku", type: "venue", name: "Kiku Room", area: "Little Italy",
    address: "2812 Kettner Blvd, San Diego, CA 92101",
    lat: 32.7329564, lng: -117.173589, areaLat: 32.723274, areaLng: -117.1682733, // 2812 Kettner Blvd (OSM: Five Points / Middletown)
    capacity: 100, room: "",
    note: "Bastian Colores Art Show, 2026",
    photo: "kiku-room2.jpg", photoAlt: "The room at Kiku Room during the Bastian Colores Art Show.",
    showAddress: true, published: true, builder: false,
  },
  {
    id: "coast", type: "venue", name: "Coast Aviation Center", area: "Montgomery Field",
    // Always "Coast Aviation Center" on the site, never "Hangar 858".
    address: "3760 Glenn H Curtiss Rd, San Diego, CA 92123",
    lat: null, lng: null, areaLat: 32.8149052, areaLng: -117.1403205, // address not found in OpenStreetMap (Dec 20 2026)
    capacity: 300, room: "",
    note: "",
    photo: "/assets/photos/venues/coast-aviation-center.jpg", photoThumb: "/assets/photos/venues/coast-aviation-center-thumb.jpg",
    photoAlt: "Coast Aviation Center at dusk, with aircraft lined up on the ramp outside the hangar.",
    showAddress: true, published: true, builder: false,
  },
];
