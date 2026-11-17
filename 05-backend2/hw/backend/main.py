from flask import Flask
from flask_cors import CORS

from routes.auth import auth_bp

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])

app.register_blueprint(auth_bp, url_prefix="/api/auth")

if __name__ == "__main__":
    app.run(port=8000, debug=True)
