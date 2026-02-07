# LearnSphere Backend

Flask-based backend for LearnSphere, handling AI requests via Google Gemini.

## Setup
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Set Environment Variable:
   ```bash
   export GEMINI_API_KEY="your_api_key_here"
   # Windows PowerShell
   $env:GEMINI_API_KEY="your_api_key_here"
   ```
3. Run the server:
   ```bash
   python app.py
   ```

### AI Configuration
- **Gemini**: Used for Syllabus Generation and Explanations.
  - Key: `GEMINI_API_KEY`
- **Groq**: Used for Detailed Content Generation.
  - Key: `GROQ_API_KEY`
  - **Important**: This project uses `llama-3.3-70b-versatile`. If you encounter "model decommissioned" errors, check `services/ai_engine.py` and update the model name based on Groq's latest documentation.

### API Endpoints
- `POST /api/explain`: Get concept explanation.
- `POST /api/generate-code`: Get ML code snippets.
