import { inject, onMounted, onUnmounted, ref } from "vue";

export function useMobileBreakpoint() {
  const { MOBILE_BREAKPOINT } = inject('themeConfig');
  const isMobileWidth = ref(false);

  const handleResize = () => {
    isMobileWidth.value = window.innerWidth <= MOBILE_BREAKPOINT;
  };

  onMounted(() => {
    window.addEventListener('resize', handleResize);
    isMobileWidth.value = window.innerWidth <= MOBILE_BREAKPOINT;
  });

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
  });

  return { isMobileWidth };
}
