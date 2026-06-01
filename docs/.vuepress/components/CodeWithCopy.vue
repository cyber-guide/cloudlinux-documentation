<template>
  <div class="code-block-wrapper">
    <button class="copy-button" @click="copyCode" aria-label="Copy code">
      <CopyIcon :copied="copied" />
    </button>
    <slot />
  </div>
</template>

<script setup>
import CopyIcon from './CopyIcon.vue';
import { useCopyToClipboard } from '../composables/useCopyToClipboard';

const { copied, copyText } = useCopyToClipboard();

function copyCode() {
  const code = document.querySelector('.code-block-wrapper pre code')?.innerText;
  copyText(code);
}
</script>

<style scoped>
.copy-button svg {
  transition: fill 0.3s;
}

.copy-icon {
  fill: #ccc;
  width: 20px;
  height: 20px;
}

.code-block-wrapper {
  position: relative;
}

.copy-button {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.2rem;
  z-index: 10;
}

.copy-button:hover .copy-icon {
  fill: #1994f9;
}
</style>
