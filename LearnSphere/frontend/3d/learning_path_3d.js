/**
 * Learn Setup - Floating Knowledge Nodes
 * Background visual of geometric shapes connecting.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Create background container
    const container = document.createElement('div');
    container.id = 'bg-3d-nodes';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.zIndex = '-1';
    container.style.opacity = '0.4';
    document.body.appendChild(container);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Objects
    const geometries = [
        new THREE.IcosahedronGeometry(1, 0),
        new THREE.OctahedronGeometry(1, 0),
        new THREE.TetrahedronGeometry(1, 0)
    ];

    const material = new THREE.MeshBasicMaterial({
        color: 0x6c5ce7,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });

    const shapes = [];
    for (let i = 0; i < 15; i++) {
        const geo = geometries[Math.floor(Math.random() * geometries.length)];
        const mesh = new THREE.Mesh(geo, material);

        mesh.position.x = (Math.random() - 0.5) * 50;
        mesh.position.y = (Math.random() - 0.5) * 50;
        mesh.position.z = (Math.random() - 0.5) * 20;

        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;

        scene.add(mesh);
        shapes.push({
            mesh: mesh,
            rotSpeed: (Math.random() - 0.5) * 0.02,
            floatSpeed: (Math.random() * 0.05) + 0.01,
            yBase: mesh.position.y
        });
    }

    camera.position.z = 30;

    let time = 0;

    function animate() {
        requestAnimationFrame(animate);
        time += 0.01;

        shapes.forEach(shape => {
            shape.mesh.rotation.x += shape.rotSpeed;
            shape.mesh.rotation.y += shape.rotSpeed;
            shape.mesh.position.y = shape.yBase + Math.sin(time + shape.mesh.position.x) * 2;
        });

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
});
