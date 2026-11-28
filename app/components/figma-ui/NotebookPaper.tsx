"use client";
import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { initialWhenVisible } from '../../lib/motion';
import { animate, motion, useMotionValue } from 'motion/react';
import { Tape } from './Tape';
import { useCanDrag } from '../../hooks/use-can-drag';
import { useOptionalDeskReset } from '../scrapbook/DeskContext';

interface NotebookPaperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDragStart' | 'onDragEnd' | 'onDrag' | 'onAnimationStart'> {
  children: React.ReactNode;
  headerText?: string;
  rotation?: number;
  tape?: boolean;
  shouldReset?: boolean;
}

export function NotebookPaper({ children, className, headerText, rotation = -2, tape = true, shouldReset = false, ...props }: NotebookPaperProps) {
  const [isDragging, setIsDragging] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const canDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const lastResetRef = React.useRef(0);

  React.useEffect(() => {
    const resetVersion = desk?.resetVersion ?? 0;
    const deskTriggered = resetVersion > lastResetRef.current;
    if (shouldReset || deskTriggered) {
      lastResetRef.current = resetVersion;
      void animate(x, 0, { type: 'spring', stiffness: 240, damping: 22 });
      void animate(y, 0, { type: 'spring', stiffness: 240, damping: 22 });
    }
  }, [shouldReset, desk?.resetVersion, x, y]);

  return (
    <motion.div
      initial={initialWhenVisible({ opacity: 1, rotate: rotation - 10 })}
      whileInView={{
        opacity: 1,
        rotate: rotation,
        transition: { delay: 0.2, type: 'spring' },
      }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      whileHover={canDrag ? { scale: 1.05, rotate: rotation > 0 ? rotation + 2 : rotation - 2, zIndex: 40 } : undefined}
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={(_event, info) => {
        setIsDragging(false);
        if (Math.hypot(info.offset.x, info.offset.y) > 4) {
          desk?.reportMoved();
        }
      }}
      whileDrag={{ scale: 1.1, zIndex: 50 }}
      className={cn(
        "desk-notebook relative shadow-[2px_6px_15px_rgba(0,0,0,0.12)] font-['Caveat'] text-2xl text-gray-800 flex flex-col",
        canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y",
        "rounded-[255px_15px_225px_15px/15px_225px_15px_255px] bg-[#fdfbf7]",
        className
      )}
      style={{ x, y, overflow: 'visible', ...props.style }}
      {...props}
    >
          {tape && (
            <Tape 
              color="white" 
              rotation={-3} 
              isDragging={isDragging}
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-7 z-50 pointer-events-none" 
            />
          )}

          {/* Yellow Header */}
      <div className="w-full bg-[#ffea2e] h-12 flex items-center justify-center relative z-10 shrink-0 border-b border-gray-200/50">
        {headerText && (
          <span className="font-['Kalam'] font-bold text-gray-800 text-xl tracking-wide">{headerText}</span>
        )}
      </div>

      {/* Ruled Lines Background */}
      <div 
        className="absolute inset-0 top-12 pointer-events-none z-0 opacity-40"
        style={{
          backgroundImage: 'linear-gradient(#d1d5db 1px, transparent 1px)',
          backgroundSize: '100% 2.5rem',
          backgroundPosition: '0 0.5rem'
        }}
      />

      {/* Content Area */}
      <div className="p-5 pt-3 relative z-10 flex-1 leading-[2.5rem]">
        {children}
      </div>
    </motion.div>
  );
}
