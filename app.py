import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from user import db, User


def create_app() -> Flask:
    app = Flask(__name__)

    database_url = os.getenv("DATABASE_URL", "sqlite:///erp.db")
    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)
    CORS(app)

    with app.app_context():
        db.create_all()

    @app.get("/health")
    def health():
        return {"status": "ok"}, 200

    @app.get("/users")
    def list_users():
        users = User.query.all()
        return jsonify([u.to_dict() for u in users])

    @app.post("/users")
    def create_user():
        payload = request.get_json(silent=True) or {}
        username = payload.get("username")
        email = payload.get("email")

        if not username or not email:
            return {"error": "'username' e 'email' são obrigatórios"}, 400

        if User.query.filter((User.username == username) | (User.email == email)).first():
            return {"error": "Usuário com mesmo username ou email já existe"}, 409

        user = User(username=username, email=email)
        db.session.add(user)
        db.session.commit()
        return user.to_dict(), 201

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)))


