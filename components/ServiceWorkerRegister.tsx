'use client';

import { useEffect } from 'react';

export function ServiceWorkerRegister() {
    useEffect(() => {
        if (!('serviceWorker' in navigator)) return;

        const register = () => {
            void navigator.serviceWorker.register('/sw.js').catch(() => {
                // Browsers without service workers can still play directly.
            });
        };
        if (document.readyState === 'complete') {
            register();
            return;
        }
        window.addEventListener('load', register, { once: true });
        return () => window.removeEventListener('load', register);
    }, []);

    return null;
}
