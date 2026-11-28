"use client";
import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { initialWhenVisible } from '../../lib/motion';
import { animate, motion, useMotionValue } from 'motion/react';
import { Tape } from './Tape';
import { useCanDrag } from '../../hooks/use-can-drag';
import { useOptionalDeskReset } from '../scrapbook/DeskContext';

interface StickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDragStart' | 'onDragEnd' | 'onDrag' | 'onAnimationStart'> {
  children: React.ReactNode;
  rotation?: number;
  delay?: number;
  tape?: boolean;
  shouldReset?: boolean;
}

export function Sticker({ children, className, rotation = 5, delay = 0, tape = false, shouldReset = false, ...props }: StickerProps) {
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
      initial={initialWhenVisible({ opacity: 1, scale: 0.85, rotate: rotation - 20 })}
      whileInView={{
        opacity: 1,
        scale: 1,
        rotate: rotation,
        transition: { delay, type: 'spring', stiffness: 260, damping: 20 },
      }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      whileHover={canDrag ? { scale: 1.15, rotate: rotation > 0 ? rotation + 5 : rotation - 5 } : undefined}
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
      whileDrag={{ scale: 1.2, zIndex: 50 }}
      style={{ x, y, ...props.style }}
      className={cn(
        "desk-sticker relative inline-flex items-center justify-center bg-white border-4 border-white rounded-2xl shadow-[0_2px_2px_rgba(0,0,0,0.1),0_7px_16px_rgba(0,0,0,0.14)] overflow-hidden",
        canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/55 via-transparent to-black/[0.04]"
      />
      {tape && (
        <Tape 
          color="white" 
          rotation={-rotation + 2} 
          isDragging={isDragging}
          className="-top-4 -left-2 w-12 h-5 pointer-events-none" 
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center">
        {children}
      </span>
    </motion.div>
  );
}
