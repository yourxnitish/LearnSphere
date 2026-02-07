import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_sqlalchemy import SQLAlchemy
from services.ai_engine import generate_explanation, generate_code, generate_syllabus, generate_topic_content, optimize_code
from services.code_executor import execute_code
from models import db, User, Progress

app = Flask(__name__)
CORS(app)

# Database Config
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'learnsphere.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Initialize DB
with app.app_context():
    db.create_all()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "LearnSphere AI Backend", "db": "connected"})

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "message": "Welcome to LearnSphere Backend!",
        "status": "running",
        "endpoints": ["/health", "/api/explain", "/api/generate-code", "/api/sync-progress"]
    })

@app.route('/api/explain', methods=['POST'])
def explain():
    data = request.json
    concept = data.get('concept')
    depth = data.get('depth', 'beginner')
    
    if not concept:
        return jsonify({"error": "Missing concept"}), 400
        
    explanation = generate_explanation(concept, depth)
    return jsonify({"explanation": explanation})

@app.route('/api/generate-code', methods=['POST'])
def get_code():
    data = request.json
    prompt = data.get('prompt')
    
    if not prompt:
        return jsonify({"error": "Missing prompt"}), 400
        
    code = generate_code(prompt)
    return jsonify({"code": code})

from flask_pymongo import PyMongo
from datetime import datetime

# ... (Imports)

app = Flask(__name__)
CORS(app)

# Database Config (SQLite for User/Progress)
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'learnsphere.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# MongoDB Config (For Syllabus Caching & Detailed Use API data)
app.config["MONGO_URI"] = "mongodb://localhost:27017/learnsphere"
mongo = PyMongo(app)

db.init_app(app)

# ... (Routes)

@app.route('/api/generate-syllabus', methods=['POST'])
def get_syllabus():
    data = request.json
    subject = data.get('subject')
    dept = data.get('dept')
    level = data.get('level', 'University')
    
    # 1. Check Cache in MongoDB
    cache_key = {"subject": subject.lower(), "dept": dept.lower(), "level": level.lower()}
    cached_syllabus = mongo.db.syllabus_cache.find_one(cache_key)
    
    # Check for BAD cache (the issue user reported)
    if cached_syllabus:
        is_bad_cache = (
            "Error generating topics" in cached_syllabus.get("beginner", []) or
            len(cached_syllabus.get("beginner", [])) == 0
        )
        
        if is_bad_cache:
            print("Found bad cache, deleting...", cache_key)
            mongo.db.syllabus_cache.delete_one(cache_key)
            cached_syllabus = None # Force regenerate
        else:
            return jsonify({
                "beginner": cached_syllabus.get("beginner", []),
                "intermediate": cached_syllabus.get("intermediate", []),
                "advanced": cached_syllabus.get("advanced", []),
                "source": "cache"
            })

    # 2. If not in cache, Generate with AI
    syllabus = generate_syllabus(subject, dept, level)
    
    if not syllabus:
        return jsonify({"error": "Failed to generate syllabus. AI Provider Error."}), 500

    # 3. Store in MongoDB (Only if valid)
    if syllabus and syllabus.get("beginner"):
        new_record = {
            "subject": subject.lower(),
            "dept": dept.lower(),
            "level": level.lower(),
            "beginner": syllabus.get("beginner", []),
            "intermediate": syllabus.get("intermediate", []),
            "advanced": syllabus.get("advanced", []),
            "created_at": datetime.utcnow()
        }
        mongo.db.syllabus_cache.insert_one(new_record)
        syllabus["source"] = "ai"

    return jsonify(syllabus)

@app.route('/api/generate-topic-content', methods=['POST'])
def get_topic_content():
    data = request.json
    topic = data.get('topic')
    subject = data.get('subject')
    
    content = generate_topic_content(topic, subject)
    content = generate_topic_content(topic, subject)
    return jsonify(content)

