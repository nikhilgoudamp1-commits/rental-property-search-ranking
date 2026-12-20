
import os
from flask import Flask, jsonify
from flask_cors import CORS
from database import get_db_connection
from routes.search_routes import search_bp
from routes.admin_routes import admin_bp

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv(
    "SECRET_KEY",
    "temporary-development-secret-change-before-deployment"
)

CORS(app)

app.register_blueprint(search_bp)
app.register_blueprint(admin_bp)


@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to Rental Property Search and Ranking System!",
        "status": "Backend is running successfully"
    })


@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "Rental Property Backend API is working"
    })


@app.route("/api/db-test")
def db_test():
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        cursor.execute("SELECT DATABASE()")
        database_name = cursor.fetchone()[0]
        cursor.close()
        connection.close()

        return jsonify({
            "status": "success",
            "message": "MySQL connected successfully",
            "database": database_name
        })
    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
