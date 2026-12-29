/**
 * Azure Palms Resort & Spa — Resort Metadata, Viewpoints & Tour Catalog
 */
window.RESORT_DATA = {
  brand: "Azure Palms Resort & Spa",

  viewpoints: [
    {
      id: "entrance",
      label: "Entrance",
      icon: "arch",
      pos: "0 2.5 45.5",
      rot: "-3 0 0",
      infoId: "reception"
    },
    {
      id: "reception",
      label: "Reception",
      icon: "lobby",
      pos: "0 1.8 22.8",
      rot: "-3 0 0",
      infoId: "reception"
    },
    {
      id: "pool",
      label: "Pool & Spa",
      icon: "pool",
      pos: "0 2.2 11.4",
      rot: "-10 0 0",
      infoId: "pool"
    },
    {
      id: "chalet",
      label: "Chalet Suite",
      icon: "bed",
      pos: "-17.2 2.0 2.0",
      rot: "-6 90 0",
      infoId: "chalet"
    },
    {
      id: "restaurant",
      label: "Restaurant",
      icon: "dining",
      pos: "14.2 2.2 2.0",
      rot: "-5 -90 0",
      infoId: "restaurant"
    },
    {
      id: "garden",
      label: "Koi Garden",
      icon: "garden",
      pos: "-1.5 2.0 -16.8",
      rot: "-8 -6 0",
      infoId: "garden"
    },
    {
      id: "conference",
      label: "Conference",
      icon: "conf",
      pos: "11.2 2.2 -18.0",
      rot: "-4 -90 0",
      infoId: "conference"
    },
    {
      id: "aerial",
      label: "Aerial View",
      icon: "drone",
      pos: "0 31.0 48.0",
      rot: "-34 0 0",
      infoId: null
    }
  ],

  facilities: {
    reception: {
      id: "reception",
      badge: "Welcome Hub",
      title: "Grand Reception & Concierge",
      subtitle: "24-Hour Guest Arrival Pavilion",
      description:
        "An open-air tropical limestone lobby framing direct sightlines through the resort courtyard to the tiered fountain and lagoon pool. Features express digital check-in, plush lounge seating, luggage concierge, and an interactive resort directory.",
      hours: "Open 24 Hours",
      rate: "Complimentary Welcome Drink",
      amenities: [
        "Automated Sliding Glass Doors",
        "Express Check-In & Concierge Desk",
        "Luggage Bellhop & Shuttle Transfers",
        "Lounge Seating & Resort Directory"
      ],
      actions: [
        { label: "Toggle Entrance Door", type: "door", target: "door-reception" },
        { label: "Toggle Ceiling Fan", type: "fan", target: "fan-reception" },
        { label: "Step Inside Lobby", type: "view", target: "reception" }
      ]
    },
    pool: {
      id: "pool",
      badge: "Centerpiece",
      title: "Lagoon Pool & Relaxation Deck",
      subtitle: "Heated Turquoise Courtyard Pool",
      description:
        "Our signature 14-meter mosaic-tiled swimming pool is bordered by warm travertine sun decks, reclining teak loungers, shaded canvas umbrellas, and a VIP cabana. A classic three-tier travertine fountain greets guests at the south terrace.",
      hours: "6:00 AM – 10:00 PM Daily",
      rate: "Included for Resort Guests",
      amenities: [
        "Animated Shimmering Water & LED Glow",
        "3-Tier Travertine Courtyard Fountain",
        "Teak Sun Loungers & Canvas Umbrellas",
        "Shaded VIP Cabana & Outdoor Shower"
      ],
      actions: [
        { label: "Inspect Fountain", type: "pos", pos: "3.8 1.9 13.8", rot: "-10 52 0" },
        { label: "Poolside View", type: "view", target: "pool" }
      ]
    },
    chalet: {
      id: "chalet",
      badge: "Accommodation",
      title: "Ocean Breeze Villa & Chalets",
      subtitle: "Private Elevated Hardwood Suites",
      description:
        "Tucked inside the tranquil west palm wing, each chalet combines warm timber craftsmanship with breezy coastal interiors: a four-poster king bed, canopy drapes, rotating ceiling fan, flat-screen entertainment, framed sunset art, and a private pool-view deck.",
      hours: "Check-in 2:00 PM · Check-out 11:00 AM",
      rate: "$285 / night",
      amenities: [
        "King Four-Poster Bed & Canopy",
        "Private Elevated Deck & Seating",
        "Interactive Sliding Patio Doors",
        "Animated Ceiling Fan & Ambient Lamps"
      ],
      actions: [
        { label: "Open / Close Patio Door", type: "door", target: "door-chalet" },
        { label: "Step Inside Bedroom", type: "pos", pos: "-21.6 1.95 2.0", rot: "-6 90 0" },
        { label: "Cycle Fan Speed", type: "fan", target: "fan-chalet" }
      ]
    },
    restaurant: {
      id: "restaurant",
      badge: "Dining & Bar",
      title: "Horizon Bistro & Coastal Bar",
      subtitle: "Farm-to-Table Tropical Gastronomy",
      description:
        "An airy thatch-roofed dining pavilion overlooking the lagoon pool. Enjoy grilled coastal seafood, vibrant island dishes, and handcrafted mocktails beneath warm glowing fairy lights and spinning overhead fans.",
      hours: "7:00 AM – 11:00 PM Daily",
      rate: "Avg. $28 per guest",
      amenities: [
        "Indoor & Pool-Terrace Table Seating",
        "Full Tropical Bar & Espresso Station",
        "Warm Overhead Fairy String Lights",
        "Fresh Daily Menu Board & Buffet"
      ],
      actions: [
        { label: "View Menu Board", type: "pos", pos: "14.9 1.72 -1.6", rot: "-2 -90 0" },
        { label: "Toggle Bistro Fans", type: "fan", target: "fan-bistro-1" },
        { label: "Visit Terrace", type: "view", target: "restaurant" }
      ]
    },
    garden: {
      id: "garden",
      badge: "Nature & Wellness",
      title: "Serenity Botanical Koi Garden",
      subtitle: "Landscaped Sanctuary & Zen Pond",
      description:
        "Stroll along smooth river-pebble pathways beneath blooming bougainvillea pergolas, cross our arched teak footbridge over the shimmering koi pond, and watch colorful koi glide between floating lotus blossoms while butterflies drift past stone lanterns.",
      hours: "Open Sunrise – Midnight",
      rate: "Free Access · Yoga at 7:00 AM",
      amenities: [
        "Animated Koi Pond & Lotus Pads",
        "Arched Teak Footbridge & Pergola",
        "Stone Japanese Garden Lanterns",
        "Fluttering Butterflies & Swaying Palms"
      ],
      actions: [
        { label: "Cross Koi Bridge", type: "pos", pos: "0 2.4 -21.2", rot: "-16 0 0" },
        { label: "Switch to Sunset", type: "time", target: "sunset" }
      ]
    },
    conference: {
      id: "conference",
      badge: "Business & Events",
      title: "Coral Reef Conference Centre",
      subtitle: "Modern Glass & Timber Event Hall",
      description:
        "Designed for executive retreats, summits, and destination weddings. Features acoustic walnut slat walls, cantilevered architectural awning, upholstered seating, presenter podium, and an interactive laser projection screen.",
      hours: "8:00 AM – 9:00 PM (By Booking)",
      rate: "From $1,200 / half day",
      amenities: [
        "Interactive Presentation Screen",
        "Acoustic Wood-Slat Architecture",
        "Podium, Lighting & Fiber Wi-Fi",
        "Seating for up to 120 Guests"
      ],
      actions: [
        { label: "Open / Close Doors", type: "door", target: "door-conference" },
        { label: "Next Presentation Slide", type: "slide", target: "conf-screen" },
        { label: "Step Inside Hall", type: "pos", pos: "21.0 1.9 -18.0", rot: "-3 -90 0" }
      ]
    }
  }
};
