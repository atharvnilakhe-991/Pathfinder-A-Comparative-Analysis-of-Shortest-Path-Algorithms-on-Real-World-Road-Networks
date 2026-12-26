import type { PresetLocation } from '../types/pathfinder';

export const MAP_PRESETS: PresetLocation[] = [
  {
    id: 'pune-metro',
    name: 'Pune IT Corridor',
    city: 'Pune, India',
    source: {
      name: 'Shivajinagar Station',
      coordinate: { latitude: 18.5314, longitude: 73.8446 },
    },
    destination: {
      name: 'Hinjawadi Phase 1',
      coordinate: { latitude: 18.5913, longitude: 73.7389 },
    },
    description: 'Arterial highway and suburban road network (~15 km)',
  },
  {
    id: 'sf-downtown',
    name: 'San Francisco Bay Urban',
    city: 'San Francisco, CA',
    source: {
      name: 'Ferry Building (Embarcadero)',
      coordinate: { latitude: 37.7955, longitude: -122.3937 },
    },
    destination: {
      name: 'Twin Peaks Summit',
      coordinate: { latitude: 37.7544, longitude: -122.4477 },
    },
    description: 'Dense grid network transitioning into winding elevation roads (~8 km)',
  },
  {
    id: 'london-central',
    name: 'London Central Crossing',
    city: 'London, UK',
    source: {
      name: 'Tower of London',
      coordinate: { latitude: 51.5081, longitude: -0.0759 },
    },
    destination: {
      name: 'Hyde Park Corner',
      coordinate: { latitude: 51.5033, longitude: -0.1517 },
    },
    description: 'Historic irregular road network with bridge bottlenecks (~6 km)',
  },
  {
    id: 'ny-manhattan',
    name: 'Manhattan North-South',
    city: 'New York, NY',
    source: {
      name: 'Battery Park (Financial District)',
      coordinate: { latitude: 40.7033, longitude: -74.0170 },
    },
    destination: {
      name: 'Central Park South',
      coordinate: { latitude: 40.7663, longitude: -73.9772 },
    },
    description: 'High-density rectangular Manhattan street grid (~7.5 km)',
  },
];
