import { computed } from "vue";
import { usePageFrontmatter } from "@vuepress/client";

export function useIsGlobalLayout() {
  const frontmatter = usePageFrontmatter();
  const isGlobalLayout = computed(() => frontmatter.value.layout === 'HomeLayout');
  return { isGlobalLayout };
}
