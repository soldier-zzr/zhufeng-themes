export type Climb = { percent: number }
export type PetMood = 'idle' | 'received' | 'thinking' | 'reading' | 'cheer' | 'done' | 'confused' | 'summit'
export type Pet = { mood: PetMood; line: string }

declare module 'claude-code' {
  interface PluginState {
    'zhufeng-theme': { climb: Climb | null; pet: Pet; petOff: boolean }
  }
}
