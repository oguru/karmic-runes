/**
 * What `GET /api/admin/session` tells the admin screens: the token to send with every change.
 */
export type AdminSession = { csrfToken: string };
