# FreeCode DeepSeek Harness v1.0.5 — Windows x64

## English

### Release v1.0.5 — Windows x64 (published)

v1.0.5 is published for Windows x64 with an NSIS setup installer, a standalone
portable executable, the setup blockmap and `latest.yml`. It upgrades upstream
DSH to `0.2.3-alpha.4` (ABI 149) and `opencode2api` to `v1.5.2`, removes
Tesseract/OCR and obsolete sync scripts, adds gateway resilience, live catalog
discovery with automatic model fallback + UI toast, intelligent Agent Teamwork
`flash-pool` routing, a native Tray status overlay badge, and reduces the NSIS
installer footprint by ~20% (`221.2 MB` -> `176.6 MB`).

### What is new in v1.0.5

- **Upstream DSH `0.2.3-alpha.4` & `opencode2api v1.5.2`.** Rebased the
  36-patch upstream stack onto `0.2.3-alpha.4` (Electron 44.0.0 / Node
  `v24.18.1` / ABI 149) and upgraded the bundled `opencode2api` gateway binary
  to `v1.5.2`.
- **Tesseract/OCR removal & cleanup.** Completely removed Tesseract/OCR logic
  and obsolete LocalAI script sync (`syncScriptsFromLocalAI`, `sync-metadata.json`).
- **Gateway resilience.** Added HTTP 410 `model_retired` handling, `tool_leak`
  detection, defensive `finish_reason: 'tool_calls'`, wire payload sanitizer +
  egress assertion, dynamic first-content timeout, and loop circuit breaker.
- **Dynamic catalog & automatic model fallback with toast.** Live `/v1/models`
  discovery replaces static `models.json` seeding; when a request fails with
  `QUOTA`, `ACCOUNT_QUOTA`, `404`, or `410`, FreeCode automatically switches to
  the largest-context available model returning HTTP 200, prunes retired models
  in `cordis.patch.yml`, and shows a transient toast in the model selector.
- **Agent teamwork `flash-pool` routing.** Subagent and Agent Teamwork requests
  (plus the virtual `flash-pool` model) distribute round-robin across healthy
  models with 30-minute per-worker affinity and transparent in-flight failover
  on `429`/`404`/`410`/`502`/`503`.
- **Native Tray status badge.** Overlaid a green/yellow/red/gray status dot
  on the top-right corner of the app's tray icon polling `/readyz` every 10s.
- **Installer & startup optimization.** Excluded `.dsh`/test/`.d.ts`/`.map`
  payload bloat in `electron-builder.yml` and added a fast `tasklist` pre-check
  in `installer.nsh`.

### Verification & artifacts

- `pnpm --filter @freecode/shell prepackage:verify`: **PASS** (14/14 scripts,
  `verify-runtime-dependencies` 22/22, `verify-conversation-render` normal +
  reduced, `verify-headless-runtime` 22/22, `verify-native-abi` 16/16).
- `@freecode/shell` Vitest suite (`--maxWorkers=2`): **61/61 files, 426/426 tests PASS**.
- `@freecode/contract-tests`: **8/8 files, 64 passed, 12 skipped**.
- `pnpm verify:upstream-patches`: **ALL CHECKS PASSED** (`36` patches).

| Artifact | Size (bytes) | SHA-256 |
| --- | --- | --- |
| Setup `FreeCode-DeepSeek-Harness-1.0.5-win-x64-setup.exe` | 176,556,700 | `a33852baef7267963275a5972bbbd12123f91785c920398f14a8662eb0341747` |
| Portable `FreeCode-DeepSeek-Harness-1.0.5-win-x64-portable.exe` | 176,180,602 | `490a046b9e1c0ab5706bbf7a5f5a63ca8d4f85e96895d213b32723ff4a3a75fe` |
| Setup blockmap `FreeCode-DeepSeek-Harness-1.0.5-win-x64-setup.exe.blockmap` | 186,856 | `c9054539d5cae1391d1092e601aa7a2cb00f2df08e3bd25d9ec55857f4c96a22` |
| `latest.yml` | 395 | `dba3eaf82703cbf326d8dcfad9ed4528ef71201fc2391a9bfc687b8f7fdc0f89` |
| DSH runtime `deepseek-harness-runtime-0.2.3-alpha.4-win32-x64.tar.gz` (pre-release `runtime-0.2.3-alpha.4`) | 548,500,179 | `3507aac1c33bd99f1020780a15a2768250a828f877e921b1267ad7013b005ac8` |

## Español

