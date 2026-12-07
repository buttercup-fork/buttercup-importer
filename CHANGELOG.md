# Buttercup importer changelog

## v3.2.2
_2026-12-14_ (CodeKunde fork)

 * **Fixed**: KeePass XML: an empty value that KeePass protects in memory (eg. an empty password) was imported as the text `[object Object]`. It's now imported as an empty value (B-871)

## v3.2.1
_2026-11-26_ (CodeKunde fork)

 * **New package name:** `@buttercup-fork/importer` on npm (require it instead of `@buttercup/importer`), staged from GitHub Actions through trusted publishing with provenance (`publish.yml`, started by hand); the package name `@buttercup/importer` stays upstream's. Core is still loaded as `buttercup` (peer dependency): install the fork's core under that name (`buttercup@npm:@buttercup-fork/core`)

## v3.2.0 (CodeKunde fork)

 * **Tooling**: CI runs on branch pushes only (plus manual runs); `husky`, `lint-staged` and `npm-run-all` are replaced or dropped (`npm-run-all2`; `npm run format` formats); `jsdoc-to-markdown` is no longer a dev dependency (`npm run docs` fetches it on demand), which clears the dev `npm audit` findings; `chai` 6, `mocha` 12.0.3. `npm audit` is clean

 * **Feature**:
   * [#64](https://github.com/buttercup/buttercup-importer/issues/64) / [#60](https://github.com/buttercup/buttercup-importer/issues/60) Buttercup CSV round trip: entries keep their type (website, note, credit card, SSH key) and their attributes (field value types such as multi-line notes and OTP, field order, tags), read from the `!entry_type` and `!attributes` columns that the exporter fork now writes. Before, every re-imported entry became a login, and a website's URL showed up as a custom `url` field. CSVs without these columns still import, as logins. An unknown entry type or attributes that aren't a JSON object fail the import with a message naming the entry; attachment references, the entry type and `__proto__`/`constructor`/`prototype` keys in `!attributes` are ignored
   * [#71](https://github.com/buttercup/buttercup-importer/issues/71) One-time passwords: 1Password `TOTP_` fields (in the item's sections) and Bitwarden `login.totp` now import as OTP fields, which desktop shows as a live code. A bare base32 secret is turned into an `otpauth://totp/` URI; values Buttercup can't show as a code (HOTP, Steam) are kept as plain text fields. The field is named after 1Password's label, or `OTP`, and never overwrites an existing field of the same name (it becomes `OTP 2`)
   * [#43](https://github.com/buttercup/buttercup-importer/issues/43) 1Password: section fields (custom fields, a card's PIN, bank and limits, 1Password for Windows' custom sections) and notes were dropped. They're now imported as properties named after their label: concealed fields as passwords, multi-line text and addresses as notes, dates as `YYYY-MM-DD`, month/year values as `MM/YYYY`. Fields the type mapping already imports (card number, CVV...) aren't repeated, and two fields with the same label are both kept (`code`, `code 2`)
   * [#61](https://github.com/buttercup/buttercup-importer/issues/61) New `KeePassXCCSVImporter` for KeePassXC's CSV export (Database → Export → CSV File): rebuilds the group tree from the `Group` path (without the database's root group; its entries go in `General`), imports username, password, URL, notes (as a note field) and TOTP (as an OTP field). Also reads exports from before KeePassXC 2.7, which have no TOTP column. A CSV without KeePassXC's columns fails with a clear message
   * [#58](https://github.com/buttercup/buttercup-importer/issues/58) New `OnePassword1PUXImporter` for `.1pux` exports (1Password 8, and 1Password 7 on Windows and Mac, which no longer export `.1pif`). One group per 1Password vault (archived items in an `Archived` subgroup); logins with every URL; credit cards, secure notes and SSH keys as Buttercup's card, note and SSH key entries; password items; section fields, TOTP, notes and tags (made tag-safe: `Work/Email` becomes `work_email`). Attachments aren't imported. New runtime dependency `fflate` (zip reading; MIT, no dependencies)
 * Specs: the Buttercup CSV round trip uses the `@buttercup/exporter` fork from git (was 1.1.0 from npm). Specs run against core `c999a02` and exporter `a98ef49`
 * **Security**:
   * Buttercup CSV: the exporter now writes one extra `'` before every cell a spreadsheet would run as a formula (B-678); the importer removes it again from cells that start with one or more `'` followed by `=`, `+`, `-`, `@`, a tab or a carriage return, in the header too, so exported values come back unchanged. A CSV from an earlier exporter whose value really starts with `'` and then one of those characters loses that first `'` on import
   * Buttercup CSV: links to other entries in `!attributes` (a linked field, `BC_ENTRY_PROPERTY_LINK:<field>`, and the login entry, `BC_ENTRY_LOGIN_ENTRY`) are kept only when the linked entry is in the same file, and now point at that entry's new ID. Imported entries get new IDs, so a link to any other ID could only mean an entry in the vault the file is imported into: a hostile file that knew an entry's ID showed that entry's password on its own entry, and the next save stored a copy. Such links, links to an ID that more than one row has, and a login entry that names the entry itself are dropped; the entry keeps the field's own value from the file. Links between entries of the same export, which pointed at the old IDs and were broken, now work after an import (B-681; core's merge does the same since its B-681 fix)
   * `csv-parse` 4 → 7: prototype pollution through the `columns` option (GHSA-8cw4-87c7-c6xx), which all three CSV importers use on the chosen file. `csv-parse/lib/sync` no longer exists, so the importers load `csv-parse/sync`. New spec: a Buttercup CSV with a `__proto__` column leaves `Object.prototype` untouched
   * `xml2js` 0.4 → 0.6: prototype pollution (GHSA-776f-qx25-q3cc), used by the KeePass XML importer
 * Babel removed: the source is plain CommonJS, so `main` now points at `source/index.js` and there's no build step. This also makes the library installable straight from git
 * Removed dead code left from the KDBX import dropped in 3.0.0: `source/crypto/argon2.js` (it required `argon2`, which isn't a dependency) and the unused `.kdbx`/`.key` test files
 * CI runs on NodeJS 22 and 24 (was 14, 16 and 18), with `actions/checkout` and `setup-node` v5
 * Supported NodeJS versions: 22 and newer (`engines`, was 14)
 * Dev tooling: specs run against the core fork from git (was `buttercup` 6 from npm), so they test the core that desktop ships; coverage with `c8` instead of `nyc`; mocha 12, sinon 22, prettier 3 (code reformatted, trailing commas only), lint-staged 16, jsdoc-to-markdown 9 (`API.md` regenerated, now lists the Keeper importer). `npm audit` goes from 47 dev-only findings to 0; runtime was already 0
 * Runtime dependencies: removed `typedarray-to-buffer` (unused) and `is-dir` (replaced by Node's own `fs.statSync`). `layerr` stays at 1: version 3 is ESM-only and this package is CommonJS
 * Buttercup CSV: a property column or `!attributes` key named `__proto__` is skipped, as core refuses that name. Fields and attributes named `constructor`, `prototype`, `toString` and the like are imported like any other: the core fork stores them since its fix for inherited property names, and the exporter fork exports them (they were skipped, so they were lost on re-import)
 * **Bugfix**:
   * 1Password (`.1pif`): an export whose card number, CVV, expiry, username or password is a number or empty (`null`) no longer fails the whole import with "The first argument must be of type string or an instance of Buffer... Received ..." when it is merged into a Format A vault (buttercup-desktop [#1098](https://github.com/buttercup/buttercup-desktop/issues/1098)); such values are set as text, and empty ones are left out (B-22)
   * CSV files that start with a UTF-8 BOM import: Buttercup CSV (the desktop export now writes one, so Excel shows accented characters, desktop [#749](https://github.com/buttercup/buttercup-desktop/issues/749)) and the generic CSV and LastPass importers (Excel writes one when saving as "CSV UTF-8"). Before, the first column's name started with the invisible BOM: a Buttercup CSV imported nothing, other CSVs lost their first column
   * Keeper importer (added upstream after 3.1.0, never released): records in a folder were created once per folder level, records without a folder were skipped, and folders with the same name under different parents were merged. Its specs looked for titles the test file doesn't have; they now match it, and a new spec checks each record lands once, in its folder
   * [#51](https://github.com/buttercup/buttercup-importer/issues/51) Bitwarden: organisation exports (which have `collections` instead of `folders`), items in a folder or collection that isn't in the export, and logins with `"uris": null` all crashed the import. Encrypted exports now fail with a clear message. Secure notes, cards and SSH keys become note, credit card and SSH key entries, and identity details are imported as properties (they were dropped)
   * [#40](https://github.com/buttercup/buttercup-importer/issues/40) 1Password for Windows 4 `.1pif` exports imported nothing: their items have a `category` code instead of a `typeName`, and keep the title, URL and fields under `overview`/`details`. They're now read like Mac exports. Router items were never recognised either (the type check tested the item object instead of its type name)
   * [#66](https://github.com/buttercup/buttercup-importer/issues/66) CSV and LastPass imports failed with "Invalid Closing Quote" on exports that escape quotes with a backslash (as 1Password does), or have stray quotes in unquoted fields. Standard CSV is still parsed strictly; only files that fail get a second, more lenient parse
   * LastPass: multi-line notes from Windows exports kept their `\r\n` line breaks
   * [#31](https://github.com/buttercup/buttercup-importer/issues/31) KeePass XML URLs are imported (the report was about the KDBX import removed in 3.0.0); a new spec covers it
   * Bitwarden: an identity's `title` (Mr, Ms...) replaced the entry title, and a custom field named `password`, `username`, `title` or `URL` replaced the login's own value. The identity title is now the field "Name title", and identity details and custom fields are added under a free name (`password 2`), never over an existing field (B-673)
   * Names that are `Object.prototype` members no longer abort the whole import: a LastPass group named `constructor`, `toString` or `__proto__` (the importer kept groups in a plain object), a `.1pif` folder whose UUID is `__proto__`, and a field named `__proto__` in Bitwarden, KeePass XML or 1Password (`.1pif`, `.1pux`) files (core refuses that name). Such a field is kept as `__proto__ 2` (B-676)
   * A Bitwarden, Keeper or 1Password (`.1pif`, `.1pux`) file that is not valid JSON failed with the parser's message, which for some errors quotes the text around the error (for example the start of a password); desktop writes that message to its log and shows it. The error now says only which file is broken, with the line and column when the parser gives them (B-675)
   * 1Password `.1pif`: an item in a folder that is not in the export, or in a folder whose parent is missing or whose folders are each other's parents, was dropped without an error. These items and folders now go under the import's root group (B-674)
   * 1Password `.1pux`: `export.data` was unpacked with no size limit (a few MiB of zip can declare GiBs, allocated in desktop's main process before unpacking). A file whose `export.data` unpacks to more than 256 MiB is now refused with a clear message (B-677)
   * Buttercup CSV: a field named `id` or starting with `!` was lost on export, and one named `!type` made the file fail to import. The exporter now writes such fields, and fields starting with `\`, in a column named with one extra `\` in front; the importer reads a column whose name starts with `\` as the property named without that first `\` (B-680). A CSV from an earlier exporter with a field whose name really starts with `\` loses that first `\` on import

## v3.1.0
_2020-10-26_

 * Native Node FS promises over `pify` library
 * **Bugfix**
   * Undefined entry metadata in Bitwarden and 1Password imports
   * [#69](https://github.com/buttercup/buttercup-importer/issues/69) Empty custom fields are imported in Buttercup CSV

## v3.0.1
_2020-07-12_

 * Prevent hard failure when importing Buttercup vaults when parent/child relationships are broken

## v3.0.0
_2020-07-12_

 * Remove support for KDBX imports

## v2.0.3
_2020-07-07_

 * **Bugfix**:
   * `ButtercupCSVImporter` not importing correctly
     * CSV item type (group/entry) not detected
     * Group ID not set
     * Group parent not set

## v2.0.2
_2020-07-06_

 * **Bugfix**
   * `ButtercupCSVImporter` not exported correctly

## v2.0.1
_2020-07-06_

 * **Bugfix**
   * `package.json` `main` points to incorrect location

## v2.0.0
_2020-05-30_

 * **Major rebuild**
 * Buttercup vault importer (.bcup)
 * All importers use classes
 * Buttercup core version 4

## v1.3.0
_2020-03-31_

 * Update all dependencies
 * **Bugfix**:
   * [#54](https://github.com/buttercup/buttercup-importer/pull/54) Fix argon2 Windows builds

## v1.2.0
_2020-02-11_

 * Generic CSV importer

## v1.1.0
_2019-11-14_

 * KDBX key file support

## v1.0.0
_2019-10-02_

 * Removed Node 6 support
 * Upgrade kdbxweb to latest version (1.5.3)
 * Support argon2 for kdbxweb and KDBX version 4

## v0.15.0
_2019-07-11_

 * Bitwarden import support

## v0.14.1
_2018-07-28_

 * Add Buttercup import support (CSV)

## v0.13.0
_2018-03-15_

 * Move `buttercup` to peerDependency

## v0.12.0
_2018-03-03_

 * Upgrade kdbxweb to latest version (1.2.2)

## v0.11.0
_2018-02-27_

 * Adds support for more 1password entry types and categories

## v0.10.0
_2018-02-26_

 * Update all dependencies

## v0.9.3
_2018-02-26_

 * Fix 1Password import of empty items (unset fields)

## v0.9.2
_2017-06-18_

 * Fix Lastpass multiline values (CSV importing)

## v0.9.1
_2017-05-27_

 * Fix Lastpass empty/non-existent notes creating blank meta values

## v0.9.0
_2017-05-27_

 * Added support for exported Lastpass archives (csv)

## v0.8.0
_2017-05-05_

 * Added support for exported 1password archives (1pif)

## v0.7.0
_2017-03-13_

 * Core update to 0.35.0
   * Fix importing for special characters
   * Archives created using encoded entry values feature

## v0.6.1
_2017-01-07_

 * Bugfix: No error thrown if Keepass export password is wrong

## v0.6.0
_2017-01-07_

 * Core @ 0.33.0
   * Archive getHistory command

## v0.5.0
_2017-01-07_

 * Update Buttercup-core to 0.32.0
 * Remove file-output for importing KDBX archives
