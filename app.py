import os
from flask import Flask, render_template, request, jsonify
from utils.metrics import compute_metrics
from algorithms.image_compress import analyze_image
from algorithms.video_compress import analyze_video

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024

ALLOWED_IMAGE = {".png",".jpg",".jpeg",".bmp",".gif",".tiff",".webp"}
ALLOWED_VIDEO = {".mp4",".avi",".mkv",".mov",".wmv",".flv",".webm",".mpeg"}

@app.route("/")
def welcome():
    return render_template("welcome.html")

@app.route("/dashboard")
def dashboard():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    text = None
    if "file" in request.files:
        f = request.files["file"]
        if not f.filename.endswith(".txt"):
            return jsonify({"error": "Only .txt files supported."}), 400
        try:
            text = f.read().decode("utf-8")
        except:
            return jsonify({"error": "File must be UTF-8."}), 400
    elif request.is_json:
        text = (request.get_json(silent=True) or {}).get("text","").strip()
    else:
        text = request.form.get("text","").strip()
    if not text:
        return jsonify({"error": "Input is empty."}), 400
    try:
        results = compute_metrics(text)
        results["input_length"] = len(text)
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/analyze-image", methods=["POST"])
def analyze_image_route():
    if "file" not in request.files:
        return jsonify({"error": "No image uploaded."}), 400
    f = request.files["file"]
    ext = os.path.splitext(f.filename)[1].lower()
    if ext not in ALLOWED_IMAGE:
        return jsonify({"error": "Unsupported image type."}), 400
    try:
        return jsonify(analyze_image(f.read(), f.filename))
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/analyze-video", methods=["POST"])
def analyze_video_route():
    if "file" not in request.files:
        return jsonify({"error": "No video uploaded."}), 400
    f = request.files["file"]
    ext = os.path.splitext(f.filename)[1].lower()
    if ext not in ALLOWED_VIDEO:
        return jsonify({"error": "Unsupported video type."}), 400
    try:
        return jsonify(analyze_video(f.read(), f.filename))
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)