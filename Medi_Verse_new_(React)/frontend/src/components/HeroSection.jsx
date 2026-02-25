import React, { useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Float, Sphere, Torus, MeshDistortMaterial, Stars } from '@react-three/drei';
import * as THREE from 'three';

/* ─── HEART ─── */
function Heart({ mouse }) {
    const ref = useRef();
    const glowRef = useRef();

    // Custom heart shape using SphereGeometry approximation + distortion
    useFrame(({ clock }) => {
        const t = clock.getElapsedTime();
        if (ref.current) {
            ref.current.rotation.y = t * 0.3 + mouse.current.x * 0.5;
            ref.current.rotation.x = Math.sin(t * 0.5) * 0.1 + mouse.current.y * 0.3;
            // Heartbeat pulsing
            const beat = 1 + Math.abs(Math.sin(t * 1.2)) * 0.08;
            ref.current.scale.setScalar(beat);
        }
        if (glowRef.current) {
            glowRef.current.material.opacity = 0.12 + Math.abs(Math.sin(t * 1.2)) * 0.08;
            glowRef.current.scale.setScalar(1.4 + Math.abs(Math.sin(t * 1.2)) * 0.1);
        }
    });

    return (
        <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.5}>
            <group position={[0, 0, 0]}>
                {/* Glow sphere behind */}
                <Sphere ref={glowRef} args={[1, 32, 32]}>
                    <meshBasicMaterial color="#FF4D6D" transparent opacity={0.12} />
                </Sphere>
                {/* Heart body */}
                <Sphere ref={ref} args={[0.9, 48, 48]}>
                    <MeshDistortMaterial
                        color="#FF4D6D"
                        emissive="#CC0033"
                        emissiveIntensity={0.3}
                        roughness={0}
                        metalness={0.1}
                        transparent
                        opacity={0.82}
                        distort={0.3}
                        speed={2}
                    />
                </Sphere>
            </group>
        </Float>
    );
}

/* ─── DNA HELIX ─── */
function DNAHelix({ mouse }) {
    const ref = useRef();
    const points = useMemo(() => {
        const pts = [];
        for (let i = 0; i < 60; i++) {
            const t = (i / 60) * Math.PI * 4;
            pts.push(new THREE.Vector3(Math.cos(t) * 0.5, (i / 60) * 3 - 1.5, Math.sin(t) * 0.5));
        }
        return pts;
    }, []);
    const points2 = useMemo(() => {
        const pts = [];
        for (let i = 0; i < 60; i++) {
            const t = (i / 60) * Math.PI * 4 + Math.PI;
            pts.push(new THREE.Vector3(Math.cos(t) * 0.5, (i / 60) * 3 - 1.5, Math.sin(t) * 0.5));
        }
        return pts;
    }, []);

    const curve1 = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);
    const curve2 = useMemo(() => new THREE.CatmullRomCurve3(points2), [points2]);
    const geo1 = useMemo(() => new THREE.TubeGeometry(curve1, 100, 0.025, 8, false), [curve1]);
    const geo2 = useMemo(() => new THREE.TubeGeometry(curve2, 100, 0.025, 8, false), [curve2]);

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime();
        if (ref.current) {
            ref.current.rotation.y = t * 0.4 + mouse.current.x * 0.5;
        }
    });

    return (
        <group ref={ref} position={[-2.2, 0, 0]} scale={0.9}>
            <mesh geometry={geo1}>
                <meshStandardMaterial color="#0077FF" emissive="#0055CC" emissiveIntensity={0.4} metalness={0.3} roughness={0.1} />
            </mesh>
            <mesh geometry={geo2}>
                <meshStandardMaterial color="#00C2B8" emissive="#009990" emissiveIntensity={0.4} metalness={0.3} roughness={0.1} />
            </mesh>
            {/* Cross-links */}
            {Array.from({ length: 8 }, (_, i) => {
                const t = (i / 8) * Math.PI * 4;
                const y = (i / 8) * 3 - 1.5;
                return (
                    <mesh key={i} position={[0, y, 0]} rotation={[0, t, 0]}>
                        <cylinderGeometry args={[0.018, 0.018, 1, 6]} />
                        <meshStandardMaterial color={i % 2 === 0 ? "#0077FF" : "#00C2B8"} emissiveIntensity={0.3} metalness={0.8} roughness={0.1} />
                    </mesh>
                );
            })}
        </group>
    );
}

