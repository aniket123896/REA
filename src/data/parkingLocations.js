export const VEHICLE_TYPES = ['Car', 'Bike', 'SUV', 'EV'];

export const VEHICLE_META = {
  Car: { label: 'Car', shortLabel: 'Sedan / Hatch', multiplier: 1 },
  Bike: { label: 'Bike', shortLabel: 'Two-Wheeler', multiplier: 0.5 },
  SUV: { label: 'SUV', shortLabel: 'SUV / MUV', multiplier: 1.3 },
  EV: { label: 'EV', shortLabel: 'Electric (Charger)', multiplier: 1.2 },
};

function makeSlots(config) {
  const slots = [];
  for (const group of config) {
    for (let i = 1; i <= group.count; i += 1) {
      const id = `${group.prefix}${i}`;
      slots.push({
        id,
        label: id,
        zone: group.zone,
        vehicleTypes: group.vehicleTypes,
        slotType: group.slotType,
      });
    }
  }
  return slots;
}

export const PARKING_LOCATIONS = [
  {
    id: 'fc-road',
    name: 'FC Road Plaza Parking',
    area: 'FC Road',
    address: 'Fergusson College Road, Near Goodluck Chowk, Deccan Gymkhana, Pune 411004',
    landmark: 'Goodluck Chowk',
    pincode: '411004',
    featured: true,
    rating: 4.7,
    reviewCount: 312,
    operatingHours: '6:00 AM – 12:00 AM',
    covered: true,
    hourlyRate: 40,
    rates: { Car: 40, Bike: 20, SUV: 50, EV: 55 },
    vehicleTypes: ['Car', 'Bike', 'SUV', 'EV'],
    amenities: ['Covered Roof', '24/7 CCTV', 'EV Charging', 'Restroom', 'Entry Gate Scan'],
    accentTag: 'Popular Dining Hub',
    distanceTag: 'Central Pune',
    description:
      'Multi-bay demonstration parking facility located steps from FC Road cafes, colleges, and Deccan shopping lanes with dedicated two-wheeler and EV bays.',
    rules: [
      'Demonstration inventory only — no live boom-barrier or sensor feed connected.',
      'Arrive within 15 minutes of your scheduled entry time.',
      'EV bays include standard AC charging access in the hourly rate.',
      'Free cancellation anytime before the entry time starts.',
    ],
    slots: makeSlots([
      { prefix: 'A', zone: 'Ground — Zone A (Cars)', count: 6, vehicleTypes: ['Car'], slotType: 'Standard Car' },
      { prefix: 'S', zone: 'Ground — Zone B (SUV / Car)', count: 4, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'B', zone: 'Side Deck — Two-Wheelers', count: 4, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
      { prefix: 'E', zone: 'Level 1 — EV Charging', count: 2, vehicleTypes: ['EV'], slotType: 'EV AC Bay' },
    ]),
  },
  {
    id: 'kothrud',
    name: 'Kothrud Stand Hub',
    area: 'Kothrud',
    address: 'Karve Road, Near Kothrud Bus Stand & Paud Phata, Pune 411038',
    landmark: 'Kothrud Bus Stand',
    pincode: '411038',
    featured: true,
    rating: 4.5,
    reviewCount: 198,
    operatingHours: '5:30 AM – 11:30 PM',
    covered: true,
    hourlyRate: 30,
    rates: { Car: 30, Bike: 15, SUV: 40, EV: 45 },
    vehicleTypes: ['Car', 'Bike', 'SUV', 'EV'],
    amenities: ['Covered Roof', '24/7 CCTV', 'Security Guard', 'EV Charging'],
    accentTag: 'Metro & Bus Access',
    distanceTag: 'West Pune',
    description:
      'Convenient commuter parking hub serving Karve Road, Vanaz Metro stretch, and nearby residential and market pockets in Kothrud.',
    rules: [
      'Sample parking schedule for MVP demonstration purposes.',
      'Overnight parking outside operating hours is not supported in this demo.',
      'Keep your generated ParkEasy booking ID ready at the gate.',
      'Free cancellation prior to scheduled entry time.',
    ],
    slots: makeSlots([
      { prefix: 'A', zone: 'Deck A — Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Standard Car' },
      { prefix: 'S', zone: 'Deck B — SUV / Large', count: 2, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'B', zone: 'Zone M — Two-Wheelers', count: 4, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
      { prefix: 'E', zone: 'Zone E — EV Bays', count: 2, vehicleTypes: ['EV'], slotType: 'EV AC Bay' },
    ]),
  },
  {
    id: 'swargate',
    name: 'Swargate Transit Park',
    area: 'Swargate',
    address: 'Satara Road, Opp. Swargate Bus Terminal, Pune 411042',
    landmark: 'Swargate ST Stand',
    pincode: '411042',
    featured: false,
    rating: 4.3,
    reviewCount: 176,
    operatingHours: 'Open 24 Hours',
    covered: false,
    hourlyRate: 25,
    rates: { Car: 25, Bike: 10, SUV: 35 },
    vehicleTypes: ['Car', 'Bike', 'SUV'],
    amenities: ['Open 24 Hours', '24/7 CCTV', 'Security Guard', 'Wide Entry'],
    accentTag: 'Budget Friendly',
    distanceTag: 'South Pune',
    description:
      'High-clearance open transit lot directly across from Swargate intercity bus stand and metro hub, ideal for quick drop-offs and day trips.',
    rules: [
      'Demonstration data only — availability is simulated locally.',
      'Open-air paved parking; valuables should not be left in plain sight.',
      'SUV bays accommodate roof racks and larger ground clearance.',
      'Free cancellation before entry time.',
    ],
    slots: makeSlots([
      { prefix: 'A', zone: 'Lane A — Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Standard Car' },
      { prefix: 'S', zone: 'Lane B — SUV Bays', count: 4, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'B', zone: 'Lane C — Bikes', count: 4, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
    ]),
  },
  {
    id: 'shivajinagar',
    name: 'Shivajinagar Metro Garage',
    area: 'Shivajinagar',
    address: 'JM Road Connector, Near Shivajinagar Metro Station, Pune 411005',
    landmark: 'Shivajinagar Metro',
    pincode: '411005',
    featured: true,
    rating: 4.8,
    reviewCount: 284,
    operatingHours: 'Open 24 Hours',
    covered: true,
    hourlyRate: 45,
    rates: { Car: 45, Bike: 20, SUV: 60, EV: 60 },
    vehicleTypes: ['Car', 'Bike', 'SUV', 'EV'],
    amenities: ['Covered Roof', 'Open 24 Hours', '24/7 CCTV', 'EV Charging', 'Lift Access'],
    accentTag: 'Top Rated',
    distanceTag: 'Central Pune',
    description:
      'Structured multi-level garage linking JM Road offices, Shivajinagar court area, and metro commuters with covered, well-lit bays.',
    rules: [
      'Demonstration facility inventory stored in your browser.',
      'Height clearance limit: 2.2m for lower basement bays.',
      'Display your digital booking pass on arrival.',
      'Free cancellation before scheduled entry.',
    ],
    slots: makeSlots([
      { prefix: 'L1-A', zone: 'Level 1 — Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Covered Car' },
      { prefix: 'L1-S', zone: 'Level 1 — SUV Bays', count: 2, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'L1-B', zone: 'Level 1 — Two-Wheelers', count: 4, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
      { prefix: 'L2-E', zone: 'Level 2 — EV Fast Bay', count: 2, vehicleTypes: ['EV'], slotType: 'EV Bay' },
    ]),
  },
  {
    id: 'baner',
    name: 'Baner High Street Lot',
    area: 'Baner',
    address: 'Baner Road, Balewadi High Street Corridor, Pune 411045',
    landmark: 'Balewadi High Street',
    pincode: '411045',
    featured: true,
    rating: 4.6,
    reviewCount: 241,
    operatingHours: '7:00 AM – 1:00 AM',
    covered: true,
    hourlyRate: 35,
    rates: { Car: 35, Bike: 15, SUV: 45, EV: 50 },
    vehicleTypes: ['Car', 'Bike', 'SUV', 'EV'],
    amenities: ['Covered Roof', 'EV Charging', '24/7 CCTV', 'Valet Assist', 'Restroom'],
    accentTag: 'Dining & Offices',
    distanceTag: 'North-West Pune',
    description:
      'Spacious modern parking bay serving Baner Road dining spots, coworking spaces, and Balewadi High Street weekend traffic.',
    rules: [
      'Sample parking inventory — not connected to live hardware.',
      'Entry and exit times must stay within operating hours.',
      'EV chargers are available on dedicated Row E bays.',
      'Cancel anytime before entry time to free your slot.',
    ],
    slots: makeSlots([
      { prefix: 'A', zone: 'Row A — Standard Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Standard Car' },
      { prefix: 'S', zone: 'Row S — SUV Bays', count: 4, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'B', zone: 'Row B — Two-Wheelers', count: 2, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
      { prefix: 'E', zone: 'Row E — EV Charging', count: 2, vehicleTypes: ['EV'], slotType: 'EV AC Bay' },
    ]),
  },
  {
    id: 'hinjawadi',
    name: 'Hinjawadi Tech Park Deck',
    area: 'Hinjawadi',
    address: 'Phase 1, Rajiv Gandhi Infotech Park, Hinjawadi, Pune 411057',
    landmark: 'Phase 1 Circle',
    pincode: '411057',
    featured: true,
    rating: 4.6,
    reviewCount: 389,
    operatingHours: 'Open 24 Hours',
    covered: true,
    hourlyRate: 30,
    rates: { Car: 30, Bike: 15, SUV: 40, EV: 45 },
    vehicleTypes: ['Car', 'Bike', 'SUV', 'EV'],
    amenities: ['Covered Roof', 'Open 24 Hours', 'EV Charging', '24/7 CCTV', 'Security Guard', 'Lift Access'],
    accentTag: 'IT Hub Favorite',
    distanceTag: 'West Pune IT Belt',
    description:
      'Dedicated commuter deck built for IT park visitors and hybrid workers around Hinjawadi Phase 1, with fast exit lanes toward Wakad.',
    rules: [
      'All slot counts represent demonstration inventory.',
      'Long-stay bookings up to 24 hours supported in this MVP.',
      'Overlap protection blocks double-booking of the same bay.',
      'Free cancellation before the booking starts.',
    ],
    slots: makeSlots([
      { prefix: 'P1-A', zone: 'Deck 1 — Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Covered Car' },
      { prefix: 'P1-S', zone: 'Deck 1 — SUV Bays', count: 4, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'P1-B', zone: 'Deck 1 — Bikes', count: 4, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
      { prefix: 'P1-E', zone: 'Deck 2 — EV Bays', count: 4, vehicleTypes: ['EV'], slotType: 'EV AC Bay' },
    ]),
  },
  {
    id: 'viman-nagar',
    name: 'Viman Nagar Phoenix Bay',
    area: 'Viman Nagar',
    address: 'Nagar Road, Near Phoenix Marketcity, Viman Nagar, Pune 411014',
    landmark: 'Phoenix Marketcity',
    pincode: '411014',
    featured: true,
    rating: 4.7,
    reviewCount: 345,
    operatingHours: 'Open 24 Hours',
    covered: true,
    hourlyRate: 50,
    rates: { Car: 50, Bike: 25, SUV: 65, EV: 65 },
    vehicleTypes: ['Car', 'Bike', 'SUV', 'EV'],
    amenities: ['Covered Roof', 'Open 24 Hours', 'EV Charging', '24/7 CCTV', 'Restroom', 'Airport Access'],
    accentTag: 'Near Airport & Mall',
    distanceTag: 'East Pune',
    description:
      'Premium covered parking facility on Nagar Road with quick access to Phoenix Marketcity, corporate offices, and Pune Airport terminals.',
    rules: [
      'Demonstration data only — pricing and slots are illustrative.',
      'No real payment gateway is charged in this MVP.',
      'EV bays support both hatchbacks and electric SUVs.',
      'Cancel before entry time to immediately release your bay.',
    ],
    slots: makeSlots([
      { prefix: 'V-A', zone: 'Basement A — Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Covered Car' },
      { prefix: 'V-S', zone: 'Basement B — SUV Bays', count: 4, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'V-B', zone: 'Zone M — Two-Wheelers', count: 2, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
      { prefix: 'V-E', zone: 'Zone E — EV Charging', count: 2, vehicleTypes: ['EV'], slotType: 'EV Fast Bay' },
    ]),
  },
  {
    id: 'pune-railway-station',
    name: 'Pune Junction Multi-Level',
    area: 'Pune Railway Station',
    address: 'Station Road, Near Main Entrance Gate 1, Agarkar Nagar, Pune 411001',
    landmark: 'Pune Junction Gate 1',
    pincode: '411001',
    featured: false,
    rating: 4.4,
    reviewCount: 428,
    operatingHours: 'Open 24 Hours',
    covered: true,
    hourlyRate: 35,
    rates: { Car: 35, Bike: 15, SUV: 45 },
    vehicleTypes: ['Car', 'Bike', 'SUV'],
    amenities: ['Covered Roof', 'Open 24 Hours', '24/7 CCTV', 'Security Guard', 'Luggage Ramp'],
    accentTag: '24/7 Station Access',
    distanceTag: 'Central Junction',
    description:
      'Round-the-clock multi-level parking right next to Pune Junction main gate with step-free luggage ramp access to Platform 1.',
    rules: [
      'Demonstration inventory for MVP testing — not live station feeds.',
      'Please verify train timings before confirming exit time.',
      'Maximum single demo booking duration: 24 hours.',
      'Free cancellation before scheduled entry time.',
    ],
    slots: makeSlots([
      { prefix: 'R-A', zone: 'Level G — Cars', count: 6, vehicleTypes: ['Car'], slotType: 'Covered Car' },
      { prefix: 'R-S', zone: 'Level G — SUV / Cab', count: 4, vehicleTypes: ['SUV', 'Car'], slotType: 'Wide Bay' },
      { prefix: 'R-B', zone: 'Level M — Bikes', count: 4, vehicleTypes: ['Bike'], slotType: 'Bike Bay' },
    ]),
  },
];

export function getLocationById(id) {
  return PARKING_LOCATIONS.find((loc) => loc.id === id) || null;
}

export function getHourlyRate(location, vehicleType) {
  if (!location) return 0;
  if (vehicleType && location.rates[vehicleType] != null) {
    return location.rates[vehicleType];
  }
  return location.hourlyRate;
}

export function getAllAmenities() {
  const set = new Set();
  PARKING_LOCATIONS.forEach((loc) => loc.amenities.forEach((a) => set.add(a)));
  return Array.from(set).sort();
}
