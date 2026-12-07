---
'@tiptap/extension-table': minor
---

Table rows can have a height, as a minimum height or as an exact height like in Word. Rows keep their height in pasted and loaded HTML, also from Word. With `clipToRowHeight`, content that does not fit in a row with an exact height is cut off. With `wordClipboard`, copied rows keep their exact height when you paste them into Word.

Rows in loaded HTML used to lose their height. They now keep it as a minimum height, so a table can look taller after the update.
