import google.generativeai as genai
import os
from groq import Groq
import json

from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini
GEMINI_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_KEY:
    genai.configure(api_key=GEMINI_KEY)
    gemini_model = genai.GenerativeModel('gemini-2.5-flash')
else:
    gemini_model = None

# Configure Groq
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if GROQ_API_KEY:
    groq_client = Groq(api_key=GROQ_API_KEY)
else:
    groq_client = None

def generate_explanation(concept, depth):
    if not gemini_model: return "[MOCK] Explanation..."
    prompt = f"Explain '{concept}' at {depth} level. Concise."
    try:
        return gemini_model.generate_content(prompt).text
    except: return "AI Error"

def generate_code(topic):
    if not gemini_model: return "# [MOCK] Code..."
    prompt = f"Python code for '{topic}'. Code only."
    try:
        return gemini_model.generate_content(prompt).text
    except: return "# AI Error"

# --- New Learn Space Functions ---

def generate_syllabus(subject, dept, level):
    """Uses Gemini to generate a topic list."""
    if not gemini_model:
        # Mock Response matching the expected structure
        return {
            "beginner": ["Intro to " + subject, "Basics of " + subject],
            "intermediate": ["Advanced " + subject, "Applied " + subject],
            "advanced": ["Mastering " + subject, "Future of " + subject]
        }
    
    prompt = f"""
    Generate a learning syllabus for {subject} (Department: {dept}, Level: {level}).
    Return a valid JSON object with detailed topics categorized by difficulty:
    {{
        "beginner": ["Topic 1", "Topic 2"],
        "intermediate": ["Topic 3", "Topic 4"],
        "advanced": ["Topic 5", "Topic 6"]
    }}
    Do not use Markdown. Return ONLY raw JSON.
    """
    try:
        response = gemini_model.generate_content(prompt).text
        # Clean potential markdown
        cleaned = response.replace('```json', '').replace('```', '')
        return json.loads(cleaned)
    except Exception as e:
        print(f"Syllabus Gen Error: {e}")
        # Fallback to Mock Response on Error (Rich, Detailed Structure)
        return {
            "beginner": [
                f"Introduction to {subject}: Core Concepts and Setup",
                f"Basic Syntax and Data Types in {subject}",
                f"Control Flow and Logic Building with {subject}",
                f"Functions, Modules, and Reusability in {subject}",
                f"Working with Basic Data Structures in {subject}",
                f"File Handling and Input/Output Operations in {subject}",
                f"Error Handling and Debugging Best Practices"
            ],
            "intermediate": [
                f"Object-Oriented Programming (OOP) Principles in {subject}",
                f"Advanced Data Manipulation and Libraries",
                f"API Integration and Web Requests with {subject}",
                f"Database Connectivity and SQL Integration in {subject}",
                f"Building Efficient Algorithms and Data Processing",
                f"Asynchronous Programming and Concurrency",
                f"Testing, Logging, and Performance Optimization"
            ],
            "advanced": [
                f"Mastering Design Patterns and Architecture in {subject}",
                f"Scalable System Design and Microservices with {subject}",
                f"Advanced Security Practices and Authentication",
                f"Cloud Deployment and CI/CD Pipelines for {subject}",
                f"Machine Learning Integration with {subject}",
                f"Real-time Data Processing and Streaming",
                f"Future Trends and Ecosystem of {subject}"
            ]
        }

def generate_topic_content(topic, subject):
    """Uses Groq to generate detailed 3-module content with code."""
    if not groq_client:
        return {"error": "Groq Key missing"}
    
    prompt = f"""
    Create a detailed learning guide for the topic: '{topic}' in the context of {subject}.
    Divide it into exactly 3 sub-modules. Use Python for code examples.
    
    Return STRICT JSON format with this structure:
    {{
        "key_insights": "A short, 2-sentence summary of the most important takeaways.",
        "modules": [
            {{
                "title": "Module Title",
                "read_time": "e.g. 5 min",
                "content": "Detailed theory explanation (can use HTML tags for formatting)...",
                "code": "Python code snippet...",
                "code_desc": "Explanation of the code"
            }},
            ... (2 more modules)
        ],
        "quiz": [
            {{
                "question": "Question text?",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct": 0,
                "explanation": "Why this is correct..."
            }},
            ... (generate exactly 10 questions)
        ]
    }}
    """
    
    try:
        completion = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
            temperature=0.5,
            response_format={"type": "json_object"}
        )
        return json.loads(completion.choices[0].message.content)
    except Exception as e:
        print(f"Content Gen Error: {e}")
        return {"error": str(e)}

def optimize_code(code, language):
    """Uses Groq to optimize code."""
    if not groq_client:
        return "Optimization Unavailable (API Key Missing)"
    
    prompt = f"""
    Optimize the following {language} code for performance, readability, and best practices.
    Explain the changes briefly at the end.
    
    Code:
    {code}
    """
    
    try:
        completion = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
            temperature=0.3
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"Optimization Error: {str(e)}"
