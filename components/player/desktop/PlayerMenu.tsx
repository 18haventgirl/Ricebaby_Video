'use client';

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

interface PlayerMenuProps {
    anchor: RefObject<HTMLButtonElement | null>;
    container: RefObject<HTMLDivElement | null>;
    rotated: boolean;
    onDismiss: () => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    className: string;
    children: ReactNode;
}

// Mount only while open. Measure the actual menu before paint, in the same
// coordinate system as its host. A body portal must use viewport coordinates.
export function PlayerMenu({
    anchor, container, rotated, onDismiss, onMouseEnter, onMouseLeave, className, children,
}: PlayerMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);
    const [portal] = useState(() => {
        const host = document.createElement('div');
        host.style.display = 'contents';
        return host;
    });

    useLayoutEffect(() => {
        const button = anchor.current;
        const player = container.current;
        const menu = menuRef.current;
        if (!button || !player || !menu) return;
        const gap = 10;

        const place = () => {
            const local = rotated || player.classList.contains('is-web-fullscreen') ||
                !!document.fullscreenElement?.contains(player);
            const host = local ? player : document.body;
            if (portal.parentElement !== host) host.appendChild(portal);

            const width = local ? player.clientWidth : document.documentElement.clientWidth;
            const height = local ? player.clientHeight : window.innerHeight;
            const rect = button.getBoundingClientRect();
            let x = rect.left;
            let y = rect.top;
            if (local) {
                // In forced landscape, offset positions already share the player's rotation.
                x = y = 0;
                let node: HTMLElement | null = button;
                while (node && node !== player) {
                    x += node.offsetLeft;
                    y += node.offsetTop;
                    node = node.offsetParent as HTMLElement | null;
                }
            }
            const right = x + button.offsetWidth;
            const below = y + button.offsetHeight + gap;
            const spaceBelow = height - below - gap;
            const spaceAbove = y - gap * 2;

            menu.style.position = local ? 'absolute' : 'fixed';
            menu.style.maxWidth = Math.max(0, width - gap * 2) + 'px';
            const above = spaceBelow < Math.min(menu.scrollHeight, 200) && spaceAbove > spaceBelow;
            const available = above ? spaceAbove : spaceBelow;
            menu.style.maxHeight = Math.max(0, Math.min(available, height * .7)) + 'px';
            menu.style.top = above ? 'auto' : below + 'px';
            menu.style.bottom = above ? height - y + gap + 'px' : 'auto';
            const left = x < width / 2 ? x : right - menu.offsetWidth;
            menu.style.left = Math.max(gap, Math.min(width - gap - menu.offsetWidth, left)) + 'px';
        };

        place();
        const observer = new ResizeObserver(place);
        observer.observe(menu);
        observer.observe(player);
        observer.observe(button);
        window.addEventListener('resize', place);
        document.addEventListener('fullscreenchange', place);
        return () => {
            window.removeEventListener('resize', place);
            document.removeEventListener('fullscreenchange', place);
            observer.disconnect();
            portal.remove();
        };
    }, [anchor, container, portal, rotated]);

    useLayoutEffect(() => {
        window.addEventListener('scroll', onDismiss, { passive: true, once: true });
        return () => window.removeEventListener('scroll', onDismiss);
    }, [onDismiss]);

    return createPortal(
        <div ref={menuRef} className={'player-popup ' + className}
            onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}
            onClick={event => event.stopPropagation()} onTouchStart={event => event.stopPropagation()}>
            {children}
        </div>,
        portal
    );
}
