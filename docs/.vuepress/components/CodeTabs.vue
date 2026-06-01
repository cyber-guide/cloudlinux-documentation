<template>
  <div class="code-tabs">
    <div class="tab-buttons">
      <button v-for="(tab, index) in tabs" :key="index" :class="{ active: activeTab === index }" @click="activeTab = index">
        {{ tab.title }}
      </button>
    </div>

    <div class="tab-content code-block-wrapper">
      <button class="copy-button" @click="copyCode" aria-label="Copy code">
        <CopyIcon :copied="copied" />
      </button>

      <pre><code ref="codeRef" class="language-bash">{{ tabs[activeTab].content }}</code></pre>
    </div>
  </div>
</template>

<script>
import CopyIcon from './CopyIcon.vue';
import { useCopyToClipboard } from '../composables/useCopyToClipboard';

export default {
  name: 'CodeTabs',
  components: { CopyIcon },
  props: {
    tabs: {
      type: Array,
      required: true
    }
  },
  setup() {
    const { copied, copyText } = useCopyToClipboard();
    return { copied, copyText };
  },
  data() {
    return {
      activeTab: 0,
    }
  },
  watch: {
    activeTab() {
      this.highlight()
    }
  },
  mounted() {
    this.highlight()
  },
  methods: {
    highlight() {
      this.$nextTick(() => {
        if (typeof window !== 'undefined' && window.hljs && this.$refs.codeRef) {
          window.hljs.highlightElement(this.$refs.codeRef)
        }
      })
    },
    copyCode() {
      const text = this.tabs[this.activeTab].content
      this.copyText(text)
    }
  }
}
</script>

<style scoped>
.code-tabs {
  border: 1px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.tab-buttons {
  display: flex;
  background-color: #2d2d2d;
  border-bottom: 1px solid #444;
}

.tab-buttons button {
  padding: 0.85em;
  flex: 1;
  background: none;
  border: none;
  cursor: pointer;
  font-weight: 500;
  color: #ccc;
}

.tab-buttons button.active {
  color: #fff;
  border-bottom: 2px solid #1994f9;
  font-weight: bold;
}

.tab-content {
  position: relative;
  background-color: #2d2d2d;
  font-family: monospace;
  padding: 1rem;
}

.code-block-wrapper {
  background-color: #2d2d2d;
  padding: 12px;
  position: relative;
  overflow: hidden;
}

pre {
  margin: 0;
  background-color: transparent;
  color: #2d2d2d;
  font-size: 14px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-width: 100%;
  line-height: 1.5;
  box-shadow: none;
}

code {
  color: #ccc;
  background: none;
  display: block;
  white-space: pre-wrap;
  word-wrap: break-word;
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

.copy-button svg {
  fill: #ccc;
  width: 20px;
  height: 20px;
  transition: fill 0.2s;
}

.copy-button:hover svg {
  fill: #1994f9;
}

.language-bash {
  font-size: 0.85em;
  padding: 0;
}
</style>
