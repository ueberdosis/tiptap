<template>
  <div class="text-white bg-black">
    <div class="flex overflow-x-auto">
      <div class="flex flex-auto px-4 border-b-2 border-gray-800">
        <button
          type="button"
          class="inline-flex relative mr-4 py-2 pb-[calc(0.3rem + 2px)] mb-[-2px] border-b-2 border-transparent font-mono text-sm whitespace-nowrap"
          :class="tabClass(isShown(file))"
          v-for="(file, index) in files"
          :key="index"
          @click="selectFile(file.name)"
        >
          {{ file.name }}
        </button>

        <button
          type="button"
          v-if="debugJson"
          class="inline-flex relative py-2 pb-[calc(0.3rem + 2px)] mb-[-2px] border-b-2 border-transparent font-mono text-sm ml-auto"
          :class="tabClass(showsDebug)"
          @click="showDebug = !showDebug"
        >
          Inspect
        </button>
      </div>
    </div>

    <div class="overflow-dark overflow-auto max-h-[500px] relative text-white">
      <shiki class="p-4 overflow-visible" :language="language" :code="code" />
    </div>

    <div class="flex justify-between px-4 py-2 text-gray-400 border-t border-gray-800 text-md">
      <a
        class="flex-shrink min-w-0 overflow-hidden overflow-ellipsis whitespace-nowrap"
        :href="href"
      >
        {{ label }}
      </a>
      <a class="pl-4 whitespace-nowrap" :href="githubUrl" target="_blank"> Edit on GitHub → </a>
    </div>
  </div>
</template>

<script>
import Shiki from './Shiki.vue'

/** A demo's files below it, and its document as JSON under Inspect. */
export default {
  components: {
    Shiki,
  },

  props: {
    files: {
      type: Array,
      required: true,
    },

    file: {
      type: Object,
      required: true,
    },

    debugJson: {
      type: String,
      default: null,
    },

    href: {
      type: String,
      required: true,
    },

    label: {
      type: String,
      required: true,
    },

    githubUrl: {
      type: String,
      required: true,
    },
  },

  emits: ['select'],

  data() {
    return {
      showDebug: false,
    }
  },

  computed: {
    showsDebug() {
      return Boolean(this.debugJson) && this.showDebug
    },

    language() {
      return this.showsDebug ? 'js' : this.file.name.split('.').pop()
    },

    code() {
      return this.showsDebug ? this.debugJson : this.file.content
    },
  },

  watch: {
    // Another file, or another demo's first file, shows its code again
    file() {
      this.showDebug = false
    },
  },

  methods: {
    tabClass(isActive) {
      return isActive ? 'text-white border-white font-bold' : 'text-gray-400'
    },

    isShown(file) {
      return !this.showDebug && this.file.content === file.content
    },

    selectFile(name) {
      this.showDebug = false
      this.$emit('select', name)
    },
  },
}
</script>
