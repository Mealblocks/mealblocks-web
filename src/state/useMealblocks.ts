import { useContext } from 'react'
import {
  MealblocksContext,
  type MealblocksContextValue,
} from './mealblocksContext.ts'

export function useMealblocks(): MealblocksContextValue {
  const context = useContext(MealblocksContext)
  if (context === null) {
    throw new Error('useMealblocks deve essere usato dentro MealblocksProvider')
  }

  return context
}

