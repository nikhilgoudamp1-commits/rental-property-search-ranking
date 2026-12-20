# Rental Property Search and Ranking System

A web application for searching rental properties and ranking matching listings using user preferences. The project is developed as three connected layers: React (frontend), Flask (backend/API), and MySQL (database).

> **Demo-data note:** The local demonstration database used during integration contained 73 published sample property listings. These are synthetic/sample listings for demonstration and are not verified real-world rental offers. The checked-in `database/seed.sql` is the project's seed script; verify the row count after importing it because the 73-record demonstration dataset may include records added separately to the local database.

## Project structure

```text
rental-property-search-ranking/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── database.py
│   ├── routes/
│   │   ├── search_routes.py
│   │   └── admin_routes.py
│   ├── services/
│   │   └── ranking_service.py
│   ├── requirements.txt
│   └── .env.example
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Technology stack

- Frontend: React and Vite
- Backend: Python and Flask
- Database: MySQL 8
- API communication: HTTP requests with JSON responses
- Admin authentication: signed token returned by the Flask login endpoint and sent as a Bearer token for protected admin requests

## Prerequisites

Install the following on the development computer:

- Python 3.13 (or a compatible Python 3 version)
- Node.js and npm
- MySQL Server 8.x
- Git (optional, for cloning the repository)

## Database setup

1. Start the MySQL server.
2. Create the database `rental_property_db` if it is not created by the schema script.
3. From the repository root, import the schema and seed scripts:

   ```cmd
   mysql -u root -p < database\schema.sql
   mysql -u root -p rental_property_db < database\seed.sql
   ```

4. Confirm that the tables were created and inspect the property count:

   ```sql
   USE rental_property_db;
   SHOW TABLES;
   SELECT COUNT(*) FROM properties WHERE status = 'published';
   ```

The project uses relational tables for users, locations, property types, properties, amenities, property-amenity mappings, and listing audit logs. Follow the SQL file's database selection/creation instructions if they differ from the commands above.

## Backend setup

Open Command Prompt in the repository root and run:

```cmd
cd backend
py -3.13 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
notepad .env
```

Edit `.env` locally with the MySQL connection details and a newly generated secret key. Do not commit or share `.env`.

Example `.env` format (use your own local values):

```dotenv
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_LOCAL_MYSQL_PASSWORD
DB_NAME=rental_property_db
DB_PORT=3306
SECRET_KEY=GENERATE_A_PRIVATE_RANDOM_SECRET
```

Start Flask:

```cmd
python app.py
```

The backend runs at `http://127.0.0.1:5000` by default.

Useful backend checks:

- `GET http://127.0.0.1:5000/`
- `GET http://127.0.0.1:5000/api/health`
- `GET http://127.0.0.1:5000/api/db-test`

## Frontend setup

Open a **second** Command Prompt window. Keep the Flask terminal running.

```cmd
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173` or another available port such as `5174`.

The frontend calls the Flask API at `http://127.0.0.1:5000`. Keep both the Flask and Vite development servers running while demonstrating the application.

## Main API endpoints

### Property search

`GET /api/properties/search`

Supported search filters include:

- `location` — locality/location text, e.g. `Vidyanagar`
- `max_rent` — maximum monthly rent
- `bedrooms` — preferred bedroom count
- `property_type` — property type filter
- `amenities` — requested amenities

Example:

```text
http://127.0.0.1:5000/api/properties/search?location=Vidyanagar&max_rent=12000
```

The response contains a result count and property records, including fields such as title, rent, bedrooms, bathrooms, locality, city, property type, amenities, and `ranking_score`.

### Admin authentication and property management

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/admin/login` | Authenticate an admin and return a token |
| `GET` | `/api/admin/properties` | Retrieve properties (Bearer token required) |
| `POST` | `/api/admin/properties` | Create a property (Bearer token required) |
| `PUT` | `/api/admin/properties/<property_id>` | Update a property (Bearer token required) |
| `DELETE` | `/api/admin/properties/<property_id>` | Delete a property (Bearer token required) |

Protected admin requests use this header:

```text
Authorization: Bearer <token-returned-by-login>
```

The integrated React admin screen was verified for login and retrieving/viewing properties. The backend exposes create/update/delete API routes, but the integrated frontend does not currently provide verified Add/Edit/Delete dashboard controls. Do not present those UI operations as completed until separately implemented and tested.

## Ranking approach

The backend ranking service uses weighted preference scoring:

- Location match: 40 points
- Budget match: 30 points
- Property type / bedroom preference: 20 points
- Amenities match: 10 points

The maximum-rent condition is also used as a hard filter. The returned `ranking_score` is included with each property so the frontend can display the backend-calculated match score. A score of 40 for a location-only search is expected when only the location preference is supplied.

## Integration flow

1. The user interacts with the React frontend and selects search preferences.
2. React sends an HTTP request to the Flask REST API.
3. Flask validates the request and queries MySQL.
4. The backend applies filtering and ranking logic.
5. Flask returns JSON data to React.
6. React renders the property cards and details.

Admin login follows a similar flow: React sends credentials to Flask, Flask authenticates the admin and returns a token, and React uses that token to retrieve protected admin property data.

## Demonstration checklist

1. Start MySQL.
2. Start Flask from `backend` and confirm `/api/db-test` returns a successful connection.
3. Start Vite from `frontend` and open the URL printed by Vite.
4. Browse listings and confirm properties load from the API.
5. Search for `Vidyanagar` (the integration test returned 25 records in the demonstration database).
6. Add a maximum rent of `12000` (the integration test returned 13 records for Vidyanagar in that database).
7. Open a property card and show its details.
8. Open Admin Login and show the dashboard property list.

The counts above describe the demonstration database at the time of integration; they can differ if the database contents change.

## Team responsibilities

- Data & Integrity: MySQL schema, relational data, and seed data
- Interface & Access: React frontend
- Logic & Rule: Flask backend, API, filters, and ranking logic
- Testing & Validation: test cases, execution results, and validation evidence

## Security and deployment notes

- Never commit `.env`, database passwords, admin passwords, or authentication tokens.
- The development admin credential used during local verification must be changed before public deployment or handover.
- Generate a private `SECRET_KEY` for each deployment and keep it outside version control.
- The sample listings are demonstration data, not verified real property advertisements.
- The Flask development server and Vite development server are intended for local development/demo use, not production deployment.
