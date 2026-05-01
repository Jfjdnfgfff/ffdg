export function getAuthToken(): string | null {
  return localStorage.getItem("admin_token");
}

export function setAuthToken(token: string) {
  localStorage.setItem("admin_token", token);
}

export function clearAuthToken() {
  localStorage.removeItem("admin_token");
}

export function useAuth() {
  const token = getAuthToken();
  const isLoggedIn = !!token;

  const logout = () => {
    clearAuthToken();
    window.location.href = "/";
  };

  return { token, isLoggedIn, logout };
}
