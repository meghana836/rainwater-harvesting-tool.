# Rainwise — Rainwater Harvesting Feasibility & Awareness Tool

## Stack
- Frontend: HTML, CSS, JavaScript, Chart.js
- Backend: Python Flask
- Database: MySQL (optional for calculator use)
- Automatic rainfall: Open-Meteo Geocoding + Historical Archive APIs

## Features
- Responsive modern dashboard.
- Roof area and roof-surface runoff coefficient.
- Manual annual rainfall entry.
- Automatic location lookup and average rainfall across the latest five complete calendar years.
- Estimated harvestable litres and historical annual rainfall chart.
- Saves estimates to MySQL when configured; calculator can run without MySQL.

## Added planning tools
- Feasibility checker using roof area × rainfall × roof runoff coefficient, with transparent screening recommendations.
- Editable installation cost estimator with itemised INR totals, a 10% contingency line, CSV export and print support. Default prices are illustrative only.
- Maintenance guide and checklist.
- Browser-based maintenance reminders saved in the current browser's local storage. Notifications require permission and the page to be open. These reminders do not sync across devices; email and background push notifications are not configured.

## Formula
`Harvestable litres = roof area (m²) × annual rainfall (mm) × runoff coefficient`
1 mm of rainfall on 1 m² equals 1 litre.

## Run locally
1. Install Python 3.10+ and (optionally) MySQL 8+.
2. Open a terminal in this folder.
3. Create a virtual environment: `python -m venv .venv`
4. Activate it: Windows `.venv\\Scripts\\activate`; macOS/Linux `source .venv/bin/activate`
5. Install dependencies: `pip install -r requirements.txt`
6. Copy `.env.example` to `.env` and edit the MySQL credentials if you want database saving.
7. Run `database/schema.sql` in MySQL to create the database/table.
8. Start: `python run.py`
9. Visit `http://127.0.0.1:5000`.

MySQL is optional for using the calculator. If it is not configured, estimates are calculated but not saved.

## Deploy to Render
1. Create a new Web Service in Render and connect this GitHub repository.
2. Render can use the included `render.yaml` configuration.
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn run:app`
5. Set a strong `SECRET_KEY` environment variable. MySQL environment variables are needed only if you configure a compatible MySQL database.

## Automatic data method
The entered place is geocoded to coordinates. Daily precipitation is fetched for the latest five completed calendar years, summed by year, then averaged. Network/data coverage can vary. Use manual rainfall entry if the data service is unavailable.

## Important limitations
This is a preliminary awareness estimate, not a construction design or guarantee. It does not size tanks or account fully for first-flush diversion, roof cleanliness, conveyance losses, overflow, seasonal storage demand, water quality, or recharge-site conditions. Do not assume harvested water is safe to drink without suitable treatment and testing. Check local regulations and consult qualified professionals before construction.

## Production checklist
Use a strong secret key, disable Flask debug mode, use HTTPS and a production WSGI server, add caching/rate limiting, and test API failures and calculations.
