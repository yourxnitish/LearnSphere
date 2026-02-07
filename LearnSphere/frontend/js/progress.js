/**
 * LearnSphere Progress Tracker
 * Syncs learning progress with Backend Database.
 */

const API_BASE = 'http://localhost:5000/api';
const CURRENT_USER = 'guest_user'; // Mock user for now

const ProgressTracker = {
    // Sync with Server
    markComplete: async (topicId) => {
        try {
            const response = await fetch(`${API_BASE}/sync-progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: CURRENT_USER,
                    topic_id: topicId,
                    xp: 100
                })
            });

            const data = await response.json();
            if (data.total_xp) {
                alert(`Topic '${topicId}' Saved! Total XP: ${data.total_xp}`);
                ProgressTracker.updateUI(data.total_xp);
            }
        } catch (error) {
            console.error('Sync failed:', error);
            // Fallback to local storage or alert user
            alert(`Network error. Progress saved locally (mock).`);
        }
    },

    // Fetch from Server
    loadProgress: async () => {
        try {
            const response = await fetch(`${API_BASE}/get-progress/${CURRENT_USER}`);
            const data = await response.json();
            ProgressTracker.updateUI(data.xp);
            console.log('Loaded progress:', data);
        } catch (error) {
            console.error('Load failed:', error);
        }
    },

    updateUI: (xp) => {
        const xpElement = document.getElementById('user-xp');
        if (xpElement) {
            xpElement.innerText = `${xp} XP`;
        }
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    ProgressTracker.loadProgress();
});
