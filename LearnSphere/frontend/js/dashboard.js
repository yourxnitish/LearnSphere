/**
 * Dashboard Logic
 * Handles Profile Stats, Charts, and 3D Model Rendering
 */

const API_BASE = 'http://localhost:5000/api';
// In a real app, this would come from auth session
const CURRENT_USER = 'guest';

document.addEventListener('DOMContentLoaded', () => {
    syncLocalProgress(); // Restore progress from LocalStorage if DB is empty
    setTimeout(fetchUserProgress, 500); // Fetch after short delay
    init3DAvatar();
});

async function syncLocalProgress() {
    // Check LocalStorage for completed topics and sync to Backend
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('completed_') && localStorage.getItem(key) === 'true') {
            const topic = key.replace('completed_', '');
            console.log("Restoring progress for:", topic);

            // Fire and forget sync
            fetch(`${API_BASE}/sync-progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: CURRENT_USER, topic_id: topic, xp: 100 })
            }).catch(e => console.error(e));
        }
    }
}

async function fetchUserProgress() {
    try {
        const response = await fetch(`${API_BASE}/get-progress/${CURRENT_USER}`);
        const data = await response.json();

        updateStats(data);
        // Render Chart with Completion Data & Dynamic Goal
        renderChart([], data.topics ? data.topics.length : 0, data.total_goal);
        renderRecentActivity(data.topics);
    } catch (error) {
        console.error("Error fetching progress:", error);
    }
}

function updateStats(data) {
    const xp = data.xp || 0;
    document.getElementById('stat-xp').innerText = xp;
    document.getElementById('stat-topics').innerText = data.topics ? data.topics.length : 0;

    updateBadges(xp);
}

function updateBadges(xp) {
    const badges = [
        { name: "Novice", threshold: 0, icon: "🌱" },
        { name: "Apprentice", threshold: 100, icon: "🚀" },
        { name: "Scholar", threshold: 500, icon: "📘" },
        { name: "Wizard", threshold: 1000, icon: "🔮" },
        { name: "Grandmaster", threshold: 2000, icon: "👑" }
    ];

    // Find current rank
    let currentRank = badges[0];
    for (let b of badges) {
        if (xp >= b.threshold) currentRank = b;
    }

    // Update UI
    const userLevelEl = document.querySelector('.user-level');
    if (userLevelEl) {
        userLevelEl.innerHTML = `${currentRank.icon} ${currentRank.name} <span style="font-size:0.8em; opacity:0.7">(${xp} XP)</span>`;
    }

    // Highlight Badges in Grid
    const badgeContainer = document.querySelector('.achievements-grid'); // We need to add this class in HTML
    if (badgeContainer) {
        badgeContainer.innerHTML = badges.map(b => `
            <div class="badge-item ${xp >= b.threshold ? 'unlocked' : 'locked'}" title="${b.name} (Requires ${b.threshold} XP)">
                <span style="font-size:1.5rem">${b.icon}</span>
            </div>
        `).join('');
    }
}

function renderRecentActivity(topics) {
    const list = document.getElementById('completed-topics-list');
    if (!topics || topics.length === 0) {
        list.innerHTML = '<p style="color:#666; font-style:italic;">No topics completed yet.</p>';
        return;
    }

    list.innerHTML = topics.map(topic => `
        <div class="activity-item">
            <div class="activity-icon">✅</div>
            <div class="activity-info">
                <h4>${topic}</h4>
                <p>Completed recently</p>
            </div>
        </div>
    `).join('');
}

// --- Chart.js Integration ---
let learningChart = null; // Global instance tracker

function renderChart(xpHistory, completedCount, totalGoal) {
    const ctx = document.getElementById('learning-chart').getContext('2d');

    // Destroy previous instance to avoid glitches
    if (learningChart) {
        learningChart.destroy();
    }

    // Use API goal (if valid) or fallback to calculated remaining (+ completed)
    const TOTAL_GOAL = totalGoal > 0 ? totalGoal : (completedCount + 10); // Default if 0
    const remaining = Math.max(0, TOTAL_GOAL - completedCount);

    // Update Header Text
    const headerGoal = document.getElementById('goal-text');
    if (headerGoal) headerGoal.innerText = `Goal: ${TOTAL_GOAL} Topics`;

    // Calculate Percentage (Handle /0)
    const percentage = TOTAL_GOAL > 0 ? Math.round((completedCount / TOTAL_GOAL) * 100) : 0;

    learningChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Completed Topics', 'Remaining to Master'],
            datasets: [{
                data: [completedCount, remaining],
                backgroundColor: [
                    '#6c5ce7',
                    'rgba(255, 255, 255, 0.1)'
                ],
                borderColor: '#000',
                borderWidth: 2,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#fff' }
                },
                title: {
                    display: true,
                    text: `Course Mastery: ${percentage}%`,
                    color: '#fff',
                    font: { size: 16 }
                }
            },
            cutout: '70%'
        }
    });
}

// --- Three.js Avatar (Simple Sphere/Cube for now) ---
function init3DAvatar() {
    const container = document.getElementById('avatar-container');
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Geometry - Floating Crystal (Icosahedron)
    const geometry = new THREE.IcosahedronGeometry(1, 0);
    const material = new THREE.MeshNormalMaterial({ wireframe: true });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    camera.position.z = 2.5;

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        renderer.render(scene, camera);
    }
    animate();
}

// Model Showcase (Placeholder for generic 3D model logic)
// You can expand this to load specific GLTF models if available
const modelContainer = document.getElementById('model-showcase');
if (modelContainer) {
    // Similar setup for the showcase area if needed
}
