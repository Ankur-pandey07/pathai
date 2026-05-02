import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // --- CENTRAL GLOWING SPHERE ---
    const sphereGeo = new THREE.SphereGeometry(1.1, 64, 64);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x00f5a0,
      emissive: 0x003322,
      metalness: 0.7,
      roughness: 0.2,
      wireframe: false,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(sphere);

    // Wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00f5a0,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    });
    const wireSphere = new THREE.Mesh(new THREE.SphereGeometry(1.12, 32, 32), wireMat);
    scene.add(wireSphere);

    // --- ORBITING RINGS ---
    const ringGroup = new THREE.Group();
    const ringConfigs = [
      { rx: 0, ry: 1, rz: 0, color: 0x00f5a0, opacity: 0.25, size: 2.0, tube: 0.006 },
      { rx: Math.PI / 3, ry: 0.5, rz: 0, color: 0x00d9f5, opacity: 0.18, size: 2.4, tube: 0.005 },
      { rx: -Math.PI / 4, ry: 0, rz: Math.PI / 5, color: 0x00f5a0, opacity: 0.12, size: 2.8, tube: 0.004 },
    ];

    ringConfigs.forEach(({ rx, ry, rz, color, opacity, size, tube }) => {
      const geo = new THREE.TorusGeometry(size, tube, 16, 120);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.set(rx, ry, rz);
      ringGroup.add(ring);
    });
    scene.add(ringGroup);

    // --- FLOATING PARTICLES ---
    const particleCount = 600;
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.5 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = Math.random() * 2 + 0.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const particleMat = new THREE.PointsMaterial({
      color: 0x00f5a0,
      size: 0.04,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- INNER GLOW POINT LIGHTS ---
    const light1 = new THREE.PointLight(0x00f5a0, 3, 8);
    light1.position.set(2, 2, 2);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x00d9f5, 2, 8);
    light2.position.set(-2, -1, -2);
    scene.add(light2);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    // --- FLOATING NODE DOTS (career path nodes) ---
    const nodeGroup = new THREE.Group();
    const nodePositions = [
      [2.5, 1.2, 0.5],
      [-2.2, 0.8, -0.3],
      [1.8, -1.5, 0.8],
      [-1.5, -1.8, -0.6],
      [0.5, 2.4, -1.0],
      [-0.8, -2.2, 1.2],
      [3.0, -0.5, -1.0],
      [-3.0, 1.5, 0.0],
    ];

    nodePositions.forEach(([x, y, z]) => {
      const geo = new THREE.SphereGeometry(0.07, 16, 16);
      const mat = new THREE.MeshBasicMaterial({ color: 0x00d9f5, transparent: true, opacity: 0.8 });
      const node = new THREE.Mesh(geo, mat);
      node.position.set(x, y, z);
      nodeGroup.add(node);

      // Connection line to sphere center
      const points = [new THREE.Vector3(x, y, z), new THREE.Vector3(0, 0, 0)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x00f5a0, transparent: true, opacity: 0.06 });
      nodeGroup.add(new THREE.Line(lineGeo, lineMat));
    });
    scene.add(nodeGroup);

    // Mouse tracking
    let mouse = { x: 0, y: 0 };
    const handleMouse = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", handleMouse);

    // Resize handler
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    // Animation
    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Sphere breathe + rotate
      sphere.rotation.y = t * 0.15;
      sphere.rotation.x = Math.sin(t * 0.3) * 0.2;
      wireSphere.rotation.y = -t * 0.1;

      // Gentle camera lean toward mouse
      camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.04;
      camera.position.y += (mouse.y * 0.4 - camera.position.y) * 0.04;
      camera.lookAt(scene.position);

      // Rings slow orbit
      ringGroup.rotation.y = t * 0.12;
      ringGroup.rotation.x = Math.sin(t * 0.08) * 0.3;

      // Particles drift
      particles.rotation.y = t * 0.04;
      particles.rotation.x = t * 0.02;

      // Node pulse
      nodeGroup.rotation.y = t * 0.06;

      // Light orbit
      light1.position.x = Math.sin(t * 0.7) * 3;
      light1.position.z = Math.cos(t * 0.7) * 3;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}