### Release v1.0.5 — Windows x64 (publicada)

v1.0.5 está publicada para Windows x64 con instalador NSIS, ejecutable portable,
blockmap del setup y `latest.yml`. Actualiza DSH upstream a `0.2.3-alpha.4`
(ABI 149) y `opencode2api` a `v1.5.2`, elimina Tesseract/OCR y scripts obsoletos,
suma resiliencia en el gateway, catálogo dinámico con auto-fallback + toast,
ruteo inteligente `flash-pool` para Agent Teamwork, badge de estado en el ícono
de Tray y reduce el tamaño del instalador NSIS en ~20% (`221,2 MB` -> `176,6 MB`).

### Novedades en v1.0.5

- **DSH upstream `0.2.3-alpha.4` y `opencode2api v1.5.2`.** Stack de 36 parches
  rebasado sobre `0.2.3-alpha.4` (Electron 44.0.0 / Node `v24.18.1` / ABI 149)
  y binario `opencode2api` actualizado a `v1.5.2`.
- **Eliminación de Tesseract/OCR y limpieza.** Se quitó por completo toda la
  lógica de Tesseract/OCR y la sincronización obsoleta (`syncScriptsFromLocalAI`,
  `sync-metadata.json`).
- **Resiliencia en el gateway.** Manejo de HTTP 410 (`model_retired`), detección
  de `tool_leak`, `finish_reason: 'tool_calls'` defensivo, sanitizador wire +
  aserción egress, timeout dinámico al primer contenido y circuit breaker de loops.
- **Catálogo dinámico y auto-fallback con toast.** Descubrimiento en vivo desde
  `/v1/models` en reemplazo del `models.json` estático; ante errores `QUOTA`,
  `ACCOUNT_QUOTA`, `404` o `410`, cambia automáticamente al modelo sano de mayor
  ventana de contexto con HTTP 200, poda modelos caídos en `cordis.patch.yml` y
  muestra un toast transitorio en el selector.
- **Ruteo `flash-pool` para Agent teamwork.** Los workers de Agent teamwork y
  subagentes (y el modelo virtual `flash-pool`) se reparten round-robin entre
  los modelos sanos disponibles con afinidad de 30 min por worker y failover
  transparente ante `429`/`404`/`410`/`502`/`503`.
- **Badge de estado en Tray.** Círculo de estado verde/amarillo/rojo/gris en la
  esquina superior derecha del ícono de la app consultando `/readyz` cada 10s.
- **Optimización de instalador y arranque.** Exclusión de archivos innecesarios
  en `electron-builder.yml` y verificación rápida con `tasklist` en `installer.nsh`.

### Verificación y artefactos

- `pnpm --filter @freecode/shell prepackage:verify`: **PASS** (14/14 scripts,
  `verify-runtime-dependencies` 22/22, `verify-conversation-render` normal +
  reduced, `verify-headless-runtime` 22/22, `verify-native-abi` 16/16).
- Suite Vitest `@freecode/shell` (`--maxWorkers=2`): **61/61 archivos, 426/426 tests PASS**.
- `@freecode/contract-tests`: **8/8 archivos, 64 passed, 12 skipped**.
- `pnpm verify:upstream-patches`: **ALL CHECKS PASSED** (`36` parches).

| Artefacto | Tamaño (bytes) | SHA-256 |
| --- | --- | --- |
| Setup `FreeCode-DeepSeek-Harness-1.0.5-win-x64-setup.exe` | 176.556.700 | `a33852baef7267963275a5972bbbd12123f91785c920398f14a8662eb0341747` |
| Portable `FreeCode-DeepSeek-Harness-1.0.5-win-x64-portable.exe` | 176.180.602 | `490a046b9e1c0ab5706bbf7a5f5a63ca8d4f85e96895d213b32723ff4a3a75fe` |
| Blockmap del setup `FreeCode-DeepSeek-Harness-1.0.5-win-x64-setup.exe.blockmap` | 186.856 | `c9054539d5cae1391d1092e601aa7a2cb00f2df08e3bd25d9ec55857f4c96a22` |
| `latest.yml` | 395 | `dba3eaf82703cbf326d8dcfad9ed4528ef71201fc2391a9bfc687b8f7fdc0f89` |
| Runtime DSH `deepseek-harness-runtime-0.2.3-alpha.4-win32-x64.tar.gz` (pre-release `runtime-0.2.3-alpha.4`) | 548.500.179 | `3507aac1c33bd99f1020780a15a2768250a828f877e921b1267ad7013b005ac8` |
