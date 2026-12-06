#Import necessary modules
#Flask is used for creating a Flask Web Application
#send_from_directory is used for sending files from the specified directory to the browser
#request is used for retrieving request data sent from the frontend
#jsonify is used for converting Python data into a JSON-formatted HTTP response
from flask import Flask, send_from_directory, request,  jsonify
import json

app = Flask(__name__)#Created a Flask application object and assigned it to the variable app

#validate player name and age
@app.route("/api/age-check", methods=["POST"])
def validate_player():
    data = request.get_json()
    name = data.get("name", "")#Defaults to empty if the name cannot be retrieved
    age = data.get("age")
    if not name.strip() or age <= 0:#Determine whether the name is empty or contains only spaces. also determine if age is less than 0.
        return jsonify({
            "valid": False,
            "message": "Please enter a valid age or name."
        }), 400
    if age < 12:
        return jsonify({
        "valid": False,
        "message": "Sorry, this game is not suitable for minors (under 12)."
        }), 400


    return jsonify({"valid": True}), 200

# Calculate the final game result
@app.route("/api/result", methods=["POST"])
def calculate_result():
    data = request.get_json()

    wukong = data.get("wukong", 0)
    bajay = data.get("bajay", 0)
    sandy = data.get("sandy", 0)
    total_trust = wukong + bajay + sandy
    trust_percent = round(total_trust / 120 * 100)
    if total_trust >= 80:
        ending = "Best partnership. The team start their journey as trust and equal companions."
    elif total_trust >= 40:
        ending = "Good cooperation. The team functions like a professional group in the beginning."
    else:
        ending = "Forced team. The team walk into the journey under tension and mistrust."
    return jsonify({
    "totalTrust": total_trust,
    "trustPercent": trust_percent,
    "ending": ending
    }), 200

# Create save Game Progress API
@app.route("/api/save", methods=["POST"])#Create an API route named /api/save and allow the frontend to submit data to the backend.
def save_game():
    data = request.get_json()##Receive JSON data sent from the frontend.
    with open("save_data.json", "w", encoding="utf-8") as file:
        json.dump(data, file, indent=4)
    return jsonify({"message": "Data received"})#Return a message to the frontend indicating that the data was received successfully.

#Load Game Progress API
@app.route("/api/load", methods=["GET"])#create an API named /api/load, and used to request data from a server.
def load_game():
    try:
        with open("save_data.json", "r", encoding="utf-8") as file:
            data = json.load(file)#read data in json file
        return jsonify(data)#return data to frontend
    except FileNotFoundError:
        return jsonify({"message": "No saved game found"}), 404
    
# page route
@app.route("/")
def index():
    return send_from_directory("static/html", "index.html")

#Example: when try to get into "http://localhost:3000/home"page, Flask will execute the `home()` function and send `home.html`—located in the `static/html` folder—to the browser.
@app.route("/home")
def home():
    return send_from_directory("static/html", "home.html")

@app.route("/chapter-1")
def chapterOne():
    return send_from_directory("static/html", "chapterOne.html")

@app.route("/chapter-2")
def chapterTwo():
    return send_from_directory("static/html", "chapterTwo.html")

@app.route("/chapter-3")
def chapterThree():
    return send_from_directory("static/html", "chapterThree.html")

@app.route("/guide")
def guide():
    return send_from_directory("static/html", "guide.html")

@app.route("/status")
def status():
    return send_from_directory("static/html", "status.html")

@app.route("/game_result")
def game_result():
    return send_from_directory("static/html", "game_result.html")

#Static File Routing: By default, Flask automatically provides a route for accessing the `static` folder. so the following three lines no need to add.
#@app.route("/static/<path:filename>")
#def serve_static(filename):
#   return send_from_directory("static", filename)

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=3000, debug=True)