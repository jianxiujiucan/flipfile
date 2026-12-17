<script setup lang="ts">
defineProps<{ name: string }>();
</script>

<template>
  <svg
    class="nav-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="name === 'home'">
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9M9 20v-6h6v6" />
    </template>

    <template v-else-if="name === 'pdf'">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h6M8 13h8M8 17h5" />
    </template>

    <template v-else-if="name === 'image'">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5L20 18" />
    </template>

    <template v-else-if="name === 'html'">
      <path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 4l-4 16" />
    </template>

    <template v-else-if="name === 'pdf-to-word' || name === 'word-to-pdf'">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h6" />
      <path v-if="name === 'pdf-to-word'" d="M8 15h8m-3-3 3 3-3 3" />
      <path v-else d="M16 15H8m3-3-3 3 3 3" />
    </template>

    <template v-else-if="name === 'pdf-to-jpg'">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8" cy="9" r="1.3" />
      <path d="m4 17 4-4 3 3 2.5-2.5L20 18" />
    </template>

    <template v-else-if="name === 'jpg-to-pdf'">
      <path d="M13 3H5v18h14V8Z" />
      <path d="M13 3v5h6" />
      <rect x="7.5" y="10" width="9" height="7" rx="1" />
      <path d="m8.5 15 2-2 1.5 1.5 1-1 2.5 2.5" />
    </template>

    <template v-else-if="name === 'jpg-to-png' || name === 'png-to-jpg'">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 16 4-4 3 3 2.5-2.5L20 18" />
      <path v-if="name === 'jpg-to-png'" d="M10 9h6m-2-2 2 2-2 2" />
      <path v-else d="M14 9H8m2-2-2 2 2 2" />
    </template>

    <template v-else-if="name === 'png-to-webp' || name === 'webp-to-png'">
      <rect x="3" y="4" width="13" height="12" rx="2" />
      <path d="M8 20h11a2 2 0 0 0 2-2V8" />
      <path v-if="name === 'png-to-webp'" d="M7 12h10m-3-3 3 3-3 3" />
      <path v-else d="M17 12H7m3-3-3 3 3 3" />
    </template>

    <template v-else-if="name === 'image-compress'">
      <path d="M8 3H3v5M3 3l6 6M16 3h5v5M21 3l-6 6M8 21H3v-5M3 21l6-6M16 21h5v-5M21 21l-6-6" />
    </template>

    <template v-else-if="name === 'pdf-compress'">
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h6M12 8v4m-2-2 2 2 2-2M12 19v-4m-2 2 2-2 2 2" />
    </template>

    <template v-else-if="name === 'html-to-pdf'">
      <path d="m7 6-4 6 4 6M11 6l4 6-4 6" />
      <path d="M15 3h3l3 3v15h-6M18 3v4h3" />
    </template>

    <template v-else-if="name === 'html-to-png'">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 8h18M6 5.5h.01M9 5.5h.01M5 18l4-4 3 3 2-2 5 4" />
    </template>

    <template v-else>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h6" />
    </template>
  </svg>
</template>
