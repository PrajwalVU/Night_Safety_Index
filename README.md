# Night Safety Index

A comprehensive web application designed to help women and night commuters stay safe by providing real-time safety information about streets and areas in Bengaluru, India.

## Features

- **Safety Checker**: Calculate safety scores for any area based on lighting, crowd density, past incidents, and nearby safe spots
- **Route Advisor**: Get safer route suggestions between locations
- **Community Reports**: Report and view unsafe spots shared by the community
- **Emergency Mode**: Quick access to nearby safe spots, emergency helplines, and location sharing
- **Personalised Safety Profile**: Get customized safety recommendations based on commute time, gender, and travel preferences
- **Interactive Heatmap**: Visual representation of safety scores across Bengaluru with real-time updates

## Tech Stack

### Frontend
- React 18
- React Router DOM
- Leaflet Maps
- Vite
- CSS3

### Backend
- Node.js
- Express.js
- SQLite3
- RESTful API

## Installation

1. Clone the repository
```bash
https://github.com/PrajwalVU/UB-1058.git
```

2. Install dependencies
```bash
npm run install-all
```

3. Initialize the database (runs automatically on first server start)

4. Start the development servers
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

## Project Structure

```
final draft/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   └── App.jsx        # Main app component
│   └── package.json
├── server/                 # Node.js backend
│   ├── routes/            # API routes
│   ├── database/          # Database setup
│   └── index.js           # Server entry point
└── package.json           # Root package.json
```

## API Endpoints

### Locations
- `GET /api/locations` - Get all locations
- `GET /api/locations/:name` - Get location by name
- `POST /api/locations/calculate-score` - Calculate safety score

### Routes
- `POST /api/routes/suggest` - Suggest safer route

### Reports
- `GET /api/reports` - Get all community reports
- `POST /api/reports` - Create new report

### Emergency
- `GET /api/emergency/helplines` - Get emergency helplines
- `POST /api/emergency/nearby-safe-spots` - Get nearby safe spots

## Safety Score Algorithm

The safety score (0-100) is calculated using:
- **Lighting Score** (30%): Quality of street lighting (0-10)
- **Crowd Density** (25%): Average crowd presence (0-10)
- **Past Incidents** (25%): Historical safety incidents (lower is better)
- **Nearby Safe Spots** (20%): Number of nearby safe locations (police stations, metro stations, etc.)

## Database Schema

- **locations**: Stores area information and safety metrics
- **safe_spots**: Stores nearby safe locations (police stations, metro, shops, etc.)
- **community_reports**: User-reported unsafe spots
- **routes**: Calculated route data
- **user_profiles**: User preferences for personalized recommendations

## Contributing

This project is designed to help improve safety for women and night commuters. Contributions are welcome!

## License

MIT License

## Support

For issues or questions, please contact the development team.