@app.route('/api/execute-code', methods=['POST'])
def run_code():
    data = request.json
    code = data.get('code')
    language = data.get('language')
    
    if not code or not language:
        return jsonify({"output": "", "error": "Missing code or language"}), 400
        
    result = execute_code(code, language)
    return jsonify(result)

@app.route('/api/optimize-code', methods=['POST'])
def optimize():
    data = request.json
    code = data.get('code')
    language = data.get('language')
    
    if not code:
        return jsonify({"optimized_code": "No code provided"}), 400
        
    optimization = optimize_code(code, language)
    return jsonify({"optimized_code": optimization})

# --- Database Routes ---

@app.route('/api/update-course-meta', methods=['POST'])
def update_course_meta():
    data = request.json
    username = data.get('username', 'guest')
    subject = data.get('subject')
    total_topics = data.get('total_topics')
    
    if not total_topics:
         return jsonify({"error": "Missing total_topics"}), 400

    mongo.db.users.update_one(
        {"username": username},
        {"$set": {
            "active_course": {
                "subject": subject,
                "total_topics": total_topics,
                "last_updated": datetime.utcnow()
            }
        }},
        upsert=True
    )
    
    return jsonify({"message": "Course meta updated"})

@app.route('/api/sync-progress', methods=['POST'])
def sync_progress():
    data = request.json
    username = data.get('username', 'guest')
    topic_id = data.get('topic_id')
    xp = data.get('xp', 0)
    
    if not topic_id:
        return jsonify({"error": "Missing topic_id"}), 400

    # MongoDB: Update User Progress
    user = mongo.db.users.find_one({"username": username})
    
    if not user:
        mongo.db.users.insert_one({
            "username": username,
            "xp": xp,
            "completed_topics": [{"topic": topic_id, "date": datetime.utcnow()}]
        })
    else:
        # Check if topic already completed
        already_completed = any(t['topic'] == topic_id for t in user.get('completed_topics', []))
        
        if not already_completed:
            mongo.db.users.update_one(
                {"username": username},
                {
                    "$inc": {"xp": xp},
                    "$push": {"completed_topics": {"topic": topic_id, "date": datetime.utcnow()}}
                }
            )
        else:
            # Optional: Update XP or Date if re-attempting? For now, do nothing.
            pass
    
    # Get updated total XP
    updated_user = mongo.db.users.find_one({"username": username})
    return jsonify({"message": "Progress synced to MongoDB", "total_xp": updated_user.get('xp', 0)})

@app.route('/api/get-progress/<username>', methods=['GET'])
def get_progress(username):
    user = mongo.db.users.find_one({"username": username})
    
    if not user:
        return jsonify({"topics": [], "xp": 0})
    
    topics = [t['topic'] for t in user.get('completed_topics', [])]
    active_course = user.get('active_course', {})
    total_goal = active_course.get('total_topics', 0)
    subject_name = active_course.get('subject', 'General')

    # Fallback: If no goal stored, try to find the latest syllabus from cache
    if total_goal == 0:
        latest_syllabus = mongo.db.syllabus_cache.find_one(sort=[('_id', -1)])
        if latest_syllabus:
            # Calculate total
            b_count = len(latest_syllabus.get('beginner', []))
            i_count = len(latest_syllabus.get('intermediate', []))
            a_count = len(latest_syllabus.get('advanced', []))
            total_goal = b_count + i_count + a_count
            subject_name = latest_syllabus.get('subject', 'General')
            
            # Auto-link this syllabus to the user for future speed
            mongo.db.users.update_one(
                {"username": username},
                {"$set": {
                    "active_course": {
                        "subject": subject_name,
                        "total_topics": total_goal,
                        "last_updated": datetime.utcnow()
                    }
                }}
            )

    return jsonify({
        "topics": topics, 
        "xp": user.get('xp', 0),
        "total_goal": total_goal,
        "subject": subject_name
    })

def get_total_xp(username):
    user = mongo.db.users.find_one({"username": username})
    return user.get('xp', 0) if user else 0

if __name__ == '__main__':
    app.run(debug=True, port=5000)
