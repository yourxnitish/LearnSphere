/**
 * Playground - Code Flow
 * Matrix-like falling code effect in background.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Create background container
    const container = document.createElement('div');
    container.id = 'bg-code-flow';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.zIndex = '-1';
    container.style.opacity = '0.05'; // Very subtle
    container.style.pointerEvents = 'none';
    document.body.appendChild(container);

    const canvas = document.createElement('canvas');
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const chars = '01ABCDEFGHIJKLMNOPQRSTUVWXYZ<>{}/;[]*';
    const drops = [];
    const fontSize = 14;
    const columns = width / fontSize;

    for (let i = 0; i < columns; i++) {
        drops[i] = 1;
    }

    function draw() {
        ctx.fillStyle = 'rgba(10, 10, 14, 0.05)'; // Fade effect
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#00ffcc'; // Text color
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
        requestAnimationFrame(draw);
    }

    draw();

    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });
});
