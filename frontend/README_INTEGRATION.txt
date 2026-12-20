RENTFINDER FRONTEND + FLASK BACKEND CONNECTION PATCH

Files to replace in the frontend project's src folder:
- App.jsx
- propertydetails.jsx
- AdminDashboard.jsx

The frontend uses this Flask base URL:
http://127.0.0.1:5000

Connected endpoints:
- GET  /api/properties/search
- POST /api/admin/login
- GET  /api/admin/properties (Bearer token)

The search UI loads property records from the Flask API instead of using the
73 hardcoded React demo records. Backend ranking_score is displayed in Best
Match mode. Admin login uses the Flask token endpoint and then loads the
admin property list.

Important:
- Keep Flask running on port 5000 while using the frontend.
- Keep the Vite frontend running on its displayed port (for example 5174).
- This patch connects search, ranking display, admin login, and admin property
  retrieval. It does not add create/edit/delete buttons to the admin UI.
- Property pictures still use generic placeholder images unless the API
  provides image_url or image fields.
