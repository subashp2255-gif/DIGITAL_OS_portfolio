import type { Transition } from 'framer-motion'

export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]
export const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1]

export const MENU_TRANSITION: Transition = {
  duration: 0.15,
  ease: EASE_OUT,
}

export const POPOVER_TRANSITION: Transition = {
  duration: 0.2,
  ease: EASE_OUT,
}

export const DIALOG_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.85,
}

export const WINDOW_SPRING: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 30,
  mass: 0.9,
}

export const REDUCED_TRANSITION: Transition = {
  duration: 0.12,
  ease: 'linear',
}
