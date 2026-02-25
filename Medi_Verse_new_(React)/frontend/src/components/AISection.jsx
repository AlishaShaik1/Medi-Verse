import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial, Torus } from '@react-three/drei';
import { useInView } from 'react-intersection-observer';

/* Neural network node */
function NeuralNode({ position, color }) {
    const ref = useRef();
    useFrame(({ clock }) => {
        if (ref.current) {
            const t = clock.getElapsedTime();
            ref.current.material.emissiveIntensity = 0.3 + Math.abs(Math.sin(t * 2 + position[0])) * 0.5;
        }
    });
    return (
        <Float speed={2} floatIntensity={0.3}>
            <Sphere ref={ref} args={[0.12, 16, 16]} position={position}>
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
            </Sphere>
        </Float>
    );
}

/* Neural connection line using line segments */
function NeuralConnection({ from, to }) {
    const ref = useRef();
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.material.opacity = 0.2 + Math.abs(Math.sin(clock.getElapsedTime() + from[0])) * 0.35;
        }
    });
    const points = [from, to].map(p => [p[0], p[1], p[2]]);
    return (
        <line ref={ref}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[new Float32Array([...from, ...to]), 3]}
                />
            </bufferGeometry>
            <lineBasicMaterial color="#0077FF" transparent opacity={0.3} />
        </line>
    );
}

/* Floating AI brain sphere */
function AIBrainSphere() {
    const ref = useRef();
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.rotation.y = clock.getElapsedTime() * 0.4;
            ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.2;
        }
    });
    return (
        <Float speed={1.2} floatIntensity={0.6}>
            <group ref={ref}>
                {/* Outer glow */}
                <Sphere args={[1.6, 32, 32]}>
                    <meshBasicMaterial color="#0077FF" transparent opacity={0.05} />
                </Sphere>
                {/* Inner glow */}
                <Sphere args={[1.2, 32, 32]}>
                    <meshBasicMaterial color="#00C2B8" transparent opacity={0.08} />
                </Sphere>
                {/* Core */}
                <Sphere args={[0.9, 48, 48]}>
                    <MeshDistortMaterial
                        color="#0077FF"
                        emissive="#003399"
                        emissiveIntensity={0.5}
                        roughness={0}
                        metalness={0.2}
                        transparent
                        opacity={0.75}
                        distort={0.25}
                        speed={1.5}
                    />
                </Sphere>
                {/* Ring */}
                <Torus args={[1.3, 0.02, 8, 80]} rotation={[Math.PI / 6, 0, 0]}>
                    <meshStandardMaterial color="#00C2B8" emissive="#00C2B8" emissiveIntensity={0.8} />
                </Torus>
                <Torus args={[1.3, 0.02, 8, 80]} rotation={[Math.PI / 2.5, Math.PI / 3, 0]}>
                    <meshStandardMaterial color="#0077FF" emissive="#0077FF" emissiveIntensity={0.6} />
                </Torus>
            </group>
        </Float>
    );
}

const NODES = [
    { pos: [0, 0, 0], color: '#0077FF' },
    { pos: [-1.5, 1, -0.5], color: '#00C2B8' },
    { pos: [1.5, 1, -0.5], color: '#00C2B8' },
    { pos: [-1.8, -0.8, 0], color: '#0055CC' },
    { pos: [1.8, -0.8, 0], color: '#0055CC' },
    { pos: [0, 1.8, 0.3], color: '#3395FF' },
    { pos: [-0.8, -1.8, 0.3], color: '#3395FF' },
    { pos: [0.8, -1.8, 0.3], color: '#3395FF' },
];

const CONNECTIONS = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 5], [1, 6], [2, 7], [3, 6], [4, 7]
];

function AIScene() {
    return (
        <>
            <color attach="background" args={['#F0F7FF']} />
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 5, 5]} intensity={1} />
            <pointLight position={[-3, 3, 3]} intensity={1.5} color="#0077FF" />
            <pointLight position={[3, -2, 3]} intensity={1} color="#00C2B8" />

            <AIBrainSphere />
            {NODES.slice(1).map((n, i) => (
                <NeuralNode key={i} position={n.pos} color={n.color} />
            ))}
            {CONNECTIONS.map(([a, b], i) => (
                <NeuralConnection key={i} from={NODES[a].pos} to={NODES[b].pos} />
            ))}
        </>
    );
}

const AI_FEATURES = [
    { title: 'Zero Diagnosis Guarantee', desc: 'Always provides general health information, never acts as a replacement for medical professionals.' },
    { title: 'Multi-Model Fallback', desc: 'Tries Gemini 2.5, 2.0, 1.5 in order with auto-discovery — ensuring you always get a response.' },
    { title: 'Medical Context Aware', desc: 'Prompt-engineered specifically for the healthcare domain with safety rails built in.' },
];

export default function AISection() {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 });

    return (
        <section className="ai-section" id="ai-section" ref={ref} aria-label="Medi AI Section">
            <div className="ai-inner">
                {/* 3D Canvas */}
                <div
                    className="ai-canvas-wrap"
                    style={{
                        opacity: inView ? 1 : 0,
                        transform: inView ? 'translateX(0)' : 'translateX(-40px)',
                        transition: 'opacity 0.8s ease, transform 0.8s ease'
                    }}
                    aria-label="AI Brain 3D Visualization"
                >
                    <Canvas camera={{ position: [0, 0, 5], fov: 55 }} gl={{ antialias: true }} dpr={[1, 2]}>
                        <AIScene />
                    </Canvas>
                </div>

                {/* Info */}
                <div
                    className="ai-info"
                    style={{
                        opacity: inView ? 1 : 0,
                        transform: inView ? 'translateX(0)' : 'translateX(40px)',
                        transition: 'opacity 0.8s 0.15s ease, transform 0.8s 0.15s ease'
                    }}
                >
                    <div className="section-label"><span className="dot" aria-hidden="true" /> AI Technology</div>
                    <h2 className="ai-title">
                        Meet <span className="gradient-text">Medi AI</span> — Your 24/7 Medical Assistant
                    </h2>
                    <p className="ai-desc">
                        Powered by Google's Gemini AI models, Medi AI gives you instant, evidence-based health guidance around the clock. Ask about symptoms, medications, or general health — safely, privately, and instantly.
                    </p>
                    <div className="ai-features" role="list">
                        {AI_FEATURES.map((f, i) => (
                            <div
                                key={f.title}
                                className="ai-feature-row"
                                role="listitem"
                                style={{
                                    opacity: inView ? 1 : 0,
                                    transform: inView ? 'translateY(0)' : 'translateY(20px)',
                                    transition: `opacity 0.6s ${(i + 2) * 120}ms ease, transform 0.6s ${(i + 2) * 120}ms ease`
                                }}
                            >
                                <div className="ai-feature-dot" aria-hidden="true" />
                                <div className="ai-feature-text">
                                    <strong>{f.title}.</strong> {f.desc}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 40 }}>
                        <button
                            id="ai-try-btn"
                            className="btn-primary"
                            aria-label="Try Medi AI"
                        >
                            🤖 Try Medi AI
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