/* ─── ORBITING DASHBOARD ─── */
function OrbitRing({ mouse }) {
    const ref = useRef();
    const dashRef = useRef();

    useFrame(({ clock }) => {
        const t = clock.getElapsedTime();
        if (ref.current) ref.current.rotation.y = t * 0.25;
        if (dashRef.current) dashRef.current.rotation.z = t * 0.25;
    });

    return (
        <group>
            {/* Torus orbit path */}
            <Torus ref={ref} args={[2.4, 0.012, 8, 100]} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial color="#0077FF" emissive="#0033AA" emissiveIntensity={0.6} transparent opacity={0.4} />
            </Torus>
            {/* Dashboard panel orbiting */}
            <group ref={dashRef}>
                {[0, 1, 2, 3].map(i => {
                    const angle = (i / 4) * Math.PI * 2;
                    const x = Math.cos(angle) * 2.4;
                    const z = Math.sin(angle) * 2.4;
                    const icons = ['💓', '🧬', '💊', '📋'];
                    return (
                        <group key={i} position={[x, 0, z]}>
                            <mesh>
                                <boxGeometry args={[0.45, 0.3, 0.04]} />
                                <meshStandardMaterial color="#FFFFFF" transparent opacity={0.85} roughness={0.1} metalness={0.05} />
                            </mesh>
                            <mesh position={[0, 0, 0.03]}>
                                <planeGeometry args={[0.42, 0.27]} />
                                <meshBasicMaterial color="#E6F4FF" transparent opacity={0.9} />
                            </mesh>
                        </group>
                    );
                })}
            </group>
        </group>
    );
}

/* ─── PARTICLES ─── */
function Particles() {
    const count = 120;
    const ref = useRef();
    const positions = useMemo(() => {
        const arr = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            arr[i * 3] = (Math.random() - 0.5) * 10;
            arr[i * 3 + 1] = (Math.random() - 0.5) * 8;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
        }
        return arr;
    }, []);

    useFrame(({ clock }) => {
        if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.04;
    });

    return (
        <points ref={ref}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            </bufferGeometry>
            <pointsMaterial color="#0077FF" size={0.06} transparent opacity={0.35} sizeAttenuation />
        </points>
    );
}

/* ─── ECG LINE (3D) ─── */
function ECGLine3D() {
    const ref = useRef();
    const points = useMemo(() => {
        const arr = [];
        const ecg = [0, 0, 0, 0.8, -1.2, 2.4, 0, -0.6, 0, 0, 0, 0.6, -0.9, 1.8, 0, -0.4, 0, 0, 0];
        const repeat = 3;
        for (let r = 0; r < repeat; r++) {
            for (let i = 0; i < ecg.length; i++) {
                arr.push(new THREE.Vector3(-4 + (r * ecg.length + i) * 0.22, ecg[i] * 0.18, 0));
            }
        }
        return arr;
    }, []);

    const geo = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3(points);
        return new THREE.TubeGeometry(curve, 200, 0.02, 6, false);
    }, [points]);

    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.material.dashOffset = -clock.getElapsedTime() * 0.5;
        }
    });

    return (
        <mesh ref={ref} geometry={geo} position={[0, -1.8, 0]}>
            <meshStandardMaterial color="#00C2B8" emissive="#00C2B8" emissiveIntensity={0.8} metalness={0.2} roughness={0} />
        </mesh>
    );
}

/* ─── CAMERA RIG (Mouse Parallax) ─── */
function CameraRig({ mouse }) {
    useFrame(() => {
        const cam = useThree.getState?.()?.camera;
    });

    useFrame(state => {
        state.camera.position.x += (mouse.current.x * 1.2 - state.camera.position.x) * 0.04;
        state.camera.position.y += (-mouse.current.y * 0.8 - state.camera.position.y) * 0.04;
        state.camera.lookAt(0, 0, 0);
    });
    return null;
}

