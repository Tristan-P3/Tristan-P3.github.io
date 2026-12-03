# MonoMix — license notice

MonoMix is a composite font. It contains glyphs from the following open-source fonts,
each used under its own license. If you redistribute MonoMix (the fused TTFs or the
web pack), keep this folder with it — that satisfies the attribution requirements.

| Component | What it provides in MonoMix | License |
|---|---|---|
| DejaVu Sans Mono | Latin, Nordic, Cyrillic, Greek, punctuation, symbols, math, box-drawing | Bitstream Vera license terms (DejaVu changes public domain) — see LICENSE-DejaVu-Mono.txt |
| LXGW WenKai TC | Chinese and Japanese (kaishu style) | SIL Open Font License 1.1 — see LICENSE-LXGW-WenKai-TC-OFL.txt |
| LXGW WenKai (default) | Gap-filler for 12,198 rare CJK codepoints | SIL Open Font License 1.1 — see LICENSE-LXGW-WenKai-OFL.txt (includes Klee Project copyright, Fontworks) |
| Noto Sans KR | Korean (Hangul) | SIL Open Font License 1.1 — see LICENSE-Noto-Sans-KR-OFL.txt |
| Noto Sans Mono | The single character ẞ (U+1E9E) | SIL Open Font License 1.1 — see LICENSE-Noto-Sans-Mono-OFL.txt |

## What you may do
- Use, install, and embed the fonts anywhere (personal or commercial), self-host them
  on websites, and ship them inside apps or documents.
- Modify them and redistribute modified versions.

## Conditions (they only bite if you REDISTRIBUTE the fonts)
1. Keep the copyright notices and license texts with the fonts (this folder does that).
2. Do not sell the font files by themselves. Bundling with software/sites you sell is fine.
3. Renaming rules: derivatives may not be called "Bitstream", "Vera", or use an OFL
   Reserved Font Name. None of the component fonts declare a Reserved Font Name, and
   "MonoMix" contains none of those words — the rename is compliant.
4. The OFL-covered portions remain under OFL in any derivative — you cannot relicense
   the font itself as proprietary. (Documents and software that merely USE the font are
   unaffected; the license explicitly does not apply to them.)

## Note on the fused (single-file) TTFs
MonoMix-Regular.ttf / MonoMix-Bold.ttf mix Vera-licensed glyphs (DejaVu) with
OFL-licensed glyphs in one file. Both licenses permit modification and merged
redistribution under their respective terms; ship both license texts (this folder)
alongside the file. For large-scale public distribution where you want a single
unambiguous license, prefer distributing the web pack (each source font remains a
separate file under its own license), or ask for an all-OFL rebuild (swapping the
DejaVu layer for an OFL Latin mono).

This notice is informational, not legal advice.
