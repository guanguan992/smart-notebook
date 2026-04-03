// 获取本地用户 ID（每个设备/浏览器对应一个 UUID）
export function getUserId(): string {
  if (typeof window === 'undefined') return ''
  let uid = localStorage.getItem('nb_user_id')
  if (!uid) {
    uid = crypto.randomUUID()
    localStorage.setItem('nb_user_id', uid)
  }
  return uid
}

// 封装 fetch，自动带上 userId
export async function apiFetch(path: string, options: RequestInit = {}) {
  const userId = getUserId()
  const headers = { ...(options.headers || {}), 'x-user-id': userId }
  return fetch(path, { ...options, headers })
}
