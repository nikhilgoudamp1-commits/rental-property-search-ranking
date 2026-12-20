
from flask import Blueprint, request, jsonify
from database import get_db_connection

search_bp = Blueprint("search", __name__)


@search_bp.route("/api/properties/search", methods=["GET"])
def search_properties():

    location = request.args.get("location", "").strip()
    max_rent = request.args.get("max_rent", type=float)
    bedrooms = request.args.get("bedrooms", type=int)
    property_type = request.args.get("property_type", "").strip()
    requested_amenities = [
        item.strip().lower()
        for item in request.args.get("amenities", "").split(",")
        if item.strip()
    ]

    if max_rent is not None and max_rent <= 0:
        return jsonify({
            "status": "error",
            "message": "Maximum rent must be positive."
        }), 400

    if bedrooms is not None and bedrooms <= 0:
        return jsonify({
            "status": "error",
            "message": "Bedrooms must be positive."
        }), 400

    query = """
        SELECT
            p.property_id,
            p.title,
            p.description,
            p.monthly_rent,
            p.bedrooms,
            p.bathrooms,
            p.area_sqft,
            l.locality,
            l.city,
            pt.type_name,
            GROUP_CONCAT(DISTINCT a.amenity_name) AS amenities
        FROM properties p
        JOIN locations l
            ON p.location_id = l.location_id
        JOIN property_types pt
            ON p.type_id = pt.type_id
        LEFT JOIN property_amenities pa
            ON p.property_id = pa.property_id
        LEFT JOIN amenities a
            ON pa.amenity_id = a.amenity_id
        WHERE p.status = 'published'
    """

    params = []

    if location:
        query += """
            AND (
                l.locality LIKE %s
                OR l.city LIKE %s
            )
        """
        params.extend([
            f"%{location}%",
            f"%{location}%"
        ])

    if max_rent is not None:
        query += " AND p.monthly_rent <= %s"
        params.append(max_rent)

    if bedrooms is not None:
        query += " AND p.bedrooms = %s"
        params.append(bedrooms)

    if property_type:
        query += " AND pt.type_name = %s"
        params.append(property_type)

    query += """
        GROUP BY
            p.property_id,
            p.title,
            p.description,
            p.monthly_rent,
            p.bedrooms,
            p.bathrooms,
            p.area_sqft,
            l.locality,
            l.city,
            pt.type_name
    """

    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(query, params)
        properties = cursor.fetchall()

        cursor.close()

        for prop in properties:

            score = 0
            matched_amenities = []

            property_amenities = [
                item.strip().lower()
                for item in (prop["amenities"] or "").split(",")
                if item.strip()
            ]

            # 1. Location match: 40 points
            if location:
                score += 40

            # 2. Budget suitability: 30 points
            if max_rent is not None:
                if float(prop["monthly_rent"]) <= max_rent:
                    score += 30

            # 3. Property type and bedroom preference: 20 points
            preference_count = 0
            matched_preferences = 0

            if property_type:
                preference_count += 1
                if prop["type_name"].lower() == property_type.lower():
                    matched_preferences += 1

            if bedrooms is not None:
                preference_count += 1
                if int(prop["bedrooms"]) == bedrooms:
                    matched_preferences += 1

            if preference_count:
                score += 20 * (
                    matched_preferences / preference_count
                )

            # 4. Amenities match: 10 points
            if requested_amenities:
                matched_amenities = [
                    amenity
                    for amenity in requested_amenities
                    if amenity in property_amenities
                ]

                score += 10 * (
                    len(matched_amenities) /
                    len(requested_amenities)
                )

            prop["monthly_rent"] = float(prop["monthly_rent"])
            prop["ranking_score"] = round(score, 2)
            prop["amenities"] = property_amenities
            prop["matched_amenities"] = matched_amenities

        # Highest ranking first.
        # If scores are equal, lower rent comes first.
        properties.sort(
            key=lambda p: (
                -p["ranking_score"],
                p["monthly_rent"],
                p["property_id"]
            )
        )

        return jsonify({
            "status": "success",
            "count": len(properties),
            "properties": properties
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500

    finally:
        if connection and connection.is_connected():
            connection.close()
