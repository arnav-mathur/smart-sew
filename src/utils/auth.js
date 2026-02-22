const USERS_KEY = 'smartsew_users'
const SESSION_KEY = 'smartsew_session'

function getUsers() {
  const data = localStorage.getItem(USERS_KEY)
  return data ? JSON.parse(data) : []
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function signup(name, email, password) {
  const users = getUsers()
  const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase())
  if (exists) {
    return { success: false, error: 'An account with this email already exists.' }
  }

  const user = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 9),
    name,
    email: email.toLowerCase(),
    password,
    createdAt: new Date().toISOString(),
  }

  saveUsers([...users, user])
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, name: user.name, email: user.email }))
  return { success: true, user }
}

export function login(email, password) {
  const users = getUsers()
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
  if (!user) {
    return { success: false, error: 'Invalid email or password.' }
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, name: user.name, email: user.email }))
  return { success: true, user }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export function getCurrentUser() {
  const data = localStorage.getItem(SESSION_KEY)
  return data ? JSON.parse(data) : null
}