/* ─── FULL 3D SCENE ─── */
function Scene3D({ mouse }) {
    return (
        <>
            <color attach="background" args={['#F4F9FF']} />
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 8, 5]} intensity={1.4} color="#FFFFFF" castShadow />
            <pointLight position={[-3, 3, 3]} intensity={1.2} color="#0077FF" />
            <pointLight position={[3, -2, 2]} intensity={0.8} color="#00C2B8" />
            <pointLight position={[0, 0, 4]} intensity={0.6} color="#FF4D6D" />

            <CameraRig mouse={mouse} />
            <Particles />
            <Heart mouse={mouse} />
            <DNAHelix mouse={mouse} />
            <OrbitRing mouse={mouse} />
            <ECGLine3D />

            <OrbitControls
                enableZoom={false}
                enablePan={false}
                enableRotate={false}
                autoRotate={false}
            />
        </>
    );
}

/* ─── HERO SECTION ─── */
export default function HeroSection() {
    const mouse = useRef({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        mouse.current = {
            x: (e.clientX / window.innerWidth - 0.5) * 2,
            y: (e.clientY / window.innerHeight - 0.5) * 2,
        };
    };

    const scrollTo = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <section
            className="hero-section"
            id="hero"
            onMouseMove={handleMouseMove}
            aria-label="Hero Section"
        >
            {/* Background orbs */}
            <div className="hero-bg-orb hero-bg-orb-1" aria-hidden="true" />
            <div className="hero-bg-orb hero-bg-orb-2" aria-hidden="true" />

            <div className="hero-content">
                {/* Left: Text */}
                <div className="hero-left">
                    <div className="hero-badge">
                        <span className="hero-badge-dot" aria-hidden="true" />
                        AI-Powered Healthcare Platform
                    </div>

                    <h1 className="hero-h1">
                        Reimagining Healthcare with{' '}
                        <span className="gradient-text">Intelligent AI</span>
                    </h1>

                    <p className="hero-sub">
                        Smart Appointments. AI Medical Assistant. Organ Matching.
                        Personalized Health. All in One Secure Platform.
                    </p>

                    <div className="hero-ctas">
                        <button
                            id="hero-explore-btn"
                            className="btn-primary"
                            onClick={() => scrollTo('features')}
                            aria-label="Explore MediVerse features"
                        >
                            <span>⚕️</span> Explore MediVerse
                        </button>
                        <button
                            id="hero-features-btn"
                            className="btn-secondary"
                            onClick={() => scrollTo('features')}
                            aria-label="View all features"
                        >
                            View Features →
                        </button>
                    </div>
                </div>

                {/* Right: 3D Canvas */}
                <div className="hero-3d">
                    <div className="hero-canvas-wrap">
                        <Canvas
                            camera={{ position: [0, 0, 6], fov: 55 }}
                            gl={{ antialias: true, alpha: false }}
                            dpr={Math.min(window.devicePixelRatio, 2)}
                            shadows
                            aria-label="3D Medical Ecosystem"
                        >
                            <Scene3D mouse={mouse} />
                        </Canvas>
                    </div>

                    {/* ECG overlay bar */}
                    <div className="ecg-bar" aria-hidden="true">
                        <span className="ecg-label">♥ LIVE ECG</span>
                        <svg width="100%" height="36" viewBox="0 0 400 36" preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="ecgBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#0077FF" />
                                    <stop offset="100%" stopColor="#00C2B8" />
                                </linearGradient>
                            </defs>
                            <polyline
                                fill="none"
                                stroke="url(#ecgBarGrad)"
                                strokeWidth="2"
                                strokeLinecap="round"
                                points="0,18 30,18 40,18 50,4 58,32 65,4 72,32 78,18 120,18 130,18 140,4 148,32 155,4 162,32 168,18 220,18 230,18 240,4 248,32 255,4 262,32 268,18 330,18 340,18 350,4 358,32 365,4 372,32 378,18 400,18"
                            >
                                <animateTransform
                                    attributeName="transform"
                                    type="translate"
                                    from="-400 0"
                                    to="0 0"
                                    dur="3s"
                                    repeatCount="indefinite"
                                />
                            </polyline>
                        </svg>
                    </div>
                </div>
            </div>

            {/* Scroll indicator */}
            <div className="scroll-indicator" aria-label="Scroll down">
                <div className="scroll-wheel">
                    <div className="scroll-dot" />
                </div>
                <span>Scroll</span>
            </div>
        </section>
    );
}
