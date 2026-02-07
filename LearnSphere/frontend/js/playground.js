const API_BASE = 'http://localhost:5000/api';

const defaultCode = {
    python: 'print("Hello, LearnSphere!")\n\n# Calculate factorial\ndef factorial(n):\n    return 1 if n == 0 else n * factorial(n-1)\n\nprint(f"Factorial of 5 is: {factorial(5)}")',
    javascript: 'console.log("Hello, LearnSphere!");\n\n// Calculate factorial\nfunction factorial(n) {\n    return n === 0 ? 1 : n * factorial(n - 1);\n}\n\nconsole.log(`Factorial of 5 is: ${factorial(5)}`);',
    c: '#include <stdio.h>\n\nint factorial(int n) {\n    if (n == 0) return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    printf("Hello, LearnSphere!\\n");\n    printf("Factorial of 5 is: %d\\n", factorial(5));\n    return 0;\n}',
    cpp: '#include <iostream>\n\nint factorial(int n) {\n    if (n == 0) return 1;\n    return n * factorial(n - 1);\n}\n\nint main() {\n    std::cout << "Hello, LearnSphere!" << std::endl;\n    std::cout << "Factorial of 5 is: " << factorial(5) << std::endl;\n    return 0;\n}',
    java: 'public class Main {\n    public static int factorial(int n) {\n        if (n == 0) return 1;\n        return n * factorial(n - 1);\n    }\n\n    public static void main(String[] args) {\n        System.out.println("Hello, LearnSphere!");\n        System.out.println("Factorial of 5 is: " + factorial(5));\n    }\n}'
};

document.addEventListener('DOMContentLoaded', () => {
    // alert("Playground JS Loaded!"); // Enable if needed, but console logs are cleaner
    console.log("Playground Script Loaded");

    const langSelect = document.getElementById('language-select');
    const editor = document.getElementById('code-editor');
    const btnRun = document.getElementById('btn-run');
    const btnOptimize = document.getElementById('btn-optimize');

    if (!btnRun) console.error("FATAL: Run button not found");
    if (!btnOptimize) console.error("FATAL: Optimize button not found");

    // Load default code on change
    langSelect.addEventListener('change', () => {
        const lang = langSelect.value;
        editor.value = defaultCode[lang] || '';
    });

    // Set initial code based on current selection (browser might cache selection)
    const currentLang = langSelect.value;
    editor.value = defaultCode[currentLang] || defaultCode['python'];

    // Event Listeners with Prevention
    if (btnRun) {
        btnRun.addEventListener('click', (e) => {
            e.preventDefault();
            console.log("Run Button Clicked (EventListener)");
            runCode();
        });
    }

    if (btnOptimize) {
        btnOptimize.addEventListener('click', (e) => {
            e.preventDefault();
            optimizeCode();
        });
    }
});

async function runCode() {
    const code = document.getElementById('code-editor').value;
    const language = document.getElementById('language-select').value;
    const outputDiv = document.getElementById('output-console');

    console.log("Run Code Clicked!");
    console.log("Language:", language);

    outputDiv.innerHTML = '<span style="color: #f1c40f;">⏳ Executing code... please wait...</span>';
    outputDiv.classList.remove('error');

    try {
        console.log("Sending request to:", `${API_BASE}/execute-code`);

        const response = await fetch(`${API_BASE}/execute-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language })
        });

        const data = await response.json();
        console.log("Response received:", data);

        if (data.error) {
            outputDiv.innerText = `Error:\n${data.error}`;
            outputDiv.classList.add('error');
        } else {
            outputDiv.innerText = data.output || "Program finished with no output.";
        }
    } catch (e) {
        console.error("Execution Error:", e);
        outputDiv.innerHTML = `<span style="color: #e74c3c;">Network Error: ${e.message}<br>Check if backend is running on port 5000.</span>`;
        outputDiv.classList.add('error');
    }
}

async function optimizeCode() {
    const code = document.getElementById('code-editor').value;
    const language = document.getElementById('language-select').value;
    const outputDiv = document.getElementById('ai-output'); // Right side or bottom

    document.getElementById('loading').style.display = 'flex';

    try {
        const response = await fetch(`${API_BASE}/optimize-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language })
        });

        const data = await response.json();
        const optimized = data.optimized_code;

        // Show in a modal or replace output? Let's show in output for now or alerts
        // Ideally we put it in the output pane or a specific AI tab.
        // For this UI, let's put it in the output visualization.

        outputDiv.innerText = `--- AI Optimization Suggestion ---\n\n${optimized}`;

    } catch (e) {
        alert("Optimization Failed: " + e.message);
    } finally {
        document.getElementById('loading').style.display = 'none';
    }
}
