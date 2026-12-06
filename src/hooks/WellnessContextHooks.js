import { useContext } from 'react'
import {
  WellnessStateContext,
  WellnessDispatchContext,
} from '../contexts/WellnessContexts'

export const useWellnessState = () => {
  const context = useContext(WellnessStateContext)
  if (context === null) {
    throw new Error('useWellnessState must be used within a WellnessProvider')
  }
  return context
}

export const useWellnessDispatch = () => {
  const context = useContext(WellnessDispatchContext)
  if (context === null) {
    throw new Error('useWellnessDispatch must be used within a WellnessProvider')
  }
  return context
}
