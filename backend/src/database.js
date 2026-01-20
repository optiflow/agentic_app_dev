const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'hdb_listings.db');

// Ensure data directory exists
const fs = require('fs');
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

// Enable foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  -- HDB Towns in Singapore
  CREATE TABLE IF NOT EXISTS towns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    region TEXT NOT NULL
  );

  -- Flat types
  CREATE TABLE IF NOT EXISTS flat_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT
  );

  -- Property listings
  CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    town_id INTEGER NOT NULL,
    flat_type_id INTEGER NOT NULL,
    block TEXT NOT NULL,
    street_name TEXT NOT NULL,
    floor_level TEXT,
    unit_number TEXT,
    floor_area_sqm REAL NOT NULL,
    price REAL NOT NULL,
    lease_commence_year INTEGER NOT NULL,
    remaining_lease_years INTEGER,
    num_bedrooms INTEGER,
    num_bathrooms INTEGER,
    listing_type TEXT NOT NULL CHECK(listing_type IN ('sale', 'rent')),
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'pending', 'sold', 'rented', 'inactive')),
    amenities TEXT,
    images TEXT,
    contact_name TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (town_id) REFERENCES towns(id),
    FOREIGN KEY (flat_type_id) REFERENCES flat_types(id)
  );

  -- Create indexes for common queries
  CREATE INDEX IF NOT EXISTS idx_listings_town ON listings(town_id);
  CREATE INDEX IF NOT EXISTS idx_listings_flat_type ON listings(flat_type_id);
  CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price);
  CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
  CREATE INDEX IF NOT EXISTS idx_listings_listing_type ON listings(listing_type);
`);

// Seed initial data for towns and flat types if not exists
const townCount = db.prepare('SELECT COUNT(*) as count FROM towns').get();
if (townCount.count === 0) {
  const insertTown = db.prepare('INSERT INTO towns (name, region) VALUES (?, ?)');
  const towns = [
    // Central Region
    ['Bishan', 'Central'],
    ['Bukit Merah', 'Central'],
    ['Bukit Timah', 'Central'],
    ['Central Area', 'Central'],
    ['Geylang', 'Central'],
    ['Kallang/Whampoa', 'Central'],
    ['Marine Parade', 'Central'],
    ['Queenstown', 'Central'],
    ['Toa Payoh', 'Central'],
    // East Region
    ['Bedok', 'East'],
    ['Pasir Ris', 'East'],
    ['Tampines', 'East'],
    // North Region
    ['Sembawang', 'North'],
    ['Woodlands', 'North'],
    ['Yishun', 'North'],
    // North-East Region
    ['Ang Mo Kio', 'North-East'],
    ['Hougang', 'North-East'],
    ['Punggol', 'North-East'],
    ['Sengkang', 'North-East'],
    ['Serangoon', 'North-East'],
    // West Region
    ['Bukit Batok', 'West'],
    ['Bukit Panjang', 'West'],
    ['Choa Chu Kang', 'West'],
    ['Clementi', 'West'],
    ['Jurong East', 'West'],
    ['Jurong West', 'West'],
    ['Tengah', 'West'],
  ];

  const insertMany = db.transaction((data) => {
    for (const [name, region] of data) {
      insertTown.run(name, region);
    }
  });
  insertMany(towns);
}

const flatTypeCount = db.prepare('SELECT COUNT(*) as count FROM flat_types').get();
if (flatTypeCount.count === 0) {
  const insertFlatType = db.prepare('INSERT INTO flat_types (name, description) VALUES (?, ?)');
  const flatTypes = [
    ['1-Room', 'Studio apartment, typically 31-36 sqm'],
    ['2-Room Flexi', 'Flexible layout for singles/elderly, typically 36-45 sqm'],
    ['3-Room', 'Compact family flat, typically 60-68 sqm'],
    ['4-Room', 'Standard family flat, typically 90-93 sqm'],
    ['5-Room', 'Large family flat, typically 110-112 sqm'],
    ['3Gen', 'Multi-generational flat, typically 115 sqm'],
    ['Executive', 'Premium flat with additional space, typically 130-145 sqm'],
    ['DBSS', 'Design, Build and Sell Scheme flat'],
    ['Jumbo', 'Two combined flats, typically 150+ sqm'],
  ];

  const insertMany = db.transaction((data) => {
    for (const [name, description] of data) {
      insertFlatType.run(name, description);
    }
  });
  insertMany(flatTypes);
}

module.exports = db;
