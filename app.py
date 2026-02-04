from flask import Flask, render_template, request, jsonify
import os
from dotenv import load_dotenv
import json

app = Flask(__name__)

# Load password from .env file
load_dotenv()
PASSWORD = os.getenv("CAMPUS_PASSWORD", "default_password")

DATA_FILE = "feedback_storage.json"

# Load existing data or create new
def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return {"ratings": {}, "comments": []}

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

# Initialize data
stored_data = load_data()
comments_data = stored_data.get("comments", [])

# Always ensure all rating keys exist
feedback_data = {
    "Excellent": 0,
    "Good": 0,
    "Neutral": 0,
    "Bad": 0,
    "Very Poor": 0
}

# Update with stored values if they exist
if "ratings" in stored_data:
    for key in feedback_data.keys():
        if key in stored_data["ratings"]:
            feedback_data[key] = stored_data["ratings"][key]

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    if data["password"] == PASSWORD and data["campus"]:
        return jsonify({"status": "success"})
    return jsonify({"status": "fail"})

@app.route("/submit", methods=["POST"])
def submit():
    data = request.json

    feedback_data[data["rating"]] += 1

    comments_data.append({
        "student": data["student"],
        "teacher": data["teacher"],
        "rating": data["rating"],
        "comment": data["comment"],
        "department": data.get("department", "")  # Added department field
    })
    
    # Save data to file
    save_data({"ratings": feedback_data, "comments": comments_data})

    return jsonify({"status": "saved"})

@app.route("/report")
def report():
    return jsonify({
        "ratings": feedback_data,
        "comments": comments_data
    })

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)