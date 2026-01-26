const { v4: uuidv4 } = require('uuid');
const db = require('./database');

// Sample HDB listing data
const sampleListings = [
  // Ang Mo Kio
  {
    title: 'Spacious 4-Room Flat in Ang Mo Kio',
    description: 'Well-maintained 4-room flat with good ventilation and natural lighting. Close to Ang Mo Kio MRT and hub. Renovated kitchen and bathrooms.',
    town: 'Ang Mo Kio',
    flat_type: '4-Room',
    block: '534',
    street_name: 'Ang Mo Kio Avenue 10',
    floor_level: '10-12',
    floor_area_sqm: 92,
    price: 480000,
    lease_commence_year: 1985,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Air Conditioning', 'Renovated Kitchen', 'Near MRT', 'Near Schools'],
    images: ['/images/placeholder-1.jpg'],
    contact_name: 'John Tan',
    contact_phone: '91234567',
    contact_email: 'john.tan@email.com'
  },
  {
    title: 'Cozy 3-Room for Rent in AMK',
    description: 'Fully furnished 3-room flat ideal for young couples or small families. Walking distance to amenities.',
    town: 'Ang Mo Kio',
    flat_type: '3-Room',
    block: '628',
    street_name: 'Ang Mo Kio Avenue 4',
    floor_level: '05-07',
    floor_area_sqm: 67,
    price: 2200,
    lease_commence_year: 1990,
    num_bedrooms: 2,
    num_bathrooms: 1,
    listing_type: 'rent',
    amenities: ['Fully Furnished', 'Air Conditioning', 'Near Bus Stop'],
    images: ['/images/placeholder-2.jpg'],
    contact_name: 'Mary Lim',
    contact_phone: '98765432',
    contact_email: 'mary.lim@email.com'
  },
  // Tampines
  {
    title: 'Executive Flat with Unblocked View',
    description: 'Rare executive flat with spacious living area and unblocked city view. Original condition with great potential.',
    town: 'Tampines',
    flat_type: 'Executive',
    block: '871',
    street_name: 'Tampines Street 84',
    floor_level: '15-18',
    floor_area_sqm: 138,
    price: 750000,
    lease_commence_year: 1995,
    num_bedrooms: 4,
    num_bathrooms: 3,
    listing_type: 'sale',
    amenities: ['Unblocked View', 'Near Mall', 'Corner Unit', 'Spacious'],
    images: ['/images/placeholder-3.jpg'],
    contact_name: 'David Wong',
    contact_phone: '92345678',
    contact_email: 'david.wong@email.com'
  },
  {
    title: 'Modern 5-Room in Tampines GreenCourt',
    description: 'Beautifully renovated 5-room flat in a quiet estate. Modern fittings and design throughout.',
    town: 'Tampines',
    flat_type: '5-Room',
    block: '497C',
    street_name: 'Tampines Street 45',
    floor_level: '08-10',
    floor_area_sqm: 112,
    price: 620000,
    lease_commence_year: 2005,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Renovated', 'Modern Design', 'Near Park', 'Near Schools'],
    images: ['/images/placeholder-4.jpg'],
    contact_name: 'Sarah Goh',
    contact_phone: '93456789',
    contact_email: 'sarah.goh@email.com'
  },
  // Punggol
  {
    title: 'Brand New BTO 4-Room in Punggol',
    description: 'Never occupied 4-room BTO flat in the new Punggol estate. Near Waterway and Punggol MRT.',
    town: 'Punggol',
    flat_type: '4-Room',
    block: '310B',
    street_name: 'Punggol Walk',
    floor_level: '20-22',
    floor_area_sqm: 93,
    price: 550000,
    lease_commence_year: 2020,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['New Flat', 'High Floor', 'Near MRT', 'Waterway View'],
    images: ['/images/placeholder-5.jpg'],
    contact_name: 'Michael Lee',
    contact_phone: '94567890',
    contact_email: 'michael.lee@email.com'
  },
  {
    title: '5-Room for Rent at Punggol Waterway',
    description: 'Spacious 5-room flat with partial renovation. Overlooking the scenic Punggol Waterway.',
    town: 'Punggol',
    flat_type: '5-Room',
    block: '216A',
    street_name: 'Punggol Place',
    floor_level: '12-15',
    floor_area_sqm: 110,
    price: 3000,
    lease_commence_year: 2015,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'rent',
    amenities: ['Partial Furnishing', 'Waterway View', 'Near Mall', 'Air Conditioning'],
    images: ['/images/placeholder-6.jpg'],
    contact_name: 'Linda Ng',
    contact_phone: '95678901',
    contact_email: 'linda.ng@email.com'
  },
  // Woodlands
  {
    title: 'Affordable 3-Room in Woodlands',
    description: 'Budget-friendly 3-room flat in mature estate. Near Causeway Point and Woodlands MRT.',
    town: 'Woodlands',
    flat_type: '3-Room',
    block: '789',
    street_name: 'Woodlands Drive 60',
    floor_level: '03-05',
    floor_area_sqm: 65,
    price: 280000,
    lease_commence_year: 1988,
    num_bedrooms: 2,
    num_bathrooms: 1,
    listing_type: 'sale',
    amenities: ['Near MRT', 'Near Mall', 'Mature Estate'],
    images: ['/images/placeholder-7.jpg'],
    contact_name: 'Peter Ong',
    contact_phone: '96789012',
    contact_email: 'peter.ong@email.com'
  },
  {
    title: '4-Room with Balcony in Admiralty',
    description: 'Unique 4-room flat with rare balcony. Recently painted and well-maintained.',
    town: 'Woodlands',
    flat_type: '4-Room',
    block: '688',
    street_name: 'Woodlands Drive 75',
    floor_level: '08-10',
    floor_area_sqm: 95,
    price: 420000,
    lease_commence_year: 2000,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Balcony', 'Near Polyclinic', 'Near Schools', 'Recently Painted'],
    images: ['/images/placeholder-8.jpg'],
    contact_name: 'Amy Koh',
    contact_phone: '97890123',
    contact_email: 'amy.koh@email.com'
  },
  // Jurong West
  {
    title: 'Value 4-Room near Jurong Lake',
    description: 'Well-priced 4-room flat with access to Jurong Lake Gardens. Near J-Cube and JEM.',
    town: 'Jurong West',
    flat_type: '4-Room',
    block: '504',
    street_name: 'Jurong West Street 51',
    floor_level: '06-08',
    floor_area_sqm: 90,
    price: 395000,
    lease_commence_year: 1992,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Near Lake', 'Near Mall', 'Near MRT'],
    images: ['/images/placeholder-9.jpg'],
    contact_name: 'Kevin Sim',
    contact_phone: '98901234',
    contact_email: 'kevin.sim@email.com'
  },
  // Sengkang
  {
    title: 'Young 4-Room in Sengkang',
    description: 'Modern 4-room flat in a young and vibrant estate. Near Compass One and Sengkang MRT.',
    town: 'Sengkang',
    flat_type: '4-Room',
    block: '308C',
    street_name: 'Sengkang East Way',
    floor_level: '15-18',
    floor_area_sqm: 93,
    price: 510000,
    lease_commence_year: 2010,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Young Estate', 'Near MRT', 'Near Mall', 'High Floor'],
    images: ['/images/placeholder-10.jpg'],
    contact_name: 'Jennifer Chua',
    contact_phone: '99012345',
    contact_email: 'jennifer.chua@email.com'
  },
  {
    title: '3-Room for Rent in Sengkang',
    description: 'Cozy fully furnished 3-room flat suitable for couples. Near Rivervale Plaza.',
    town: 'Sengkang',
    flat_type: '3-Room',
    block: '114A',
    street_name: 'Rivervale Drive',
    floor_level: '04-06',
    floor_area_sqm: 68,
    price: 2000,
    lease_commence_year: 2002,
    num_bedrooms: 2,
    num_bathrooms: 1,
    listing_type: 'rent',
    amenities: ['Fully Furnished', 'Near Bus Stop', 'Near Supermarket'],
    images: ['/images/placeholder-11.jpg'],
    contact_name: 'Richard Teo',
    contact_phone: '90123456',
    contact_email: 'richard.teo@email.com'
  },
  // Bishan
  {
    title: 'Premium 5-Room in Bishan',
    description: 'Prestigious address in Bishan. Walking distance to Junction 8 and Bishan MRT. Excellent schools nearby.',
    town: 'Bishan',
    flat_type: '5-Room',
    block: '283',
    street_name: 'Bishan Street 22',
    floor_level: '12-15',
    floor_area_sqm: 115,
    price: 780000,
    lease_commence_year: 1993,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Near Top Schools', 'Near MRT', 'Central Location', 'Near Park'],
    images: ['/images/placeholder-12.jpg'],
    contact_name: 'Grace Chen',
    contact_phone: '91234568',
    contact_email: 'grace.chen@email.com'
  },
  // Bedok
  {
    title: 'Renovated Executive in Bedok',
    description: 'Tastefully renovated executive flat in established Bedok estate. Near Bedok Mall and MRT.',
    town: 'Bedok',
    flat_type: 'Executive',
    block: '417',
    street_name: 'Bedok North Avenue 2',
    floor_level: '10-12',
    floor_area_sqm: 140,
    price: 720000,
    lease_commence_year: 1990,
    num_bedrooms: 4,
    num_bathrooms: 3,
    listing_type: 'sale',
    amenities: ['Renovated', 'Near MRT', 'Near Mall', 'Mature Estate'],
    images: ['/images/placeholder-13.jpg'],
    contact_name: 'Tony Lim',
    contact_phone: '92345679',
    contact_email: 'tony.lim@email.com'
  },
  // Queenstown
  {
    title: 'Charming 4-Room in Queenstown',
    description: 'Character-filled flat in one of Singapore\'s oldest estates. Near Queenstown MRT and IKEA.',
    town: 'Queenstown',
    flat_type: '4-Room',
    block: '53',
    street_name: 'Commonwealth Drive',
    floor_level: '07-09',
    floor_area_sqm: 88,
    price: 550000,
    lease_commence_year: 1975,
    num_bedrooms: 3,
    num_bathrooms: 1,
    listing_type: 'sale',
    amenities: ['Heritage Estate', 'Near MRT', 'Near IKEA', 'Central'],
    images: ['/images/placeholder-14.jpg'],
    contact_name: 'Helen Tan',
    contact_phone: '93456780',
    contact_email: 'helen.tan@email.com'
  },
  // Toa Payoh
  {
    title: '3-Room in Central Toa Payoh',
    description: 'Centrally located 3-room flat in the heart of Toa Payoh. Near HDB Hub and Toa Payoh MRT.',
    town: 'Toa Payoh',
    flat_type: '3-Room',
    block: '185',
    street_name: 'Toa Payoh Central',
    floor_level: '05-07',
    floor_area_sqm: 66,
    price: 380000,
    lease_commence_year: 1978,
    num_bedrooms: 2,
    num_bathrooms: 1,
    listing_type: 'sale',
    amenities: ['Central Location', 'Near MRT', 'Near HDB Hub', 'Near Hawker'],
    images: ['/images/placeholder-15.jpg'],
    contact_name: 'Raymond Goh',
    contact_phone: '94567891',
    contact_email: 'raymond.goh@email.com'
  },
  // Hougang
  {
    title: '5-Room Corner Unit in Hougang',
    description: 'Rare corner unit 5-room flat with extra windows and natural ventilation. Near Hougang Mall.',
    town: 'Hougang',
    flat_type: '5-Room',
    block: '682',
    street_name: 'Hougang Avenue 8',
    floor_level: '08-10',
    floor_area_sqm: 118,
    price: 580000,
    lease_commence_year: 1998,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Corner Unit', 'Extra Windows', 'Near Mall', 'Good Ventilation'],
    images: ['/images/placeholder-16.jpg'],
    contact_name: 'Stanley Yeo',
    contact_phone: '95678902',
    contact_email: 'stanley.yeo@email.com'
  },
  // Clementi
  {
    title: 'Study-Friendly 4-Room near NUS',
    description: 'Ideal for families with students. Walking distance to NUS and near Clementi MRT.',
    town: 'Clementi',
    flat_type: '4-Room',
    block: '352',
    street_name: 'Clementi Avenue 2',
    floor_level: '10-12',
    floor_area_sqm: 91,
    price: 530000,
    lease_commence_year: 1984,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Near NUS', 'Near MRT', 'Near Schools', 'Study Room'],
    images: ['/images/placeholder-17.jpg'],
    contact_name: 'Vivian Ng',
    contact_phone: '96789013',
    contact_email: 'vivian.ng@email.com'
  },
  // Bukit Batok
  {
    title: 'Value Buy in Bukit Batok',
    description: 'Affordable 4-room flat in a green estate. Near Bukit Batok Nature Park and West Mall.',
    town: 'Bukit Batok',
    flat_type: '4-Room',
    block: '285',
    street_name: 'Bukit Batok East Avenue 3',
    floor_level: '06-08',
    floor_area_sqm: 89,
    price: 385000,
    lease_commence_year: 1987,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Near Nature Park', 'Near Mall', 'Affordable', 'Green Estate'],
    images: ['/images/placeholder-18.jpg'],
    contact_name: 'Dennis Chong',
    contact_phone: '97890124',
    contact_email: 'dennis.chong@email.com'
  },
  // Yishun
  {
    title: 'Bright 4-Room in Yishun',
    description: 'Sun-filled 4-room flat with good orientation. Near Northpoint City and Yishun MRT.',
    town: 'Yishun',
    flat_type: '4-Room',
    block: '765',
    street_name: 'Yishun Street 72',
    floor_level: '18-20',
    floor_area_sqm: 92,
    price: 410000,
    lease_commence_year: 1994,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['High Floor', 'Good Orientation', 'Near MRT', 'Near Mall'],
    images: ['/images/placeholder-19.jpg'],
    contact_name: 'Irene Tan',
    contact_phone: '98901235',
    contact_email: 'irene.tan@email.com'
  },
  // Pasir Ris
  {
    title: 'Family-Friendly 5-Room in Pasir Ris',
    description: 'Spacious 5-room flat perfect for families. Near Downtown East and Pasir Ris Beach.',
    town: 'Pasir Ris',
    flat_type: '5-Room',
    block: '446',
    street_name: 'Pasir Ris Drive 6',
    floor_level: '10-12',
    floor_area_sqm: 113,
    price: 540000,
    lease_commence_year: 1999,
    num_bedrooms: 3,
    num_bathrooms: 2,
    listing_type: 'sale',
    amenities: ['Near Beach', 'Near Downtown East', 'Family-Friendly', 'Near Park'],
    images: ['/images/placeholder-20.jpg'],
    contact_name: 'Bernard Chia',
    contact_phone: '99012346',
    contact_email: 'bernard.chia@email.com'
  }
];

