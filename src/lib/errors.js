const BY_STATUS = {
  403: 'No tienes permiso para hacer esto.',
  404: 'No encontramos lo que buscas.',
  413: 'El archivo es demasiado grande.',
  429: 'Demasiados intentos seguidos. Espera unos minutos.',
}

/** El motivo que envía la API o, si no hay respuesta, qué puede hacer la persona. */
export function getErrorMessage(error) {
  const { response, code } = error ?? {}
  if (response) {
    const message = response.data?.error
    if (typeof message === 'string' && message) return message
    return BY_STATUS[response.status] ?? 'Algo falló en el servidor. Inténtalo otra vez en un momento.'
  }
  if (code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Inténtalo otra vez.'
  return 'No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.'
}

export const isNotFound = (error) => [400, 404].includes(error?.response?.status)
export const isCancelled = (error) => error?.code === 'ERR_CANCELED'
