"use client";
import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { initialWhenVisible } from '../../lib/motion';
import { animate, motion, useMotionValue } from 'motion/react';
import { Tape } from './Tape';
import { useCanDrag } from '../../hooks/use-can-drag';
import { useOptionalDeskReset } from '../scrapbook/DeskContext';

interface PolaroidProps {
  imageSrc: string;
  caption?: string;
  className?: string;
  imageAspectClassName?: string;
  layoutId?: string;
  ariaLabel?: string;
  onClick?: () => void;
  dragEnabled?: boolean;
  eager?: boolean;
  rotation?: number;
  tapeColor?: 'red' | 'blue' | 'yellow' | 'green' | 'pink' | 'white';
  shouldReset?: boolean;
}

export function Polaroid({ imageSrc, caption, className, imageAspectClassName = 'aspect-[3/4]', layoutId, ariaLabel, onClick, dragEnabled = true, eager = false, rotation = -3, tapeColor = 'white', shouldReset = false }: PolaroidProps) {
  const [isDragging, setIsDragging] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const supportsDrag = useCanDrag();
  const desk = useOptionalDeskReset();
  const lastResetRef = React.useRef(0);
  const wasDraggedRef = React.useRef(false);
  const dragClearTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isClickable = Boolean(onClick);
  const canDrag = dragEnabled && supportsDrag;

  React.useEffect(() => {
    return () => {
      if (dragClearTimerRef.current) {
        clearTimeout(dragClearTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    const resetVersion = desk?.resetVersion ?? 0;
    const deskTriggered = resetVersion > lastResetRef.current;
    if (shouldReset || deskTriggered) {
      lastResetRef.current = resetVersion;
      void animate(x, 0, { type: 'spring', stiffness: 240, damping: 22 });
      void animate(y, 0, { type: 'spring', stiffness: 240, damping: 22 });
    }
  }, [shouldReset, desk?.resetVersion, x, y]);

  const handleClick = () => {
    if (!onClick || wasDraggedRef.current) return;
    onClick();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <motion.div
      layoutId={layoutId}
      style={{ x, y }}
      initial={initialWhenVisible({ opacity: 1, scale: 0.9, rotate: rotation - 10 })}
      whileInView={{
        opacity: 1,
        scale: 1,
        rotate: rotation,
        transition: { type: 'spring', stiffness: 200, damping: 15 },
      }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
      whileHover={supportsDrag ? { scale: 1.05, rotate: rotation > 0 ? rotation + 2 : rotation - 2, zIndex: 50 } : undefined}
      whileTap={isClickable && !canDrag ? { scale: 0.98 } : undefined}
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => {
        if (dragClearTimerRef.current) {
          clearTimeout(dragClearTimerRef.current);
          dragClearTimerRef.current = null;
        }
        wasDraggedRef.current = false;
        setIsDragging(true);
      }}
      onDrag={(_event, info) => {
        if (Math.hypot(info.offset.x, info.offset.y) > 4) {
          wasDraggedRef.current = true;
        }
      }}
      onDragEnd={(_event, info) => {
        setIsDragging(false);
        if (Math.hypot(info.offset.x, info.offset.y) > 4) {
          wasDraggedRef.current = true;
          desk?.reportMoved();
          dragClearTimerRef.current = setTimeout(() => {
            wasDraggedRef.current = false;
            dragClearTimerRef.current = null;
          }, 60);
        }
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={isClickable ? ariaLabel || `Open ${caption || 'photo'}` : undefined}
      whileDrag={{ scale: 1.1, zIndex: 60 }}
      className={cn(
        "desk-polaroid relative select-none bg-white p-3 pb-10 shadow-[2px_4px_16px_rgba(0,0,0,0.15)] max-w-sm rounded-sm focus-visible:outline-none",
        canDrag
          ? "cursor-grab active:cursor-grabbing"
          : isClickable
            ? "cursor-zoom-in"
            : "touch-pan-y",
        isClickable && "focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#faf9f6]",
        className
      )}
    >
      <Tape 
        color={tapeColor} 
        rotation={-rotation - 1} 
        isDragging={isDragging}
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 z-10 pointer-events-none" 
      />
      <div className={cn("relative overflow-hidden bg-gray-100", imageAspectClassName)}>
        <img
          src={imageSrc}
          alt={caption || 'Polaroid photo'}
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      {caption && (
        <div className="absolute bottom-3 left-0 right-0 text-center text-xl font-['Kalam'] text-gray-800 tracking-wide transform -rotate-1">
          {caption}
        </div>
      )}
    </motion.div>
  );
}