// Seed function
function seedDatabase() {
  console.log('Starting database seeding...');

  // Get town and flat type mappings
  const towns = db.prepare('SELECT id, name FROM towns').all();
  const flatTypes = db.prepare('SELECT id, name FROM flat_types').all();

  const townMap = Object.fromEntries(towns.map(t => [t.name, t.id]));
  const flatTypeMap = Object.fromEntries(flatTypes.map(ft => [ft.name, ft.id]));

  // Clear existing listings
  db.prepare('DELETE FROM listings').run();
  console.log('Cleared existing listings');

  // Insert sample listings
  const insertStmt = db.prepare(`
    INSERT INTO listings (
      id, title, description, town_id, flat_type_id, block, street_name,
      floor_level, floor_area_sqm, price, lease_commence_year, remaining_lease_years,
      num_bedrooms, num_bathrooms, listing_type, amenities, images,
      contact_name, contact_phone, contact_email
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((listings) => {
    for (const listing of listings) {
      const townId = townMap[listing.town];
      const flatTypeId = flatTypeMap[listing.flat_type];

      if (!townId || !flatTypeId) {
        console.warn(`Skipping listing: ${listing.title} - Invalid town or flat type`);
        continue;
      }

      const remainingLease = 99 - (new Date().getFullYear() - listing.lease_commence_year);

      insertStmt.run(
        uuidv4(),
        listing.title,
        listing.description,
        townId,
        flatTypeId,
        listing.block,
        listing.street_name,
        listing.floor_level || null,
        listing.floor_area_sqm,
        listing.price,
        listing.lease_commence_year,
        remainingLease,
        listing.num_bedrooms || null,
        listing.num_bathrooms || null,
        listing.listing_type,
        JSON.stringify(listing.amenities || []),
        JSON.stringify(listing.images || []),
        listing.contact_name || null,
        listing.contact_phone || null,
        listing.contact_email || null
      );
    }
  });

  insertMany(sampleListings);

  const count = db.prepare('SELECT COUNT(*) as count FROM listings').get();
  console.log(`Seeded ${count.count} listings successfully!`);
}

// Run seeding
seedDatabase();
