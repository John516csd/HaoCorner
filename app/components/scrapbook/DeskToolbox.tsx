"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  RotateCcw,
  Stamp,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { MAX_DESK_STAMPS, useDesk } from "./DeskContext";
import { playDeskTidy } from "./desk-sound";
import { STAMP_PRESETS } from "./stamp-presets";
import { POPOVER_ENTER, POPOVER_EXIT } from "../../lib/motion";

export function DeskToolbox() {
  const {
    theme,
    soundEnabled,
    toggleSound,
    movedCount,
    resetDesk,
    stampMode,
    setStampMode,
    activeStampId,
    setActiveStampId,
    stamps,
    undoStamp,
    clearStamps,
  } = useDesk();

  const isNight = theme === "night";
  const shouldReduceMotion = useReducedMotion();
  const hasDeskChanges = movedCount > 0 || stamps.length > 0;

  const handleTidyUp = () => {
    if (soundEnabled) {
      playDeskTidy();
    }
    resetDesk();
  };

  return (
    <div className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-[56] flex flex-col items-end gap-2.5 select-none">
      {/* Expandable Stamp Pad Tray */}
      <AnimatePresence>
        {stampMode && (
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1, transition: POPOVER_ENTER }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: POPOVER_EXIT }
                : { opacity: 0, y: 6, scale: 0.96, transition: POPOVER_EXIT }
            }
            role="region"
            aria-label="Stamp pad"
            className="desk-toolbox-surface origin-bottom-right w-[min(calc(100vw-24px),21.5rem)] p-3.5 border-2 border-dashed shadow-[0_12px_30px_rgba(0,0,0,0.16)] rounded-[18px_12px_16px_14px/14px_16px_12px_18px]"
          >
            {/* Header row */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="font-['Kalam'] font-bold text-base leading-none">
                  Stamp Pad
                </span>
                {stamps.length > 0 && (
                  <span className="desk-toolbox-muted font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/5">
                    {stamps.length}/{MAX_DESK_STAMPS}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={undoStamp}
                  disabled={stamps.length === 0}
                  aria-label="Undo last stamp"
                  title="Undo last stamp"
                  className="desk-toolbox-btn-hover p-1.5 rounded-md transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] disabled:opacity-35 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Undo2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={clearStamps}
                  disabled={stamps.length === 0}
                  aria-label="Clear all stamps"
                  title="Clear all stamps"
                  className="desk-toolbox-btn-hover p-1.5 rounded-md transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] disabled:opacity-35 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Trash2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setStampMode(false)}
                  aria-label="Close stamp pad"
                  title="Close stamp pad (Esc)"
                  className="desk-toolbox-btn-hover p-1.5 rounded-md transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* 5 Preset Selector Buttons */}
            <div className="grid grid-cols-5 gap-1.5">
              {STAMP_PRESETS.map((preset) => {
                const isActive = preset.id === activeStampId;
                const inkColor = isNight ? preset.inkNight : preset.inkDay;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActiveStampId(preset.id)}
                    aria-pressed={isActive}
                    aria-label={`Select ${preset.label} stamp`}
                    className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg border transition-[transform,background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isActive
                        ? isNight
                          ? "bg-white/10 border-amber-300/70 ring-1 ring-amber-300/40"
                          : "bg-white border-gray-800/70 ring-1 ring-gray-800/20 shadow-sm"
                        : isNight
                          ? "border-transparent hover:bg-white/5"
                          : "border-transparent hover:bg-black/5"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-8 h-7 rounded-md flex items-center justify-center border shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
                      style={{
                        backgroundColor: inkColor,
                        borderColor: isNight
                          ? "rgba(255,255,255,0.22)"
                          : "rgba(0,0,0,0.18)",
                      }}
                    >
                      <span className="w-5 h-4 rounded-[3px] border border-dashed border-white/55" />
                    </span>
                    <span className="font-['Caveat'] text-sm leading-none whitespace-nowrap">
                      {preset.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="desk-toolbox-muted mt-2 text-center font-['Caveat'] text-sm leading-tight">
              Click anywhere on paper to stamp · Esc to exit
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Compact Pill Dock */}
      <div className="desk-toolbox-surface flex items-center p-1.5 border-2 border-dashed shadow-[0_8px_22px_rgba(0,0,0,0.12)] rounded-[22px_14px_20px_14px/14px_20px_14px_22px]">
        <div
          className={`grid transition-[grid-template-columns,opacity] ${
            shouldReduceMotion ? "duration-100" : "duration-200"
          } ease-[cubic-bezier(0.23,1,0.32,1)] ${
            hasDeskChanges
              ? "grid-cols-[1fr] opacity-100"
              : "grid-cols-[0fr] opacity-0 pointer-events-none"
          }`}
        >
          <div className="overflow-hidden min-w-0">
            <button
              type="button"
              onClick={handleTidyUp}
              tabIndex={hasDeskChanges ? 0 : -1}
              aria-hidden={!hasDeskChanges}
              aria-label="Tidy up my desk"
              title="Reset moved items and clear stamps"
              className={`mr-1 flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-full font-['Kalam'] font-bold text-sm transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isNight
                  ? "bg-amber-400/20 text-amber-100 hover:bg-amber-400/30"
                  : "bg-amber-100 text-amber-950 hover:bg-amber-200/80"
              }`}
            >
              <RotateCcw size={14} className="shrink-0" />
              <span>Tidy up</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setStampMode(!stampMode)}
          aria-pressed={stampMode}
          aria-label={stampMode ? "Exit stamp mode" : "Open stamp pad"}
          title={stampMode ? "Exit stamp mode" : "Rubber stamps"}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-['Kalam'] font-bold text-sm transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            stampMode
              ? isNight
                ? "bg-rose-400/25 text-rose-100"
                : "bg-rose-100 text-rose-900"
              : "desk-toolbox-btn-hover"
          }`}
        >
          <Stamp size={15} className="shrink-0" />
          <span className="hidden sm:inline">Stamp</span>
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label={
            soundEnabled ? "Mute desk sound effects" : "Enable desk sound effects"
          }
          title={soundEnabled ? "Sound on" : "Sound muted"}
          className="ml-1 desk-toolbox-btn-hover p-2 rounded-full transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      </div>
    </div>
  );
}
