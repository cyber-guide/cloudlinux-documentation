<template>
  <div class="user-global-copy-code-root"></div>
</template>

<script setup>
import { onMounted, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { COPY_ICON_SVG, CHECK_ICON_SVG } from '../composables/useCopyToClipboard';

const COPY_FEEDBACK_MS = 2000;
const route = useRoute();

const addCopyButtons = () => {
    const blocks = document.querySelectorAll('div[class*="language-"]');
    
    blocks.forEach(block => {
        if (block.querySelector('.copy-code-button')) return;
        
        const button = document.createElement('button');
        button.className = 'copy-code-button';
        button.type = 'button';
        button.ariaLabel = 'Copy code';
        button.innerHTML = `
           ${COPY_ICON_SVG.replace('width="16" height="16"', 'width="18" height="18"')}
           <span class="copy-success-icon" style="display: none;">
             ${CHECK_ICON_SVG.replace('width="16" height="16"', 'width="18" height="18"').replace('class="copy-icon"', '')}
           </span>
        `;
        
        button.onclick = async () => {
             const pre = block.querySelector('pre');
             if (!pre) return;
             
             const code = pre.textContent;
             
             try {
                 await navigator.clipboard.writeText(code);
                 
                 const copyIcon = button.querySelector('.copy-icon');
                 const successIcon = button.querySelector('.copy-success-icon');
                 
                 if (copyIcon && successIcon) {
                     copyIcon.style.display = 'none';
                     successIcon.style.display = 'inline';
                     button.classList.add('copied');
                     
                     setTimeout(() => {
                         copyIcon.style.display = 'inline';
                         successIcon.style.display = 'none';
                         button.classList.remove('copied');
                     }, COPY_FEEDBACK_MS);
                 }
             } catch (err) {
                 console.error('Failed to copy!', err);
             }
        }
        
        block.appendChild(button);
    });
};

onMounted(() => {
    // Initial run
    addCopyButtons();
    
    // Observer for dynamic changes (if any)
    const observer = new MutationObserver(() => {
        addCopyButtons();
    });
    observer.observe(document.body, { childList: true, subtree: true });
});

watch(
  () => route.path,
  () => {
    nextTick(() => {
      // Small delay to ensure content is swapped
      setTimeout(addCopyButtons, 300);
    });
  }
);
</script>

<style>
/* Ensure the code block container is relative so absolute button works */
div[class*="language-"] {
    position: relative;
}

/* Button styles */
.copy-code-button {
    position: absolute;
    top: 7px;
    right: 10px;
    z-index: 10;
    padding: 6px;
    border: 1px solid rgba(255,255,255,0.1);
    background: transparent;
    border-radius: 4px;
    cursor: pointer;
    color: rgba(255,255,255,0.4);
    transition: all 0.25s ease;
    line-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.copy-code-button:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border-color: rgba(255,255,255,0.3);
}

.copy-code-button.copied {
    color: #4caf50;
    border-color: #4caf50;
}
</style>
