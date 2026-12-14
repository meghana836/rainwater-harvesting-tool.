import requests
from datetime import date

def find_location(place):
    r = requests.get("https://geocoding-api.open-meteo.com/v1/search",
        params={"name": place, "count": 1, "language": "en", "format": "json"}, timeout=12)
    r.raise_for_status()
    results = r.json().get("results", [])
    if not results:
        raise ValueError("Location not found. Try a nearby city or district.")
    x = results[0]
    return {"name": x.get("name", place), "admin": x.get("admin1", ""),
            "country": x.get("country", ""), "latitude": x["latitude"],
            "longitude": x["longitude"]}

def annual_rainfall_average(latitude, longitude):
    end_year = date.today().year - 1
    start_year = end_year - 4
    params = {"latitude": latitude, "longitude": longitude,
              "start_date": f"{start_year}-01-01", "end_date": f"{end_year}-12-31",
              "daily": "precipitation_sum", "timezone": "auto"}
    r = requests.get("https://archive-api.open-meteo.com/v1/archive", params=params, timeout=25)
    r.raise_for_status()
    daily = r.json().get("daily", {})
    totals = {}
    for day, value in zip(daily.get("time", []), daily.get("precipitation_sum", [])):
        if value is not None:
            year = day[:4]
            totals[year] = totals.get(year, 0.0) + float(value)
    if not totals:
        raise ValueError("Rainfall history is unavailable for this location.")
    return round(sum(totals.values()) / len(totals), 1), totals
