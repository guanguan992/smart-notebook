export function getLocalUserId(): string {
  if (typeof window === 'undefined') return ''
  let uid = localStorage.getItem('nb_user_id')
  if (!uid) {
    uid = crypto.randomUUID()
    localStorage.setItem('nb_user_id', uid)
  }
  return uid
}
