import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';

const ToggleButton = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: ${(p) => (p.$isDark ? 'flex-end' : 'flex-start')};
  width: 58px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: ${(p) => (p.$isDark ? '#0f172a' : '#ffffff')};
  color: ${(p) => (p.$isDark ? '#e2e8f0' : '#0f172a')};
  cursor: pointer;
  transition: background-color 0.35s ease, color 0.35s ease, box-shadow 0.35s ease, transform 0.2s ease, justify-content 0.35s ease;
  box-shadow: ${(p) => (p.$isDark ? '0 8px 18px -12px rgba(0,0,0,0.6)' : '0 4px 8px -4px rgba(0,0,0,0.1)')};

  &:hover {
    transform: translateY(-1px);
    box-shadow: ${(p) => (p.$isDark ? '0 12px 26px -14px rgba(0,0,0,0.65)' : '0 8px 14px -8px rgba(0,0,0,0.1)')};
  }

  &::after {
    content: '';
    position: absolute;
    inset: 4px;
    border-radius: 999px;
    background: ${(p) => (p.$isDark ? 'linear-gradient(145deg, #0b1221, #111827)' : 'linear-gradient(145deg, #f8fafc, #ffffff)')};
    z-index: 0;
    transition: background 0.35s ease;
  }
`;

const IconCircle = styled.span`
  width: 14px;
  height: 14px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => (p.$isDark ? '#111827' : '#ffffff')};
  border: 1px solid ${(p) => (p.$isDark ? '#1f2937' : '#e2e8f0')};
  color: ${(p) => (p.$isDark ? '#f8fafc' : '#0f172a')};
  font-size: 0.65rem;
  box-shadow: ${(p) => (p.$isDark ? 'inset 0 1px 0 rgba(255,255,255,0.05)' : 'inset 0 1px 0 rgba(255,255,255,0.8)')};
  transition: transform 0.35s ease, background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease;
  transform: translateX(${(p) => (p.$isDark ? '3px' : '-3px')});
  z-index: 1;
`;

const Ripples = ({ ripples }) => {
  if (ripples.length === 0) return null;
  return createPortal(
    <>
      {ripples.map((r) => (
        <div
          key={r.id}
          className="theme-ripple"
          style={{
            width: r.size,
            height: r.size,
            top: r.y - r.size / 2,
            left: r.x - r.size / 2,
            background: r.color,
          }}
        />
      ))}
    </>,
    document.body
  );
};

const ThemeToggle = ({ theme, onToggle }) => {
  const [ripples, setRipples] = useState([]);

  const handleClick = (event) => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const size = Math.max(window.innerWidth, window.innerHeight) * 2.2;

    const ripple = {
      id: Date.now(),
      x,
      y,
      size,
      color: nextTheme === 'dark' ? '#0b1221' : '#f8fafc',
    };

    setRipples((prev) => [...prev, ripple]);
    onToggle();

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
    }, 700);
  };

  const isDark = theme === 'dark';
  const glyph = isDark ? '☾' : '☀';

  return (
    <>
      <ToggleButton onClick={handleClick} aria-label="Toggle theme" $isDark={isDark}>
        <IconCircle $isDark={isDark}>{glyph}</IconCircle>
      </ToggleButton>
      <Ripples ripples={ripples} />
    </>
  );
};

export default ThemeToggle;
