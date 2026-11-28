"use client";
import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { initialWhenVisible } from '../../lib/motion';
import { motion, animate, useMotionValue } from 'motion/react';
import { Tape } from './Tape';
import { useCanDrag } from '../../hooks/use-can-drag';
import { useOptionalDeskReset } from '../scrapbook/DeskContext';

interface PostItProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDragStart' | 'onDragEnd' | 'onDrag' | 'onAnimationStart'> {
  children: React.ReactNode;
  color?: 'yellow' | 'pink' | 'green' | 'blue';
  rotation?: number;
  tape?: boolean;
  shouldReset?: boolean;
}

const colorMap = {
  yellow: 'bg-[#fff7b0]',
  pink: 'bg-[#ffcce6]',
  green: 'bg-[#ccffcc]',
  blue: 'bg-[#cce6ff]',
};

export function PostIt({ children, className, color = 'yellow', rotation = 3, tape = true, shouldReset = false, ...props }: PostItProps) {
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
      initial={initialWhenVisible({ opacity: 1, rotate: rotation })}
      whileInView={{
        opacity: 1,
        rotate: rotation,
        transition: { delay: 0.3, type: 'spring' },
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
        "desk-postit relative p-4 shadow-[2px_4px_10px_rgba(0,0,0,0.15)] font-['Caveat'] text-2xl text-gray-800",
        canDrag ? "cursor-grab active:cursor-grabbing" : "touch-pan-y",
        "rounded-[255px_15px_225px_15px/15px_225px_15px_255px]",
        colorMap[color],
        className
      )}
      style={{ x, y, overflow: 'visible', ...props.style }}
      {...props}
    >
          {tape && (
            <Tape 
              color="white" 
              rotation={-2} 
              isDragging={isDragging}
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 z-50 pointer-events-none" 
            />
          )}
          <div className="pt-2">
        {children}
      </div>
    </motion.div>
  );
}
