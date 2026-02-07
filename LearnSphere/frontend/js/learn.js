/**
 * Learn Space Logic
 * Handles Syllabus Generation (Gemini) and Content Generation (Groq).
 */

const API_BASE = 'http://localhost:5000/api';
let generatedSyllabus = {};
let selectedTopic = "";

// --- Step 1: Generate Syllabus ---
async function generateSyllabus() {
    const education = document.getElementById('education').value;
    const department = document.getElementById('department').value;
    const subject = document.getElementById('subject').value;

    if (!department || !subject) {
        alert("Please fill in all fields.");
        return;
    }

    setLoading(true, "step-input", "Generating Syllabus...");

    try {
        const response = await fetch(`${API_BASE}/generate-syllabus`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ level: education, dept: department, subject: subject })
        });

        generatedSyllabus = await response.json();
        renderSyllabus(generatedSyllabus);
        switchStep('step-selection');
    } catch (error) {
        alert("Failed to generate syllabus. Ensure Backend is running.");
        console.error(error);
    } finally {
        setLoading(false, "step-input", "Generate Syllabus");
    }
}

function renderSyllabus(data) {
    const container = document.getElementById('syllabus-container');
    container.innerHTML = '';

    // Check if we got valid data
    if (!data.beginner && !data.intermediate) {
        container.innerHTML = '<p class="error">AI returned invalid format. Try again.</p>';
        return;
    }

    const levels = ['beginner', 'intermediate', 'advanced'];

    levels.forEach(level => {
        if (data[level] && data[level].length > 0) {
            const section = document.createElement('div');
            section.innerHTML = `<h3 style="text-transform:capitalize; margin-top:15px; color:#6c5ce7">${level}</h3>`;
            const grid = document.createElement('div');
            grid.className = 'topics-grid';

            data[level].forEach(topic => {
                grid.innerHTML += `
                    <label class="topic-checkbox">
                        <input type="checkbox" name="known-topic" value="${topic}">
                        ${topic}
                    </label>
                `;
            });
            section.appendChild(grid);
            container.appendChild(section);
        }
    });
}

function selectAllNew() {
    // Determine user is "New", so uncheck all "Known" (default state)
    // Actually the logic is: Check = "I know this". Uncheck = "Teach me".
    // So "New to subject" means UNCHECK EVERYTHING (which is default).
    const checkboxes = document.querySelectorAll('input[name="known-topic"]');
    checkboxes.forEach(cb => cb.checked = false);
    alert("All topics marked as 'To Learn'. Click 'Start Learning' to proceed.");
}

// --- Step 2: Start Learning ---
// --- Step 2: Generate Learning Path ---
async function generateLearningPath() {
    // Find all UNCHECKED topics (topics to learn)
    const checkboxes = document.querySelectorAll('input[name="known-topic"]');
    const topicsToLearn = [];

    checkboxes.forEach(cb => {
        if (!cb.checked) {
            topicsToLearn.push(cb.value);
        }
    });

    if (topicsToLearn.length === 0) {
        alert("You've marked all topics as known! Good job!");
        return;
    }

    // Save Course Meta to Backend
    try {
        const subject = document.getElementById('subject').value;
        await fetch(`${API_BASE}/update-course-meta`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'guest', // Using guest default
                subject: subject,
                total_topics: topicsToLearn.length
            })
        });
    } catch (e) {
        console.error("Failed to save course meta", e);
    }

    renderPathGrid(topicsToLearn);
    switchStep('step-path');
}

function renderPathGrid(topics) {
    const container = document.getElementById('path-container');
    container.innerHTML = '';

    topics.forEach((topic, index) => {
        // Check if completed (local mock, later sync with DB)
        const isCompleted = localStorage.getItem(`completed_${topic}`) === 'true';

        container.innerHTML += `
            <div class="topic-checkbox" style="display:block; text-align:center; padding:20px; border:1px solid ${isCompleted ? '#2ecc71' : 'rgba(255,255,255,0.1)'}; background: ${isCompleted ? 'rgba(46, 204, 113, 0.1)' : 'rgba(255,255,255,0.05)'}; opacity:${isCompleted ? 0.8 : 1}">
                <h4 style="margin:0 0 15px 0; color:${isCompleted ? '#2ecc71' : '#fff'}; font-size:1.1rem;">${topic}</h4>
                ${isCompleted
                ? '<div style="margin-top:10px; color:#2ecc71; font-weight:bold; font-size:0.9rem; padding:8px; border:1px solid #2ecc71; border-radius:4px; display:inline-block;">✅ COMPLETED</div>'
                : `<button class="cta-btn small primary" onclick="startTopic('${topic}')" style="width:100%">Start Learning</button>`
            }
            </div>
        `;
    });
}

// --- Step 3: Start Specific Topic ---
async function startTopic(topic) {
    selectedTopic = topic;
    switchStep('step-learning');
    document.getElementById('current-topic-title').innerText = `Learning: ${selectedTopic}`;
    await fetchContent(selectedTopic);
}

