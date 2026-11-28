// Motion initial states should remain visible-safe. Some embedded browsers can
// report hidden visibility while the user is looking at the page, which pauses
// entrance animations and would otherwise leave opacity: 0 content invisible.
export function initialWhenVisible<T>(initial: T): T {
  return initial;
}

// Unified easing & spring tokens following Emil Kowalski's design engineering principles:
// strong ease-out for enters/exits/swaps, crisp springs for physical paper UI.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

export const SPRING_PAPER = {
  type: "spring" as const,
  stiffness: 380,
  damping: 28,
};

export const SPRING_RESET = {
  type: "spring" as const,
  stiffness: 280,
  damping: 24,
};

export const SPRING_INDICATOR = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
};

export const SWAP_ENTER_TRANSITION = {
  duration: 0.18,
  ease: EASE_OUT,
} as const;

export const POPOVER_ENTER = {
  duration: 0.18,
  ease: EASE_OUT,
} as const;

export const POPOVER_EXIT = {
  duration: 0.14,
  ease: EASE_OUT,
} as const;
