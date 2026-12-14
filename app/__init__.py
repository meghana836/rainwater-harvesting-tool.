import os
from flask import Flask
from dotenv import load_dotenv

load_dotenv()

def create_app():
    app = Flask(__name__)
    app.config.update(
        SECRET_KEY=os.getenv("SECRET_KEY", "dev-only-change-me"),
        MYSQL_HOST=os.getenv("MYSQL_HOST", "127.0.0.1"),
        MYSQL_USER=os.getenv("MYSQL_USER", "root"),
        MYSQL_PASSWORD=os.getenv("MYSQL_PASSWORD", ""),
        MYSQL_DB=os.getenv("MYSQL_DB", "rainwater_tool"),
        MYSQL_PORT=int(os.getenv("MYSQL_PORT", "3306")),
        MYSQL_CURSORCLASS="DictCursor"
    )
    try:
        from flask_mysqldb import MySQL
        app.extensions["mysql"] = MySQL(app)
    except Exception:
        app.extensions["mysql"] = None
    from .routes import main
    app.register_blueprint(main)
    return app
