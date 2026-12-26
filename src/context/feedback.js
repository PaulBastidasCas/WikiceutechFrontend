import { createContext, useContext } from 'react'

/** `toast(texto, tipo)` avisa sin interrumpir; `confirm({...})` devuelve una promesa con la respuesta. */
export const FeedbackContext = createContext(null)
export const useFeedback = () => useContext(FeedbackContext)
