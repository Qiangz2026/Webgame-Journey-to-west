from flask import Flask, send_from_directory, request,  jsonify
import json

app = Flask(__name__)

@app.route("/api/save", methods=["POST"])#Create an API route named /api/save and allow the frontend to submit data to the backend.
def save_game():
    data = request.get_json()##Receive JSON data sent from the frontend.
    with open("save_data.json", "w", encoding="utf-8") as file:
        json.dump(data, file, indent=4)
    return jsonify({"message": "Data received"})#Return a message to the frontend indicating that the data was received successfully.

@app.route("/api/load", methods=["GET"])#create an API named /api/load, and used to request data from a server.
def load_game():
    try:
        with open("save_data.json", "r", encoding="utf-8") as file:
            data = json.load(file)#read data in json file
        return jsonify(data)#return data to frontend
    except FileNotFoundError:
        return jsonify({"message": "No saved game found"}), 404
    

@app.route("/")
def index():
    return send_from_directory("static/html", "index.html")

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

@app.route("/static/<path:filename>")
def serve_static(filename):
    return send_from_directory("static", filename)

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=3000, debug=True)