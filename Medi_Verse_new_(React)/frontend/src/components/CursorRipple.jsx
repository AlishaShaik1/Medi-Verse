import React, { useEffect, useRef } from 'react';

export default function CursorRipple() {
    const rippleRef = useRef(null);
    const pos = useRef({ x: 0, y: 0 });
    const active = useRef(false);

    useEffect(() => {
        const el = rippleRef.current;
        if (!el) return;

        const onMove = (e) => {
            pos.current = { x: e.clientX, y: e.clientY };
            el.style.left = `${e.clientX}px`;
            el.style.top = `${e.clientY}px`;
            el.classList.add('active');
            clearTimeout(active.current);
            active.current = setTimeout(() => el.classList.remove('active'), 1200);
        };

        const onClick = (e) => {
            // Create a burst element
            const burst = document.createElement('div');
            burst.style.cssText = `
        position: fixed;
        left: ${e.clientX}px;
        top: ${e.clientY}px;
        width: 0; height: 0;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(0,119,255,0.25) 0%, transparent 70%);
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 9998;
        transition: width 0.5s ease, height 0.5s ease, opacity 0.5s ease;
      `;
            document.body.appendChild(burst);
            requestAnimationFrame(() => {
                burst.style.width = '160px';
                burst.style.height = '160px';
                burst.style.opacity = '0';
            });
            setTimeout(() => burst.remove(), 500);
        };

        window.addEventListener('mousemove', onMove, { passive: true });
        window.addEventListener('click', onClick);
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('click', onClick);
        };
    }, []);

    return <div ref={rippleRef} className="cursor-ripple" aria-hidden="true" />;
}
