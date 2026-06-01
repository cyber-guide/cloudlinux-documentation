import { onMounted, onUnmounted } from "vue";

export function useClickOutside(targetRef, callback) {
  const handler = (event) => {
    if (targetRef.value && !event.composedPath().includes(targetRef.value)) {
      callback();
    }
  };

  onMounted(() => {
    document.addEventListener('click', handler);
  });

  onUnmounted(() => {
    document.removeEventListener('click', handler);
  });
}
