<script setup lang="ts">
import { useAuthStore } from './stores/auth';
import AppFooter from './components/AppFooter.vue';
import AppHeader from './components/AppHeader.vue';
import AuthDialog from './components/AuthDialog.vue';
import SideNav from './components/SideNav.vue';

const auth = useAuthStore();
</script>

<template>
  <AppHeader />
  <div class="app-body">
    <SideNav />
    <div class="app-main">
      <RouterView />
      <AppFooter />
    </div>
  </div>
  <AuthDialog v-if="auth.authEnabled && auth.showAuthDialog" />
</template>
