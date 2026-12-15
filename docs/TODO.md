- [ ] CLI to delete questions
- [ ] Plugin: add skill to index everything into markdown
- [ ] Split `planImport` (`plugin/lib/import.js`): keep the import file check (errors and duplicate stems) in the plugin, move the merge into a bank to `scripts/`
- [ ] Split `plugin/lib/bank.js`: keep `validateQuestion` and its helpers in the plugin, move `validateBank` and `validateIndex` out (used only by the site and `scripts/`). Do the `planImport` split first, because it calls `validateBank`
[ ] Merge html skill such that html is just a output type
