export const getToken = (): string | null => {
  return localStorage.getItem("edusphere_token");
};

export const setToken = (token: string | null): void => {
  if (token) {
    localStorage.setItem("edusphere_token", token);
  } else {
    localStorage.removeItem("edusphere_token");
  }
};

export const getStoredUser = (): unknown | null => {
  const userStr = localStorage.getItem("edusphere_user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const setStoredUser = (user: unknown): void => {
  if (user) {
    localStorage.setItem("edusphere_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("edusphere_user");
  }
};