// --- Step 3: Fetch Content ---
async function fetchContent(topic) {
    const container = document.getElementById('content-area');
    container.innerHTML = '<div class="loading-spinner">Generating 3 Modules with Groq AI...</div>';

    const subject = document.getElementById('subject').value;

    try {
        const response = await fetch(`${API_BASE}/generate-topic-content`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: topic, subject: subject })
        });

        const data = await response.json();
        renderContent(data);
    } catch (error) {
        container.innerHTML = `<p class="error">Error loading content: ${error.message}</p>`;
    }
}

// --- Global State ---
let currentQuiz = [];
let userAnswers = {};
let currentModules = [];
let currentModuleIndex = 0;

function renderContent(data) {
    const container = document.getElementById('content-area');
    container.innerHTML = ''; // Clear loading

    // Safety check
    if (!data.modules || data.modules.length === 0) {
        container.innerHTML = '<p class="error">No content generated.</p>';
        return;
    }

    currentModules = data.modules;
    currentQuiz = data.quiz || [];
    currentModuleIndex = 0; // Reset start

    // --- Layout Structure ---
    const layout = document.createElement('div');
    layout.className = 'learn-container';

    // Left Panel (Theory)
    const leftPanel = document.createElement('div');
    leftPanel.className = 'left-panel';
    leftPanel.id = 'left-panel-content';

    // Right Panel (Code)
    const rightPanel = document.createElement('div');
    rightPanel.className = 'right-panel';
    rightPanel.id = 'right-panel-content';

    // Assemble Layout
    layout.appendChild(leftPanel);
    layout.appendChild(rightPanel);
    container.appendChild(layout);

    // Initial Render
    renderModule(0, data.key_insights);
}

function renderModule(index, keyInsights = null) {
    const leftPanel = document.getElementById('left-panel-content');
    const rightPanel = document.getElementById('right-panel-content');

    if (!leftPanel || !rightPanel) return;

    // Clear previous content
    leftPanel.innerHTML = '';
    rightPanel.innerHTML = '';

    // 1. Progress Bar
    const totalSteps = currentModules.length + (currentQuiz.length > 0 ? 1 : 0); // Modules + Quiz
    const progressPercent = ((index + 1) / totalSteps) * 100;

    leftPanel.innerHTML += `
        <div class="progress-container">
            <div class="progress-text">
                <span>Step ${index + 1} of ${totalSteps}</span>
                <span>${Math.round(progressPercent)}%</span>
            </div>
            <div class="progress-bar-bg">
                <div class="progress-fill" style="width: ${progressPercent}%"></div>
            </div>
        </div>
    `;

    // 2. Key Insights (Only on first module)
    if (index === 0 && keyInsights) {
        leftPanel.innerHTML += `
            <div class="key-insights">
                <h4>💡 Key Insights</h4>
                <p>${keyInsights}</p>
            </div>
        `;
    }

    // 3. Current Module Content
    if (index < currentModules.length) {
        const mod = currentModules[index];
        leftPanel.innerHTML += `
            <div class="module-section active-module">
                <div class="module-header">
                    <span class="module-badge">Module ${index + 1}</span>
                    <h2>${mod.title}</h2>
                    <span style="color:#aaa; font-size:0.9rem">⏱ ${mod.read_time || '5 min'} read</span>
                </div>
                <div class="module-content">
                    ${mod.content}
                </div>
            </div>
        `;

        // Render Code (Right Panel)
        if (mod.code) {
            rightPanel.innerHTML = `
                <div class="code-block-wrapper">
                    <h4>&lt;/&gt; Code: ${mod.title}</h4>
                    <div class="code-block" style="height: calc(100% - 60px);">
                        <button class="copy-btn" onclick="copyCode(this)">Copy</button>
                        <pre><code>${escapeHtml(mod.code)}</code></pre>
                    </div>
                    <p style="font-size:0.85rem; color:#aaa; margin-top:10px;"><em>${mod.code_desc}</em></p>
                </div>
             `;
        } else {
            rightPanel.innerHTML = `<div class="empty-state">No code for this module. Focus on the theory! 📖</div>`;
        }

        // Navigation Buttons
        leftPanel.innerHTML += `
            <div class="nav-buttons">
                <button class="cta-btn outline small" onclick="prevModule()" ${index === 0 ? 'disabled' : ''}>Previous</button>
                <button class="cta-btn primary" onclick="nextModule()">Next</button>
            </div>
        `;

    } else if (index === currentModules.length && currentQuiz.length > 0) {
        // 4. Quiz View (Last Step)
        renderQuizView(leftPanel, rightPanel);
    }
}

function nextModule() {
    if (currentModuleIndex < currentModules.length + (currentQuiz.length > 0 ? 0 : -1)) {
        currentModuleIndex++;
        renderModule(currentModuleIndex);
    }
}

