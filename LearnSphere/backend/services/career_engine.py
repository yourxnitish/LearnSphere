def get_career_recommendations(user_profile):
    """
    Mock logic for career recommendations.
    In real implementation, this would analyze user progress and query Gemini.
    """
    return [
        {"role": "AI Engineer", "match": 95},
        {"role": "Data Scientist", "match": 88}
    ]
