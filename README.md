# HDB Listings Singapore

A property listing platform focused on HDB (Housing Development Board) flats in Singapore. Browse, search, and list HDB properties for sale or rent.

## Features

- Browse HDB listings across all 27 towns in Singapore
- Filter by town, flat type, price range, floor area, and more
- View detailed property information including amenities, lease details, and contact info
- Create new listings with comprehensive property details
- Responsive design for desktop and mobile devices

## Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database with better-sqlite3
- **Express Validator** for input validation
- RESTful API design

### Frontend
- **React 18** with TypeScript
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Vite** for development and build

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── index.js          # Express server entry point
│   │   ├── database.js       # SQLite database setup
│   │   ├── seed.js           # Sample data seeder
│   │   └── routes/
│   │       ├── listings.js   # Listings CRUD endpoints
│   │       ├── towns.js      # Towns endpoints
│   │       └── flatTypes.js  # Flat types endpoints
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript type definitions
│   │   ├── App.tsx           # Main app component
│   │   └── main.tsx          # Entry point
│   ├── index.html
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
npm run seed  # Populate database with sample data
npm start     # Start the API server on port 3001
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev   # Start development server on port 5173
```

The frontend development server proxies API requests to the backend.

## API Endpoints

### Listings
- `GET /api/listings` - Get all listings with filters
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create new listing
- `PUT /api/listings/:id` - Update listing
- `DELETE /api/listings/:id` - Delete listing

### Towns
- `GET /api/towns` - Get all towns
- `GET /api/towns/by-region` - Get towns grouped by region
- `GET /api/towns/:id` - Get town with recent listings

### Flat Types
- `GET /api/flat-types` - Get all flat types
- `GET /api/flat-types/:id` - Get flat type with recent listings

### Other
- `GET /api/stats` - Get platform statistics
- `GET /api/health` - Health check

## Query Parameters for Listings

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 12, max: 100) |
| town | string | Filter by town name |
| flatType | string | Filter by flat type |
| minPrice | number | Minimum price |
| maxPrice | number | Maximum price |
| minArea | number | Minimum floor area (sqm) |
| maxArea | number | Maximum floor area (sqm) |
| listingType | string | 'sale' or 'rent' |
| sortBy | string | 'price', 'area', 'created_at', 'remaining_lease' |
| sortOrder | string | 'asc' or 'desc' |
| search | string | Search in title, street, block |

## HDB Towns Covered

### Central Region
Bishan, Bukit Merah, Bukit Timah, Central Area, Geylang, Kallang/Whampoa, Marine Parade, Queenstown, Toa Payoh

### East Region
Bedok, Pasir Ris, Tampines

### West Region
Bukit Batok, Bukit Panjang, Choa Chu Kang, Clementi, Jurong East, Jurong West, Tengah

### North Region
Sembawang, Woodlands, Yishun

### North-East Region
Ang Mo Kio, Hougang, Punggol, Sengkang, Serangoon

## Flat Types

- 1-Room (31-36 sqm)
- 2-Room Flexi (36-45 sqm)
- 3-Room (60-68 sqm)
- 4-Room (90-93 sqm)
- 5-Room (110-112 sqm)
- 3Gen (115 sqm)
- Executive (130-145 sqm)
- DBSS
- Jumbo (150+ sqm)

## License

MIT
