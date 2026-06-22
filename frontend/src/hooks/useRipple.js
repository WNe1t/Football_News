import { useCallback } from 'react';

export default function useRipple() {
  const createRipple = useCallback((e) => {
    
    if (!e.nativeEvent?.pointerType || e.nativeEvent.pointerType !== 'touch') return;

    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    
    const size = Math.sqrt(rect.width ** 2 + rect.height ** 2) * 2;

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width  = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left   = `${x}px`;
    ripple.style.top    = `${y}px`;

    button.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }, []);

  return createRipple;
}
