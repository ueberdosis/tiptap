export const mdContent = `# Welcome to the Markdown Demo

This demo showcases **bidirectional** markdown support in Tiptap with extended features.

## Features

- **Bold text** and *italic text*
- \`inline code\` and code blocks
- [Links](https://tiptap.dev)
- Lists and more!

## Extended Features

## Task Lists

- [ ] Incomplete task
  - [ ] Nested incomplete task
  - [x] Completed task
- [x] Completed task
  - [ ] Incomplete task
  - [x] Completed task
- [ ] This task wraps onto a second line
      aligned with the checkbox text.

### Mixed lists

- Import checklist
- [ ] Check the tab-separated values
  in \`name
  \tcount\` and the samples below.
      ~~~tsv
      name\tcount
      Apples\t3
      ~~~

      The next row has an empty first column.

  \t  ~~~tsv
  \tPears\t2
  \t  ~~~
  - [x] Verify the column names

<h2>HTML Support</h2>

<p>Markdown support comes with additional HTML support so your content can be easily parsed as well, even if not in Markdown format.</p>

<ul>
  <li>
    <p>
      <strong>Lists</strong>
    </p>
  </li>
  <li>
    <p>and</p>
  </li>
  <li>
    <p>Sublists</p>
    <ul>
      <li>
        <p>See?</p>
      </li>
    </ul>
  </li>
</ul>

### Code

Tiptap supports \`inline code\` and full code blocks:

\`\`\`javascript
import { Editor } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'

const editor = new Editor({
  extensions: [StarterKit],
  content: '<p>Hello World!</p>',
  element: document.querySelector('#editor'),
})
\`\`\`

### Details

:::details

:::detailsSummary
What features does Tiptap offer?
:::

:::detailsContent

- Rich Text Editing
- Collaborative Editing
- Markdown Support
- Content AI
- Custom Extensions
- More...

:::

:::

:::details

:::detailsSummary
Where can I learn how to use Tiptap?
:::

:::detailsContent

You can learn how to use Tiptap by visiting the [official documentation](https://tiptap.dev/docs).

:::

:::

### YouTube Videos

:::youtube {src="https://www.youtube.com/watch?v=dQw4w9WgXcQ" start="0" width="400" height="300"} :::

### Twitch Videos

:::twitch {src="https://www.twitch.tv/videos/2409205759" muted="true"} :::

:::twitch {src="https://www.twitch.tv/nasa/clip/CooperativeBrainyJellyfishPJSugar-0TPiyjN_MNkrcErt" muted="true"} :::

:::twitch {src="https://www.twitch.tv/LofiGirl" muted="true"} :::

### Images

![Random Image](https://unsplash.it/400/600 "Tiptap Editor")

### Mentions

Hey, [@ id="Madonna"], have you seen [@ id="Tom Cruise"]?

This demo supports **multi-mention** with different trigger characters:

- User mentions with \`@\`: [@ id="Lea Thompson"] and [@ id="Cyndi Lauper"]
- Tag mentions with \`#\`: [@ id="bug" char="#"] and [@ id="feature" char="#"]

Try typing \`@\` or \`#\` in the editor to see suggestions!

### Mathematics

Inline math: $E = mc^2$ and $\\pi r^2$

Block math:

$$
40*5/38
$$

### Custom React Component

:::react {content="This is a custom React node view with fenced syntax!"}

Isn't this great?

:::

:::react {content="Here is another custom React node view with more content!"}

Another one with even more inline content to **edit**!

:::react {content="Nested node"}

Nested content is also supported!

:::

:::

### Inline Code in Tables

Pipe characters inside backtick code spans in tables should be preserved:

| Expression | Meaning | Example |
| ---------- | ------- | ------- |
| \`||\` | or | \`a || b\` |
| \`&&\` | and | \`a && b\` |

### Try editing the markdown on the left:

1. Edit the markdown text
2. Click "Parse Markdown"
3. See it render in the editor!
  1. Be very happy
  2. Enjoy the parsed content
4. Try adding YouTube videos, mentions, math expressions, and custom components directly in the editor
5. Click "Extract Markdown" to see the serialized output
  1. Be amazed by the fidelity of the conversion
  2. Share your feedback!

You can also edit in the editor and see the markdown update.`
