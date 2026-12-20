
from flask import Blueprint, request, jsonify
from database import get_db_connection
from werkzeug.security import check_password_hash
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from flask import current_app
from functools import wraps

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


def verify_token(token):
    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
    try:
        data = serializer.loads(token, max_age=3600)
        return data.get("username")
    except (BadSignature, SignatureExpired):
        return None


def admin_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        auth = request.headers.get("Authorization", "")

        if not auth.startswith("Bearer "):
            return jsonify({"message": "Admin login required"}), 401

        username = verify_token(auth[7:])

        if not username:
            return jsonify({"message": "Invalid or expired token"}), 401

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        try:
            cursor.execute(
                "SELECT user_id FROM users WHERE username=%s AND role='admin'",
                (username,)
            )
            user = cursor.fetchone()

            if not user:
                return jsonify({"message": "Admin access denied"}), 403

            request.admin_user_id = user["user_id"]
        finally:
            cursor.close()
            connection.close()

        return function(*args, **kwargs)

    return wrapper


@admin_bp.route("/login", methods=["POST"])
def admin_login():
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"message": "Username and password required"}), 400

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT username, password_hash, role FROM users WHERE username=%s",
            (username,)
        )
        user = cursor.fetchone()

        if (
            not user
            or user["role"] != "admin"
            or not check_password_hash(user["password_hash"], password)
        ):
            return jsonify({"message": "Invalid admin credentials"}), 401

        serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
        token = serializer.dumps({"username": username})

        return jsonify({
            "status": "success",
            "message": "Admin login successful",
            "token": token
        })
    finally:
        cursor.close()
        connection.close()


@admin_bp.route("/properties", methods=["GET"])
@admin_required
def get_properties():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT p.*, l.locality, l.city, pt.type_name
            FROM properties p
            JOIN locations l ON p.location_id = l.location_id
            JOIN property_types pt ON p.type_id = pt.type_id
            ORDER BY p.property_id DESC
        """)
        properties = cursor.fetchall()

        return jsonify({
            "status": "success",
            "count": len(properties),
            "properties": properties
        })
    finally:
        cursor.close()
        connection.close()


def validate_property(data):
    required = ["title", "monthly_rent", "bedrooms", "location_id", "type_id"]

    for field in required:
        if data.get(field) in (None, ""):
            return field + " is required"

    try:
        if float(data["monthly_rent"]) <= 0:
            return "Rent must be greater than zero"
        if int(data["bedrooms"]) < 0:
            return "Bedrooms cannot be negative"
        int(data["location_id"])
        int(data["type_id"])
    except (ValueError, TypeError):
        return "Invalid numeric values"

    if len(str(data["title"])) > 200:
        return "Title is too long"

    return None


@admin_bp.route("/properties", methods=["POST"])
@admin_required
def add_property():
    data = request.get_json(silent=True) or {}
    error = validate_property(data)

    if error:
        return jsonify({"message": error}), 400

    status = data.get("status", "draft")
    if status not in ("draft", "published", "inactive"):
        return jsonify({"message": "Invalid status"}), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO properties
            (title, description, monthly_rent, bedrooms, bathrooms,
             area_sqft, location_id, type_id, created_by, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            data["title"], data.get("description"),
            data["monthly_rent"], int(data["bedrooms"]),
            data.get("bathrooms", 1), data.get("area_sqft"),
            int(data["location_id"]), int(data["type_id"]),
            request.admin_user_id, status
        ))

        connection.commit()
        return jsonify({
            "status": "success",
            "message": "Property added",
            "property_id": cursor.lastrowid
        }), 201
    except Exception:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()


@admin_bp.route("/properties/<int:property_id>", methods=["PUT"])
@admin_required
def update_property(property_id):
    data = request.get_json(silent=True) or {}
    error = validate_property(data)

    if error:
        return jsonify({"message": error}), 400

    status = data.get("status", "draft")
    if status not in ("draft", "published", "inactive"):
        return jsonify({"message": "Invalid status"}), 400

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            UPDATE properties
            SET title=%s, description=%s, monthly_rent=%s,
                bedrooms=%s, bathrooms=%s, area_sqft=%s,
                location_id=%s, type_id=%s, status=%s
            WHERE property_id=%s
        """, (
            data["title"], data.get("description"),
            data["monthly_rent"], int(data["bedrooms"]),
            data.get("bathrooms", 1), data.get("area_sqft"),
            int(data["location_id"]), int(data["type_id"]),
            status, property_id
        ))

        if cursor.rowcount == 0:
            cursor.execute(
                "SELECT property_id FROM properties WHERE property_id=%s",
                (property_id,)
            )
            if not cursor.fetchone():
                return jsonify({"message": "Property not found"}), 404

        connection.commit()
        return jsonify({"status": "success", "message": "Property updated"})
    except Exception:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()


@admin_bp.route("/properties/<int:property_id>", methods=["DELETE"])
@admin_required
def delete_property(property_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM properties WHERE property_id=%s",
            (property_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({"message": "Property not found"}), 404

        connection.commit()
        return jsonify({"status": "success", "message": "Property deleted"})
    finally:
        cursor.close()
        connection.close()
