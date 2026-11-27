<script setup lang="ts">
import { ref } from 'vue';
import { ApiError, authApi } from '../api';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();

const mode = ref<'login' | 'register'>('login');
const account = ref(''); // 登录：邮箱或用户名
const username = ref(''); // 注册
const email = ref(''); // 注册（用于找回密码）
const password = ref('');
const showPassword = ref(false);
const errorMsg = ref('');
const loading = ref(false);

// 与后端一致：8 位以上，同时包含字母和数字
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function switchMode(next: 'login' | 'register'): void {
  mode.value = next;
  errorMsg.value = '';
}

function validate(): string {
  if (mode.value === 'register') {
    if (username.value.trim().length < 2) return '用户名至少 2 个字符';
    if (!EMAIL_RE.test(email.value)) return '请输入正确的邮箱地址';
    if (!PASSWORD_RE.test(password.value)) return '密码需 8 位以上，且同时包含字母和数字';
  } else if (!account.value.trim() || !password.value) {
    return '请输入账号和密码';
  }
  return '';
}

async function submit(): Promise<void> {
  errorMsg.value = validate();
  if (errorMsg.value) return;
  loading.value = true;
  try {
    const res =
      mode.value === 'login'
        ? await authApi.login(account.value.trim(), password.value)
        : await authApi.register(username.value.trim(), email.value.trim(), password.value);
    auth.setAuth(res.token, res.username);
    auth.closeAuthDialog();
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : '网络异常，请稍后再试';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="dialog-mask" @click.self="auth.closeAuthDialog()">
    <div class="dialog" role="dialog" aria-modal="true">
      <button class="dialog-close" aria-label="关闭" @click="auth.closeAuthDialog()">×</button>

      <div class="dialog-tabs">
        <button :class="{ active: mode === 'login' }" @click="switchMode('login')">登录</button>
        <button :class="{ active: mode === 'register' }" @click="switchMode('register')">
          注册
        </button>
      </div>

      <form @submit.prevent="submit">
        <!-- 登录：账号（邮箱或用户名） -->
        <div v-if="mode === 'login'" class="form-item">
          <input v-model="account" type="text" placeholder="邮箱或用户名" autocomplete="username" />
        </div>

        <!-- 注册：用户名 + 邮箱 -->
        <template v-else>
          <div class="form-item">
            <input v-model="username" type="text" placeholder="用户名（2-32 位）" />
          </div>
          <div class="form-item">
            <input v-model="email" type="email" placeholder="邮箱（用于找回密码）" autocomplete="email" />
          </div>
        </template>

        <!-- 密码框 + 显隐开关 -->
        <div class="form-item">
          <div class="password-field">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              :placeholder="mode === 'register' ? '密码（8 位以上，含字母和数字）' : '密码'"
              :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
            />
            <button
              type="button"
              class="eye-btn"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <svg
                v-if="showPassword"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
                />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            </button>
          </div>
          <p v-if="mode === 'register'" class="tip">
            8 位以上，必须同时包含字母和数字；注册即表示同意仅将邮箱用于找回密码
          </p>
        </div>

        <div v-if="errorMsg" class="form-error">{{ errorMsg }}</div>

        <button class="btn btn-primary btn-lg" type="submit" :disabled="loading">
          {{ loading ? '请稍候…' : mode === 'login' ? '登录' : '注册' }}
        </button>
      </form>
    </div>
  </div>
</template>
