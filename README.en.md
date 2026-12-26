# Lorebook Studio

[Русский](README.md) · **English**

Edit lorebooks inside SillyTavern’s **World Info** panel. Browse categories, search entries, crop covers and track token counts as you write.

![Editing a sample lorebook in English](screenshots/studio-en.png)

## Favorites

Use the bookmark in an entry to pin it. Favorites appear above the categories and link to the original entries. Removing a bookmark leaves the entry in its category. The Favorites filter shows matches in their original categories only. Bookmarks do not affect activation or token totals.

## Mobile layout and editor 2.0

Phones, tablets, SillyTavern windows up to 1000 pixels wide and panels up to 780 pixels wide start with the contents list. Tap ⤢ in the header to expand Studio or open an entry. Use + to add entries or categories. Inside an entry, ••• opens category selection and entry actions. Return to Contents and tap × to collapse Studio.

On desktop and mobile, ⤢ beside Content expands the text editor. Done returns to the entry. Autosave stays active. The toolbar inserts Markdown for bold (Ctrl+B), italics (Ctrl+I), strikethrough, highlights (`==…==`), headings, lists and quotes. Formatting is displayed inline by default. Toggle `</>` to inspect or edit the source without converting the document. World Info retains the Markdown including delimiters. HTML is treated as text. CodeMirror and Lezer are bundled locally (see THIRD_PARTY.txt).

Sorting and filtering beside search only affect the display within categories. Older entries without creation dates use UID as an approximation of creation order.

The count next to the constant activation icon sums enabled constant entries before budget limits. Tap it for the entry count and token share.

## Language and icons

Click the gear next to the book title. Under **Язык / Language**, choose **English** and click **Сохранить** (Save). Studio defaults to Russian and remembers your choice across all books in your account. Your entries and category names stay as written. Native World Info controls and advanced settings follow SillyTavern’s language.

Choose a separate icon and color for each activation mode. To restore solid circles, click **Reset**, then **Save**.

<img src="screenshots/settings-en.png" alt="Language, activation icons and colors" width="400">

## Installation

1. Open Extensions in SillyTavern and select **Install extension**.
2. Paste https://github.com/Wanichka/sillytavern-lorebook-studio
3. Reload the page, open World Info and select a book. If you previously switched to the native editor, click **Lorebook Studio**.

You can switch back to the native editor at any time. Studio remembers your preference. The standard book controls remain available in the top toolbar. Try a duplicate book on your first run.

## Editing

- Choose a category when creating an entry. Drag entries between categories or use the category selector. Existing entries start in the uncategorized section.
- Use **⋯** by the category count to rename or delete a category. Choose where to move its entries when prompted. Deleting the only category resets it to the uncategorized section.
- Search titles, keywords and content. Separate keywords with commas or press Enter.
- Hover over an icon to see its activation mode. By default, green means keywords, blue means always in context and orange means vector activation. The switch enables or disables an entry.
- Click the book cover or edit an entry banner to zoom and drag the image within the frame. Applying a crop keeps the original available.
- Advanced settings open the native World Info form. SillyTavern saves changes made there.
- **Move** saves and verifies the destination copy first. If saving the source book then fails, check both books for duplicates.

## Token counts

The total next to the cover includes the content of every entry, including disabled entries. Studio calls `getTokenCountAsync` for each entry. Titles, keys, images and styling are excluded. Actual prompt usage depends on activation, limits, macros and formatting. Reopen the book after switching tokenizers.

## Saving and backups

Studio autosaves changes directly to World Info. Wait for **Saved** before closing the tab. If another tab changes the book, saving stops. Copy your pending edits before reloading.

The book-level `lorebookStudio` field stores the description, categories, statuses and image references. New images go to the current account’s `user/images/LorebookStudio` folder on the SillyTavern server. JSON exports contain references only. Back up the image files separately.

To migrate old images, use the copy button at the bottom of Studio in the original browser at the same server address. This copies all legacy Studio images for that address, including unused ones, and keeps the browser copies.

Studio relies on World Info modules and markup. If a SillyTavern update breaks compatibility, disable Studio in Extensions.
