# Obsidian community plugin submission draft

This file contains copy-ready material for submitting **Shining Pills** to `obsidianmd/obsidian-releases`.

## 1. `community-plugins.json` entry

Add this object **at the end** of `community-plugins.json`:

```json
{
  "id": "shining-pills",
  "name": "Shining Pills",
  "author": "Kyoka",
  "description": "Record voice notes in Obsidian, archive transcriptions by date, and insert structured cards into your notes.",
  "repo": "likaiw2/shining-pills"
}
```

## 2. Release checklist before opening the PR

Make sure the GitHub repository release is ready first:

- Release tag: `1.1.1`
- Release title: `1.1.1`
- Release assets uploaded as individual files:
  - `main.js`
  - `manifest.json`
  - `styles.css`

Important: do **not** prefix the tag with `v` if your manifest version is `1.1.1`.

## 3. Suggested PR title

`Add Shining Pills community plugin`

## 4. Suggested PR body

Use the **Community Plugin** template in preview mode, then paste and edit this draft:

```md
# I am submitting a new Community Plugin

- [ ] I attest that I have done my best to deliver a high-quality plugin, am proud of the code I have written, and would recommend it to others. I commit to maintaining the plugin and being responsive to bug reports. If I am no longer able to maintain it, I will make reasonable efforts to find a successor maintainer or withdraw the plugin from the directory.

## Repo URL

Link to my plugin:
https://github.com/likaiw2/shining-pills

## Release Checklist
- [ ] I have tested the plugin on
  - [ ] Windows
  - [ ] macOS
  - [ ] Linux
  - [ ] Android _(if applicable)_
  - [ ] iOS _(if applicable)_
- [ ] My GitHub release contains all required files (as individual files, not just in the source.zip / source.tar.gz)
  - [ ] `main.js`
  - [ ] `manifest.json`
  - [ ] `styles.css` _(optional)_
- [ ] GitHub release name matches the exact version number specified in my manifest.json (_**Note:** Use the exact version number, don't include a prefix `v`_)
- [ ] The `id` in my `manifest.json` matches the `id` in the `community-plugins.json` file.
- [x] My README.md describes the plugin's purpose and provides clear usage instructions.
- [ ] I have read the developer policies at https://docs.obsidian.md/Developer+policies, and have assessed my plugin's adherence to these policies.
- [ ] I have read the tips in https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines and have self-reviewed my plugin to avoid these common pitfalls.
- [x] I have added a license in the LICENSE file.
- [ ] My project respects and is compatible with the original license of any code from other plugins that I'm using.
      I have given proper attribution to these other projects in my `README.md`.
```

## 5. Notes for final editing

- Keep the `author` field consistent with your `manifest.json`.
- Only check boxes you have actually verified.
- If you change your public display name later, update both `manifest.json` and the JSON entry before submitting.
- The reviewer will read your repo `README.md` and `manifest.json`, while plugin installation uses the GitHub release assets.
