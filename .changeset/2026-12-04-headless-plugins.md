---
'@tiptap/core': major
'@tiptap/extensions': major
'@tiptap/extension-invisible-characters': patch
---

Run extension plugins from the first editor state, including transactions before mounting. Keep plugin state and undo history through mounting and remounting. Build Placeholder and declarative decorations only while mounted.

Migration: `addProseMirrorPlugins` now runs before `editor.state` is assigned. Move initial state reads into the plugin's `state.init` callback and use its supplied state. Move DOM work into plugin view hooks.

For Placeholder's exported `PLUGIN_KEY`, read `PLUGIN_KEY.getState(state)?.decorations` instead of using the plugin state directly as a decoration set.

DOM-dependent plugins are not generally headless. Initial-content normalization, view dispatch wrappers, and headless collaboration synchronization are unchanged. Collaboration resources created before mounting may still outlive an editor destroyed without ever mounting; cleanup for that case is not included.
