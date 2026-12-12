"use client";

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { House } from 'lucide-react';
import { Tape } from './Tape';
import { useCanDrag } from '../../hooks/use-can-drag';
import { EASE_OUT, SPRING_INDICATOR, initialWhenVisible } from '../../lib/motion';

const navItems = [
  { id: 'hero', label: 'Home', shortLabel: 'Home' },
  { id: 'projects', label: 'Projects', shortLabel: 'Projects' },
  { id: 'about', label: 'About', shortLabel: 'About' },
  { id: 'desk', label: 'Desk', shortLabel: 'Desk' },
  { id: 'music', label: 'Music', shortLabel: 'Music' },
  { id: 'photography', label: 'Moments', shortLabel: 'Photos' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' }
];

export function NavBar() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const canDrag = useCanDrag();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (docHeight - scrollBottom < 96) {
        setActiveSection('contact');
        return;
      }

      const threshold = window.innerHeight * 0.36;
      let current = navItems[0].id;

      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        }
      }

      setActiveSection(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const highlightedId = hovered ?? activeSection;

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth' });
    }
  };

  return (
    <motion.nav
      initial={initialWhenVisible({ y: -10, x: '-50%', rotate: 0 })}
      animate={{ y: 0, x: '-50%', rotate: 1 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      whileHover={canDrag ? { rotate: 0, scale: 1.015 } : undefined}
      className="desk-navbar fixed top-4 md:top-6 left-1/2 -ml-4 sm:ml-0 z-50 w-max max-w-[calc(100vw-46px)] md:w-[min(calc(100vw-150px),850px)] md:max-w-none bg-[#fffcf2] px-1.5 sm:px-4 lg:px-8 py-2 md:py-3 shadow-[2px_6px_15px_rgba(0,0,0,0.1)] border-2 border-dashed border-gray-300 overflow-visible"
      style={{ 
        // Generates a slightly imperfect, hand-drawn paper box look
        borderRadius: '255px 15px 225px 15px/15px 225px 15px 255px' 
      }}
    >
      {/* Tapes to stick the nav to the screen */}
      <Tape color="pink" rotation={-15} className="hidden sm:block -top-3 -left-6 w-12 h-6 z-20" />
      <Tape color="blue" rotation={10} className="hidden sm:block -bottom-3 -right-6 w-12 h-6 z-20" />

      <div className="relative z-10 flex w-full items-center justify-start md:justify-between gap-[clamp(4px,calc(3vw-7px),8px)] sm:gap-3 lg:gap-7 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {navItems.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-label={`Go to ${item.label}`}
            aria-current={activeSection === item.id ? 'location' : undefined}
            onClick={(e) => scrollToSection(e, item.id)}
            className="relative flex min-h-11 min-w-6 flex-none items-center justify-center px-0.5 sm:px-1 lg:px-2 pt-0.5 pb-1.5 cursor-pointer no-underline group active:scale-[0.97] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(item.id); }}
            onPointerLeave={() => setHovered(null)}
          >
            <span className="desk-navbar-link relative z-10 whitespace-nowrap text-[clamp(13px,3.6vw,14px)] sm:text-lg md:text-xl lg:text-2xl font-['Kalam'] font-bold text-gray-700 group-hover:text-black transition-colors duration-150">
              {item.id === 'hero' && <House size={16} aria-hidden="true" className="sm:hidden" />}
              <span className={item.id === 'hero' ? 'hidden sm:inline' : 'hidden md:inline'}>
                {item.label}
              </span>
              {item.id !== 'hero' && <span className="md:hidden">{item.shortLabel}</span>}
            </span>

            {highlightedId === item.id && (
              <motion.svg
                layoutId="nav-underline"
                transition={SPRING_INDICATOR}
                className="absolute bottom-0.5 left-0 w-full h-3 text-yellow-400 z-0 overflow-visible"
                viewBox="0 0 100 14"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M 4,10 Q 50,2 96,10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                />
              </motion.svg>
            )}
          </a>
        ))}
      </div>
    </motion.nav>
  );
}
