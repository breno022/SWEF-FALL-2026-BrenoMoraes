"""Auth routes: login (issues a JWT) and a protected /me route."""
import datetime
import os
from functools import wraps

import jwt
from flask import Blueprint, jsonify, request, g

auth_bp = Blueprint("auth", __name__)

# Hardcoded credentials (no database yet). Lives ONLY on the backend.
USERS = {
    "breno": "tamid123",
    "admin": "password",
}

SECRET_KEY = os.environ.get("JWT_SECRET", "dev-secret-change-me")
ALGORITHM = "HS256"
TOKEN_MINUTES = 60


def create_access_token(username: str) -> str:
    payload = {
        "sub": username,
        "exp": datetime.datetime.now(datetime.timezone.utc)
        + datetime.timedelta(minutes=TOKEN_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def require_auth(f):
    """Decorator: rejects the request with 401 unless a valid Bearer token is sent."""

    @wraps(f)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return jsonify({"error": "Missing or malformed token"}), 401
        token = header.split(" ", 1)[1]
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
        g.username = payload["sub"]
        return f(*args, **kwargs)

    return wrapper


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    username = data.get("username", "")
    password = data.get("password", "")

    if USERS.get(username) != password or not username:
        return jsonify({"error": "Invalid username or password"}), 401

    return jsonify({"access_token": create_access_token(username), "token_type": "bearer"})


@auth_bp.get("/me")
@require_auth
def me():
    return jsonify({"message": f"Welcome, {g.username}!", "username": g.username})
