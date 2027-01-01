<template>
  <iframe
    v-if="embed"
    ref="frame"
    class="block w-full h-screen border-0 bg-transparent"
    :src="currentIframeUrl"
    :key="currentIframeUrl"
    :title="name"
    @load="onFrameLoad"
  />
  <div class="overflow-hidden antialiased rounded-lg" v-else>
    <div class="px-3 py-1 bg-black flex items-center gap-0.5">
      <button
        v-for="(language, index) in sortedTabs"
        :key="index"
        @click="setTab(language.name)"
        class="px-3 py-2 text-sm text-white leading-[125%] font-semibold rounded-[0.625rem] transition-all"
        :class="[
          currentTab === language.name
            ? 'opacity-100 bg-[#1C1917]'
            : 'opacity-50 bg-transparent hover:opacity-100 hover:bg-[#1C1917]',
        ]"
      >
        {{ language.name }}
      </button>
    </div>
    <div class="overflow-hidden">
      <div class="bg-white" :class="[hidePreview ? 'hidden' : '']">
        <demo-frame :src="currentIframeUrl" :key="currentIframeUrl" />
      </div>

      <demo-source
        v-if="!hideSource && currentFile"
        :files="source"
        :file="currentFile"
        :debug-json="debugJSON"
        :href="currentIframeUrl"
        :label="`${name}/${currentTab}`"
        :github-url="githubUrl"
        @select="setFile"
      />
    </div>
  </div>
</template>

<script>
import { getDebugJSON } from '@tiptap/core'
import { markRaw } from 'vue'

import { applyTheme } from '../setup/helper.js'
import DemoFrame from './DemoFrame.vue'
import DemoSource from './DemoSource.vue'
import { pageMessages, post, postDocument, usesCollaboration, watchSize } from './embed.js'

export default {
  components: {
    DemoFrame,
    DemoSource,
  },

  props: {
    name: {
      type: String,
      required: true,
    },

    tabs: {
      type: Object,
      required: true,
    },
  },

  data() {
    return {
      data: [],
      sources: {},
      currentTab: null,
      currentFile: null,
      tabOrder: ['React', 'Vue', 'Svelte', 'JS'],
      debugJSON: null,
      editor: null,
      theme: null,
      pendingContent: null,
      postTimeout: null,
    }
  },

  computed: {
    currentIframeUrl() {
      const search = new URL(this.$route.fullPath, window.location.origin).search

      return `/src/${this.name}/${this.currentTab}/${search}`
    },

    firstTabSelected() {
      return this.sortedTabs[0].name === this.currentTab
    },

    sortedTabs() {
      return [...this.tabs].sort((a, b) => {
        return this.tabOrder.indexOf(a.name) - this.tabOrder.indexOf(b.name)
      })
    },

    query() {
      return Object.fromEntries(
        Object.entries(this.$route.query).map(([key, value]) => [key, this.fromString(value)]),
      )
    },

    inline() {
      return this.query.inline || false
    },

    // The demo alone, filling the frame: the embedding page sets its size and shows the code.
    embed() {
      return this.query.embed || false
    },

    hideSource() {
      return this.query.hideSource || false
    },

    hidePreview() {
      return this.query.hidePreview || false
    },

    githubUrl() {
      return `https://github.com/ueberdosis/tiptap/tree/main/demos/src/${this.name}`
    },

    source() {
      return this.sources[this.currentTab]
    },
  },

  watch: {
    // The old demo is gone. A document that comes now waits for the new demo's editor.
    currentIframeUrl() {
      this.editor = null
    },
  },

  methods: {
    setTab(name, persist = true) {
      this.currentTab = name

      if (persist) {
        localStorage.tab = name
      }
    },

    setFile(name) {
      this.currentFile = this.source.find(item => item.name === name)
    },

    onSource(event) {
      this.sources[this.currentTab] = event.detail
      this.setFile(this.source[0].name)
      post('source', { tab: this.currentTab, files: event.detail })
    },

    onEditor(event) {
      const editor = event.detail
      // The last edit is posted after a delay, and the reader may have switched by then
      const tab = this.currentTab

      // Raw: an editor behind a Vue proxy refuses its own transactions
      this.editor = editor && markRaw(editor)

      if (!editor) {
        this.debugJSON = null

        return
      }

      // A theme that came while the demo was loading
      applyTheme(this.$refs.frame?.contentDocument, this.theme)
      this.restoreContent()
      this.debugJSON = JSON.stringify(getDebugJSON(editor.state.doc), null, '  ')
      postDocument(tab, editor)

      editor.on('update', () => {
        this.debugJSON = JSON.stringify(getDebugJSON(editor.state.doc), null, '  ')

        clearTimeout(this.postTimeout)
        this.postTimeout = setTimeout(() => postDocument(tab, editor), 250)
      })
    },

    // A document the page kept from the other framework's demo; a collaborative demo keeps its own.
    restoreContent() {
      if (!this.editor || !this.pendingContent || usesCollaboration(this.editor)) {
        return
      }

      this.editor.commands.setContent(this.pendingContent, { emitUpdate: false })
      this.pendingContent = null
    },

    // The demo's height, for a page that sizes its frame to the demo
    onFrameLoad() {
      // A theme that came while the demo was loading, also for a demo without an editor
      applyTheme(this.$refs.frame.contentDocument, this.theme)
      this.stopSize?.()
      this.stopSize = watchSize(this.$refs.frame, size => post('height', size))
    },

    postReady() {
      post('ready', { tabs: this.sortedTabs.map(({ name }) => name), tab: this.currentTab })
    },

    setTheme({ theme }) {
      this.theme = theme
      applyTheme(document, theme)
      applyTheme(this.$refs.frame?.contentDocument, theme)
    },

    setContent({ json }) {
      // Raw, so no Vue proxies end up in the document
      this.pendingContent = json && markRaw(json)
      this.restoreContent()
    },

    fromString(value) {
      if (value === null) {
        return true
      }

      if (value.match(/^\d*(\.\d+)?$/)) {
        return Number(value)
      }

      if (value === 'true') {
        return true
      }

      if (value === 'false') {
        return false
      }

      if (value === 'null') {
        return null
      }

      return value
    },
  },

  mounted() {
    // `?tab=Vue` from the page first, then the tab this browser chose last
    const intitialTab = [this.query.tab, localStorage.tab].find(name =>
      this.tabs.some(tab => tab.name === name),
    )

    this.setTab(intitialTab ?? this.sortedTabs[0]?.name, false)
    applyTheme(document, this.query.theme)

    window.document.addEventListener('editor', this.onEditor, false)
    window.document.addEventListener('source', this.onSource, false)
    window.addEventListener('message', this.onMessage, false)

    this.postReady()
  },

  created() {
    this.stopSize = null
    // The page may start listening after this preview loaded: it says hello, and gets `ready` again
    this.onMessage = pageMessages({
      hello: () => this.postReady(),
      theme: message => this.setTheme(message),
      content: message => this.setContent(message),
    })
  },

  beforeUnmount() {
    this.stopSize?.()
    clearTimeout(this.postTimeout)
    window.removeEventListener('message', this.onMessage)
    window.document.removeEventListener('editor', this.onEditor)
    window.document.removeEventListener('source', this.onSource)
  },
}
</script>
