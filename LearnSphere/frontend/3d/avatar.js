/**
 * Dashboard - AI Avatar
 * A low-poly face that follows the mouse.
 */

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('avatar-container');
    if (!container) return;

    // Ensure container has size
    container.style.width = '120px';
    container.style.height = '120px';
    container.style.position = 'relative';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(120, 120);
    container.appendChild(renderer.domElement);

    // Face Group
    const faceGroup = new THREE.Group();
    scene.add(faceGroup);

    // Head (Sphere)
    const geometry = new THREE.IcosahedronGeometry(2, 1);
    const material = new THREE.MeshNormalMaterial({ wireframe: true });
    const head = new THREE.Mesh(geometry, material);
    faceGroup.add(head);

    // Eyes (Glowing)
    const eyeGeo = new THREE.SphereGeometry(0.3, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc });

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.8, 0.5, 1.6);
    faceGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.8, 0.5, 1.6);
    faceGroup.add(rightEye);

    camera.position.z = 6;

    // Mouse Tracking
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        // Normalize mouse pos relative to center
        mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);

        // Smooth look
        const targetX = mouseX * 0.5;
        const targetY = mouseY * 0.5;

        faceGroup.rotation.y += 0.1 * (targetX - faceGroup.rotation.y);
        faceGroup.rotation.x += 0.1 * (targetY - faceGroup.rotation.x);

        // Idle float
        faceGroup.position.y = Math.sin(Date.now() * 0.002) * 0.1;

        renderer.render(scene, camera);
    }

    animate();
});
