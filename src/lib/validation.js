/** Las mismas reglas que aplica la API. */
export function passwordProblem(password) {
  if (password.length < 8 || !password.trim()) return 'Usa al menos 8 caracteres.'
  if (new TextEncoder().encode(password).length > 72) return 'Es demasiado larga: el máximo son 72 caracteres.'
  return ''
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',')

export function imageProblem(file) {
  if (!IMAGE_TYPES.includes(file.type)) return 'Usa una imagen JPG, PNG, GIF o WebP.'
  if (file.size > 5 * 1024 * 1024) return 'La imagen pesa más de 5 MB. Redúcela e inténtalo otra vez.'
  return ''
}
