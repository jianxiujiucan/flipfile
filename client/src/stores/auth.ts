import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

const TOKEN_KEY = 'flipfile_token';
const USERNAME_KEY = 'flipfile_username';

// 临时关闭登录/注册；恢复时改为 true，并将后端 AUTH_ENABLED 设为 true。
export const AUTH_ENABLED: boolean = false;

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) ?? '');
  const username = ref<string>(localStorage.getItem(USERNAME_KEY) ?? '');
  const showAuthDialog = ref(false);

  const isLoggedIn = computed(() => AUTH_ENABLED && Boolean(token.value));

  function setAuth(newToken: string, newUsername: string): void {
    token.value = newToken;
    username.value = newUsername;
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USERNAME_KEY, newUsername);
  }

  function logout(): void {
    token.value = '';
    username.value = '';
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
  }

  function openAuthDialog(): void {
    if (!AUTH_ENABLED) return;
    showAuthDialog.value = true;
  }

  function closeAuthDialog(): void {
    showAuthDialog.value = false;
  }

  return {
    authEnabled: AUTH_ENABLED,
    token,
    username,
    isLoggedIn,
    showAuthDialog,
    setAuth,
    logout,
    openAuthDialog,
    closeAuthDialog,
  };
});
