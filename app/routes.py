from flask import Blueprint, render_template, request, jsonify, current_app
from .rainfall import find_location, annual_rainfall_average

main = Blueprint("main", __name__)

@main.get("/")
def home():
    return render_template("index.html")

@main.post("/api/estimate")
def estimate():
    d = request.get_json(silent=True) or {}
    try:
        area = float(d.get("roof_area", 0))
        coefficient = float(d.get("coefficient", .8))
        mode = d.get("rainfall_mode", "manual")
        if not 1 <= area <= 1000000:
            return jsonify(error="Roof area must be between 1 and 1,000,000 m²."), 400
        if not .1 <= coefficient <= 1:
            return jsonify(error="Runoff coefficient must be between 0.1 and 1.0."), 400
        location_name = (d.get("location") or "").strip()
        location, yearly = None, {}
        if mode == "automatic":
            if not location_name:
                return jsonify(error="Enter a location for automatic rainfall data."), 400
            location = find_location(location_name)
            rainfall, yearly = annual_rainfall_average(location["latitude"], location["longitude"])
        elif mode == "manual":
            rainfall = float(d.get("rainfall_mm", 0))
            if not 1 <= rainfall <= 10000:
                return jsonify(error="Rainfall must be between 1 and 10,000 mm."), 400
        else:
            return jsonify(error="Choose automatic or manual rainfall mode."), 400
        litres = area * rainfall * coefficient
        mysql = current_app.extensions.get("mysql")
        if mysql:
            try:
                cur = mysql.connection.cursor()
                cur.execute(
                    "INSERT INTO estimates (location_name, roof_area_m2, annual_rainfall_mm, runoff_coefficient, estimated_litres, rainfall_mode) VALUES (%s,%s,%s,%s,%s,%s)",
                    (location_name or "Manual entry", area, rainfall, coefficient, round(litres), mode))
                mysql.connection.commit()
                cur.close()
            except Exception:
                pass
        return jsonify(location=location, roof_area=area, rainfall_mm=rainfall,
            coefficient=coefficient, gross_litres=round(area*rainfall),
            harvestable_litres=round(litres), harvestable_kl=round(litres/1000, 2),
            yearly_rainfall=yearly, mode=mode)
    except ValueError as e:
        return jsonify(error=str(e)), 400
    except Exception:
        return jsonify(error="Rainfall service unavailable. Try manual rainfall entry."), 502

@main.get("/health")
def health():
    return jsonify(status="ok")
