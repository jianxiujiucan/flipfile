<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { toolByKey } from '../config/tools';
import SideNav from './SideNav.vue';

const auth = useAuthStore();
const route = useRoute();
const mobileNavOpen = ref(false);
const closeButtonRef = ref<HTMLButtonElement | null>(null);
let previousBodyOverflow = '';
const desktopMedia = window.matchMedia('(min-width: 901px)');

// 头部导航放几个热门工具（SEO 内链）
const hotKeys = ['pdf-to-word', 'jpg-to-png', 'image-compress', 'pdf-compress'];
const hotTools = hotKeys
  .map((k) => toolByKey.get(k))
  .filter((t): t is NonNullable<typeof t> => Boolean(t));

function closeMobileNav(): void {
  mobileNavOpen.value = false;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeMobileNav();
}

function onDesktopChange(event: MediaQueryListEvent): void {
  if (event.matches) closeMobileNav();
}

watch(mobileNavOpen, async (open) => {
  if (open) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeydown);
    await nextTick();
    closeButtonRef.value?.focus();
  } else {
    document.body.style.overflow = previousBodyOverflow;
    window.removeEventListener('keydown', onKeydown);
  }
});

// 切换路由后自动收起菜单，返回页面时也不会遮住内容。
watch(() => route.fullPath, closeMobileNav);

onMounted(() => {
  desktopMedia.addEventListener('change', onDesktopChange);
});

onBeforeUnmount(() => {
  document.body.style.overflow = previousBodyOverflow;
  window.removeEventListener('keydown', onKeydown);
  desktopMedia.removeEventListener('change', onDesktopChange);
});
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <button
        type="button"
        class="mobile-menu-btn"
        aria-label="打开工具菜单"
        aria-controls="mobile-tool-navigation"
        :aria-expanded="mobileNavOpen"
        @click="mobileNavOpen = true"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <RouterLink to="/" class="logo">Flip<span>File</span></RouterLink>
      <nav class="nav">
        <RouterLink v-for="t in hotTools" :key="t.key" :to="t.path">
          {{ t.shortTitle }}
        </RouterLink>
      </nav>
      <div v-if="auth.authEnabled" class="auth-area">
        <template v-if="auth.isLoggedIn">
          <span class="username">
            <span aria-hidden="true">👤</span>
            <span class="username-text">{{ auth.username }}</span>
          </span>
          <button class="btn btn-ghost" @click="auth.logout()">退出</button>
        </template>
        <button v-else class="btn btn-primary" @click="auth.openAuthDialog()">
          <span class="auth-label-full">登录 / 注册</span>
          <span class="auth-label-short">登录</span>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="mobile-nav-fade">
      <div v-if="mobileNavOpen" class="mobile-nav-overlay" @click.self="closeMobileNav">
        <div
          id="mobile-tool-navigation"
          class="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="工具导航"
        >
          <div class="mobile-nav-header">
            <strong>全部工具</strong>
            <button
              ref="closeButtonRef"
              type="button"
              class="mobile-nav-close"
              aria-label="关闭工具菜单"
              @click="closeMobileNav"
            >
              ×
            </button>
          </div>
          <SideNav mobile @navigate="closeMobileNav" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