function prevModule() {
    if (currentModuleIndex > 0) {
        currentModuleIndex--;
        renderModule(currentModuleIndex);
    }
}

function renderQuizView(leftPanel, rightPanel) {
    // Clear Code panel logic
    rightPanel.innerHTML = `<div class="empty-state">🧠 Quiz Time! Use the left panel to answer. Good luck!</div>`;

    leftPanel.innerHTML += `
        <div class="quiz-section">
            <h2>🧠 Knowledge Check</h2>
            <p>Test your understanding with these questions.</p>
            <div id="quiz-container"></div>
             <div class="nav-buttons">
                <button class="cta-btn outline small" onclick="prevModule()">Previous</button>
                <div style="flex-grow:1"></div>
            </div>
        </div>
    `;

    startQuiz(); // Renders questions into quiz-container
}

function startQuiz() {
    const container = document.getElementById('quiz-container');
    container.innerHTML = '';

    currentQuiz.forEach((q, index) => {
        const qCard = document.createElement('div');
        qCard.className = 'quiz-card';
        qCard.innerHTML = `
            <div class="quiz-question">${index + 1}. ${q.question}</div>
            <div class="quiz-options">
                ${q.options.map((opt, i) => `
                    <div class="quiz-option" onclick="selectAnswer(${index}, ${i}, this)">
                        ${opt}
                    </div>
                `).join('')}
            </div>
            <div class="feedback" id="feedback-${index}" style="display:none; margin-top:10px; font-size:0.9rem;"></div>
        `;
        container.appendChild(qCard);
    });

    container.innerHTML += `
        <div style="display:flex; gap:10px; margin-top:20px;">
            <button class="cta-btn primary" style="flex:1" onclick="submitQuiz()">Submit Answers</button>
            <button class="cta-btn secondary" id="btn-complete-topic" style="display:none; flex:1" onclick="completeTopic()">Complete Topic ✅</button>
        </div>
    `;
}

function selectAnswer(qIndex, optIndex, element) {
    const parent = element.parentElement;
    Array.from(parent.children).forEach(child => child.classList.remove('selected'));
    element.classList.add('selected');
    userAnswers[qIndex] = optIndex;
}

function submitQuiz() {
    let score = 0;
    currentQuiz.forEach((q, index) => {
        const feedbackEl = document.getElementById(`feedback-${index}`);
        const selectedOptIndex = userAnswers[index];
        const optionsEl = feedbackEl.parentElement.querySelectorAll('.quiz-option');

        feedbackEl.style.display = 'block';

        if (selectedOptIndex === undefined) {
            feedbackEl.innerHTML = `<span style="color:#e74c3c">Not answered</span>`;
        } else if (selectedOptIndex === q.correct) {
            score++;
            optionsEl[selectedOptIndex].classList.add('correct');
            feedbackEl.innerHTML = `<span style="color:#2ecc71">✅ Correct! ${q.explanation || ''}</span>`;
        } else {
            optionsEl[selectedOptIndex].classList.add('wrong');
            optionsEl[q.correct].classList.add('correct');
            feedbackEl.innerHTML = `<span style="color:#e74c3c">❌ Incorrect. The correct answer is option ${q.correct + 1}.</span>`;
        }
    });

    alert(`Quiz Completed! You scored ${score} / ${currentQuiz.length}`);

    // Show Complete Topic Button
    const completeBtn = document.getElementById('btn-complete-topic');
    if (completeBtn) completeBtn.style.display = 'block';
}

async function completeTopic() {
    if (confirm("Mark this topic as completed and return to path?")) {
        // 1. Mark in LocalStorage (for immediate UI update)
        localStorage.setItem(`completed_${selectedTopic}`, 'true');

        // 2. Sync with Backend (MongoDB)
        try {
            const user = 'guest'; // specific user
            await fetch(`${API_BASE}/sync-progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: user,
                    topic_id: selectedTopic,
                    xp: 100 // Award XP
                })
            });
        } catch (e) {
            console.error("Sync failed", e);
        }

        // 3. Return to Path
        generateLearningPath(); // Re-render grid
    }
}

// --- Utilities ---
function switchStep(stepId) {
    document.querySelectorAll('.step-card').forEach(card => card.classList.remove('active'));
    document.getElementById(stepId).classList.add('active');
}

function setLoading(isLoading, containerId, originalText) {
    const btn = document.querySelector(`#${containerId} button.primary`);
    if (btn) {
        btn.disabled = isLoading;
        btn.innerText = isLoading ? "Processing..." : originalText;
    }
}

function backToSyllabus() {
    switchStep('step-path');
}

function copyCode(btn) {
    const code = btn.nextElementSibling.innerText;
    navigator.clipboard.writeText(code);
    const original = btn.innerText;
    btn.innerText = "Copied!";
    setTimeout(() => btn.innerText = original, 2000);
}

function escapeHtml(text) {
    if (!text) return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
