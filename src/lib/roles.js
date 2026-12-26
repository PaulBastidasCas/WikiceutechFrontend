const NAMES = { USER: 'Lector', EDITOR: 'Editor', CREATOR: 'Editor', ADMIN: 'Administrador' }

/** Un rol nuevo en la base se muestra con su nombre original. */
export const roleName = (name) => NAMES[name?.toUpperCase()] ?? name ?? 'Lector'
