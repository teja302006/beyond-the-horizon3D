/**
 * Shared loader -> hero camera transition state.
 * `reveal` stays 0 while loading, then eases 0 -> 1 over 1.7s (0.4s reduced motion)
 * so the hero black hole grows continuously from its distant loader state.
 */
export interface IntroState {
  /** 0 = loader finished wait, 1 = fully arrived in hero */
  zoom: number
  /** 0..1 overall loader bar progress */
  progress: number
  /** true once the reveal zoom has finished */
  done: boolean
}

export const intro: IntroState = {
  zoom: 0,
  progress: 0,
  done: false,
}

export function resetIntro() {
  intro.zoom = 0
  intro.progress = 0
  intro.done = false
}
