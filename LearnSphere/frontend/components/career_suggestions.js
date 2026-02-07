/**
 * Career Suggestions Logic
 * Injects the career component into a target container.
 */

class CareerSuggestions {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    async load() {
        if (!this.container) return;

        // In a real app, we would fetch data from backend based on user progress
        // const progress = await fetch('/api/user/progress');
        // const careers = await fetch('/api/career/recommend', { method: 'POST', body: ... });

        // For now, load the static HTML template
        try {
            const response = await fetch('../components/career_suggestions.html');
            const html = await response.text();
            this.container.innerHTML = html;
            this.attachEvents();
        } catch (error) {
            console.error('Failed to load career component', error);
            this.container.innerHTML = '<p>Error loading career suggestions.</p>';
        }
    }

    attachEvents() {
        // Add click handlers for "View Roadmap" buttons
        const buttons = this.container.querySelectorAll('.action-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const role = e.target.closest('.career-card').dataset.role;
                alert(`Redirecting to ${role} roadmap... (Feature coming soon)`);
            });
        });
    }
}

// Auto-init if container exists
document.addEventListener('DOMContentLoaded', () => {
    const careerContainer = document.getElementById('career-teaser');
    if (careerContainer) {
        const careerApp = new CareerSuggestions('career-teaser');
        careerApp.load();
    }
});
