# Changelog

## 1.0.5 — Stable / Estable — 2026-12-08

See [bilingual release notes / notas bilingües](release-notes-v1.0.5.md).

- Synced upstream DSH to `0.2.3-alpha.4` (ABI 149, 36-patch stack) and updated `opencode2api` to `v1.5.2`.
- Removed Tesseract/OCR logic and obsolete LocalAI script sync (`syncScriptsFromLocalAI`, `sync-metadata.json`).
- Gateway resilience: HTTP 410 `model_retired`, `tool_leak` detection, defensive `finish_reason: 'tool_calls'`, wire payload sanitizer + egress assertion, dynamic first-content timeout, and loop circuit breaker.
- Live `/v1/models` catalog discovery and automatic `QUOTA`/`404`/`410` fallback to the largest-context healthy model with UI toast and `cordis.patch.yml` pruning.
- Agent Teamwork / subagent `flash-pool` routing with 30-minute per-worker affinity, round-robin distribution, and transparent `429`/`404`/`410`/`502`/`503` failover.
- Native Tray status overlay badge (green/yellow/red/gray) polling `/readyz` every 10s.
- Optimized NSIS packaging exclusions and fast process-running check (`installer.nsh`).

## 1.0.4 — Stable / Estable — 2026-11-10

See [bilingual release notes / notas bilingües](release-notes-v1.0.4.md).

- Embedded SearXNG `web_search` provider with a managed loopback proxy.
- Tool-name bridge for the free model lane (`shell` → `pwsh`) through the opencode2api gateway.
- Research policy: `web_search` first; the embedded browser opens for specific pages or interaction.
- DSH runtime `0.2.1-alpha.13` (ABI 149), published as the `runtime-0.2.1-alpha.13` pre-release.
- Release packaging repaired after the Phoenix retirement: opencode2api kept, vendor pnpm pinned to the vendor version, retired gateway entries rejected.
- Windows x64 NSIS setup and portable packages with blockmap and `latest.yml`.

## 1.0.3 — Stable / Estable — 2026-11-07

See [bilingual release notes / notas bilingües](release-notes-v1.0.3.md).

- Upgraded opencode2api to v1.4.7 with native tool calling in free tier, ghost tool cleanup, title protection, and WARP Retry-After backoff.
- Integrated adaptive gateway resolution with automatic port detection (8080/8088) and robust headless supervisor lifecycle management.
- Transparent fallback model rotation on 429 quota exhaustion with model preservation and per-retry session refresh.
- Packaged and mounted `dsh-our-free-model` v2.7.3.
- Windows x64 NSIS setup and portable packages built and verified.

## 1.0.2 — Stable / Estable — 2026-10-23

See [bilingual release notes / notas bilingües](release-notes-v1.0.2.md).

- Phoenix selector now exposes only concrete routes that return a live OpenAI
  tool call (`tool_choice: required`, declared function). Text-only and
  unavailable routes stay out of the selector; the runtime refresher re-verifies
  each route on every refresh.
- Phoenix allowlist: 25 IDs (`auto` plus 24 routes). Removed routes that
  returned 404/400/402 or answered without tool calls. Added six Free.ai routes
  and three Kilo routes that passed tool calling. Dynamic Kilo routers
  (`kilo-auto/*`, `openrouter/free`) and Nemotron remain excluded.
- Selector label for Auto is `Phoenix auto`.
- Rebuilt the pinned FreeLLMpool 0.13.0 gateway with the new allowlist.
- DSH `0.2.1-alpha.12` runtime and first-launch download policy unchanged.

## 1.0.1 — Stable / Estable — 2026-10-21

See [bilingual release notes / notas bilingües](release-notes-v1.0.1.md).

- Replaced deprecated OpenCode2API gateway with bundled Phoenix gateway
  (FreeLLMpool 0.13.0) due to upstream endpoint instability, broken public proxy
  rotation, rate limits, and unexpected API disruptions.
- Fixed loopback HTTP 431 (`Request Header Fields Too Large`) white screen on
  startup by cleaning up stale `dsh-auth-*` cookies on `127.0.0.1` and passing
  `--max-http-header-size=65536` to the DSH web process via `NODE_OPTIONS`.
- Added **Auto Phoenix** and strict concrete model selection. Explicit model
  failures never switch models; Auto may retry eligible free routes only before
  streaming starts and never changes route after the first response byte.
- Added reviewed per-model context-window metadata; Auto and dynamic aliases
  receive a conservative app-side cap when no live gateway context is declared.
  Provider-specific route limits can be lower; see bilingual v1.0.1 notes.
- Kept exact Phoenix routes configured while failed health probes hide selector
  choices, preserving pinned-turn continuation, context and reasoning metadata.
  Auto compaction now fits its 32K cap and failover retains complete prepared
  history and tool results. / Se conserva el registro de rutas Phoenix aunque
  una sonda las oculte, con continuidad del turno fijado, contexto y effort.
  Auto compacta dentro de 32K y el failover conserva el historial preparado y
  los resultados de herramientas completos.
- Removed OpenCode2API binaries, runtime dependencies, adapters, staging and
  startup paths. Does not need `C:\LocalAI`, external Python, a separate
  FreeLLMpool install, or a pre-existing gateway service.
- DSH `0.2.1-alpha.12` remains a separate first-launch runtime download.
- Published release: verified NSIS setup and portable packages built for
  Windows x64 with verified clean installation.

## 1.0.0 — Stable / Estable — 2026-10-19

See [bilingual release notes / notas bilingües](release-notes-v1.0.0.md).

- Egress proxy rotation: direct is always tried first; on a non-2xx the gateway
  advances to a strict-TLS-verified public SOCKS5 proxy. Opt out with
  FREECODE_DISABLE_PROXY_ROTATION=1.
- No fixed ports: every local listener skips a port already in use.
- DeepSeek API-key first-run prompt is skipped on the FreeCode desktop.
- Selector spinner while free models load (seconds to ~2 minutes); effort starts
  at the model default; zen-lane capabilities win.
- Tor, the TOR pill, Gentle AI and Engram removed; "Pool" menu renamed "Harness".
- DSH runtime 0.2.1-alpha.11 built from the cleaned patch stack (no reverts).
- opencode2api Go gateway v1.4.1.

## 0.9.8 — Local candidate / Candidata local — 2026-10-17

See [bilingual release notes / notas bilingües](release-notes-v0.9.8.md).

- The Tor pool is removed from the GUI and the packaged runtime. The
  gateway runs direct only.
- opencode2api (Go) is updated to v1.4.1; FreeCode patches are preserved.
- Clear message when no free model is available (Zen 403/429 is temporary).

## 0.9.6 — Verified / Verificada — 2026-10-16

See [bilingual release notes / notas bilingües](release-notes-v0.9.6.md).

- Windows background trees now use a verified GUI-subsystem headless-host,
  private desktops, suspended-process Job attachment and a bounded Job-scoped
  watchdog. Explicit GUI gestures use an authenticated Electron broker. /
  Contención de procesos de fondo con escritorio privado, Job antes de ejecutar,
  watchdog limitado al Job y broker autenticado para acciones GUI explícitas.
- Hardened renderer navigation/IPC, coalesced catalog refresh requests, fixed
  Tor status fan-out, and preserved large adapter requests/complete retry
  responses. / Navegación/IPC endurecidos, refrescos de catálogo unificados,
  estado Tor actualizado y requests/respuestas íntegros en el adaptador antiguo.
- Pins separate DSH `0.2.1-alpha.9` with GUI-broker compatibility; mandatory
  native adversarial and public clean-cache gates cannot be substituted by a
  local preload. / Runtime alpha9 separado compatible con broker GUI; los gates
  nativos adversarios y de descarga pública limpia no se reemplazan por precarga.
- Final Windows x64 setup, portable and updater metadata are verified; no older
  tag or desktop asset is overwritten. / Setup, portable y metadatos finales
  verificados; no se reemplazan tags ni assets desktop anteriores.

## 0.9.5 — Published — 2026-10-16

See the [bilingual v0.9.5 release notes](release-notes-v0.9.5.md). The release
continues to target Windows x64 and keeps the DSH alpha8 runtime as an immutable,
separate asset in v0.9.4.

### Reliability / Confiabilidad

- Added a mandatory clean-cache first-run runtime proof (`first-run-runtime-download`). It starts
  with a newly empty profile/cache, downloads the exact public GitHub runtime
  through the production bootstrap/updater, validates SHA-256, archive layout,
  manifest and packaged Electron ABI, then starts the downloaded DSH CLI hidden.
  / Se agregó una prueba obligatoria al gate: parte de un perfil/caché vacíos,
  descarga el runtime público mediante el bootstrap/updater de producción,
  valida SHA-256, estructura, manifest y ABI empaquetada, y luego inicia el CLI
  DSH descargado en modo oculto.
- Fixed the Pool Status close button through a sender-owned preload IPC route;
  it now closes only its overlay, never the main app. Regression tests cover
  ownership and rejection cases. / El botón de Estado del pool usa un IPC
  preload que valida el WebContents emisor y cierra solo su overlay, nunca la
  app principal; las pruebas cubren propiedad y rechazos.
- Added a permanent coder rule: mocks, static hashes, setup exit status and
  preloaded caches are not first-install evidence; hold publication until the
  public empty-cache smoke passes. / Se agregó una regla permanente: mocks,
  hashes estáticos, un setup exitoso o caché precargada no prueban una primera
  instalación; se bloquea la publicación hasta pasar el smoke público.

### Release assets / Artefactos

- Setup and portable binaries were built and statically verified; updater metadata
  was verified too. This
  release run did not install or launch the setup. Exact filenames, byte sizes
  and SHA-256 digests are in the bilingual v0.9.5 release notes. / Setup,
  portable y metadatos del updater se compilaron y verificaron estáticamente;
  esta vez no se instaló ni inició el setup. Los nombres, tamaños exactos y
  SHA-256 están en las notas bilingües v0.9.5.

## 0.9.4 — Published — 2026-10-16

See the [bilingual v0.9.4 release notes](release-notes-v0.9.4.md). v0.9.4 is
published for Windows x64; the public assets include setup, portable, updater
metadata and the exact DSH alpha8 runtime/checksum.

### Reliability / Confiabilidad

- Model updates now target the active DSH profile (`cordis.patch.yml`) with
  verified hot reload, rather than the legacy one-time import. Public free
  requests use the protocol-qualified v1.4.1 inference route. / Los modelos
  ahora actualizan el perfil activo y recargan sin reinicio; la ruta pública
  v1.4.1 usa el namespace de protocolo correcto.
- The release pins DSH `0.2.1-alpha.8`. Strict Host and Client builds pass
  independently; Hermes indexed access and Spanish dictionary contracts are
  enforced. Its separately published runtime archive has a verified SHA-256.
  / La release fija DSH `0.2.1-alpha.8`. Pasan los builds estrictos de Host y
  Client; los contratos de Hermes y del diccionario español están cubiertos.
  El runtime publicado por separado tiene SHA-256 verificado.

- Updated vendored opencode2api to v1.4.1 with persistent manual model choice,
  transient-probe recovery, and stable request/session identity contracts. The
  FreeCode direct-first then Tor-on-non-2xx policy remains covered by tests. /
  opencode2api vendorizado actualizado a v1.4.1, con selección manual
  persistente, recuperación ante sondeos transitorios e identidades estables
  de request/sesión. Los tests protegen la política Direct primero y Tor solo
  tras no-2xx.
- Model catalog startup now clears stale IDs before DSH reads settings; the
  selector exposes catalog-refresh progress (V094-37), and each model retains
  its own context/output limits and supported reasoning effort end to end
  (V094-39). / El
  selector muestra el progreso de carga del catálogo, y cada modelo conserva
  contexto, límite de salida y esfuerzo admitido de punta a punta.
- Model catalog startup clears stale IDs before DSH reads settings; Muse
  Spark probes use its 16-token minimum; upstream 400/401/403 responses no longer
  cool Direct/Tor proxy health (429, 5xx and transport failures still do). The
  v0.9.4 setup/portable alpha8 are now built and statically verified; alpha5–7
  desktop artifacts are superseded. /
  El catálogo ahora limpia IDs obsoletos antes de que DSH lea settings; los
  probes de Muse Spark usan el mínimo de 16 tokens; HTTP 400/401/403 upstream ya
  no enfría Direct/Tor (429, 5xx y fallos de transporte sí). Setup/portable
  alpha8 de v0.9.4 se compilaron y verificaron; los desktop alpha5–7 quedaron
  obsoletos.
- Tor ControlPort now authenticates with SAFECOOKIE; readiness requires
  bootstrap 100% and a usable SOCKS listener, with adaptive circuit timeouts. /
  El ControlPort Tor ahora se autentica con SAFECOOKIE; la disponibilidad
  requiere bootstrap al 100% y un listener SOCKS utilizable, con timeouts
  adaptativos de circuito.
- Tor early exits now keep bounded, redacted diagnostics instead of a misleading
  bootstrap-timeout message. Retries preserve the SOCKS endpoint, and local
  SOCKS recovery probes run every 10 seconds without external health traffic. /
  Las salidas tempranas de Tor conservan diagnósticos acotados y saneados en vez
  de un mensaje engañoso de timeout; los reintentos mantienen SOCKS y las pruebas
  locales de recuperación corren cada 10 segundos sin tráfico externo adicional.
- Tor's unavailable-state diagnosis found that the interactive NSIS smoke passed
  Chromium `--user-data-dir` but did not redirect Electron's `APPDATA`-based
  `userData`; it wrote a Tor config whose GeoIP paths pointed at a deleted test
  install. Smoke now isolates all profile/temp environment roots, and packaging
  verifies `tor.exe`, `geoip`, and `geoip6`. / El diagnóstico de Tor no disponible
  encontró que el smoke NSIS pasaba `--user-data-dir` de Chromium, pero no
  redirigía el `userData` de Electron basado en `APPDATA`; escribió un torrc con
  GeoIP bajo una instalación temporal eliminada. El smoke ahora aísla perfil y
  temporales, y el empaquetado verifica `tor.exe`, `geoip` y `geoip6`.

### Restored / Restaurado

- Gentle AI is back in the shipped Web selector as an explicit opt-in mode;
  Standard remains the default. / Gentle AI vuelve al selector Web incluido
  como modo optativo explícito; Standard sigue siendo el predeterminado.
- Replaced the incorrect generic wash with 13 original Hermes-style animated
  patterns, including moving ASCII weather/stars. The current pattern remains
  fixed while streaming, motion accelerates while working, and a crossfade
  occurs only after completion/stop (V094-38). Production-bundle Chromium screenshots
  verify normal/reduced motion, pattern changes, visible glyph movement, resize,
  interaction and cleanup. / Se reemplazó el gradiente equivocado por 13 fondos
  animados originales inspirados en Hermes, con clima/estrellas ASCII en
  movimiento. El patrón se conserva durante el stream, la animación se acelera
  mientras trabaja y solo cambia al terminar/detener. Capturas Chromium del
  bundle real verifican ambos modos, glifos, resize, interacción y limpieza.

- At publication, v0.9.4 setup and portable binaries were built and statically
  verified; the user installed the setup and confirmed it works. KI-011 (the
  pool-status close button) was later fixed in v0.9.5. Original hashes remain
  in `release-notes-v0.9.4.md`. / Al publicarse v0.9.4, setup y portable se
  compilaron y verificaron estáticamente; el usuario instaló el setup y confirmó
  que funciona. KI-011 (cierre de estado del pool) se corrigió en v0.9.5. Sus
  hashes originales permanecen en `release-notes-v0.9.4.md`.

## 0.9.3 — 2026-10-12

See the [bilingual v0.9.3 release notes](release-notes-v0.9.3.md).
Published for Windows x64 with NSIS setup and portable packages. The user
confirmed the installed setup works; the portable executable was not separately
installation-tested. The setup is ~178.5 MB; the portable executable is ~178.2 MB
(~169.9 MiB). The DSH runtime remains a separately pinned asset in the v0.9.2
release.

### Reliability / Confiabilidad

- Raw and Zstandard session logs with a semantically invalid tail now expose
  only the validated prefix and bounded recovery diagnostics. The original
  bytes are preserved and write-open is refused. / Los logs de sesión raw y
  Zstandard con una cola semánticamente inválida exponen solo el prefijo
  validado y un diagnóstico acotado. Se preservan los bytes originales y se
  rechaza abrir para escritura.
- Malformed streamed tool-call identities are rejected before the agent can
  persist an incomplete assistant/tool lifecycle. / Las identidades
  incompletas de llamadas a herramientas se rechazan antes de persistir un
  ciclo assistant/tool inválido.

### Fixed / Corregido

- Unknown installed-runtime versions no longer advertise false updates; the
  update surface stays circular, network checks are bounded, and archive
  extraction no longer blocks Electron's main thread. / Una versión instalada
  desconocida ya no anuncia updates falsos; el indicador sigue siendo
  circular, las consultas de red tienen límite y la extracción no bloquea el
  hilo principal de Electron.
- Native ABI verification now rejects load failures for applicable host
  addons while explicitly skipping foreign-target prebuilds. / La
  verificación de ABI rechaza fallos de carga para addons del host y omite
  explícitamente los prebuilds de otros targets.

### Verification / Verificación

- Focused regression suites, shell preflight, shell build and Windows setup/
  portable packaging passed. The full vendor composite build still reports
  unrelated existing TypeScript errors in `packages/llm/llm`. The user confirmed
  the installed setup works; portable was built but not installation-tested.
  Source range: `v0.9.2..v0.9.3`. / Pasaron las suites focalizadas, el preflight
  y build del shell y el empaquetado setup/portable. El build compuesto del
  vendor sigue mostrando errores TypeScript preexistentes y ajenos en
  `packages/llm/llm`. El usuario confirmó que el setup instalado funciona; el
  portable se compiló pero no se probó con instalación. Rango: `v0.9.2..v0.9.3`.

## 0.9.2 — 2026-10-12

See the [bilingual v0.9.2 release notes](release-notes-v0.9.2.md).

### Added / Agregado

- A first launch without a valid per-user cache downloads the pinned DSH
  `0.2.1-alpha.2` runtime, validates its SHA-256 and Electron ABI, and reuses
  the runtime offline on later starts. The runtime is a separate release asset
  rather than part of the desktop installer. / En un primer inicio sin caché
  válida por usuario se descarga el runtime DSH `0.2.1-alpha.2` a datos del
  usuario, se validan su SHA-256 y la ABI de Electron y luego se reutiliza sin
  conexión. El runtime se distribuye por separado del instalador.

### Improved / Mejorado

- Setup and portable packages are about 178 MB each, down from about 304 MB in
  0.9.1. A machine without a cached runtime needs an internet connection on
  first launch to download the 421.6 MB DSH runtime. / Los paquetes setup y
  portable pesan unos 178 MB cada uno, frente a unos 304 MB en 0.9.1. Si no
  hay runtime en caché, el primer inicio requiere internet para descargar los
  421,6 MB del runtime DSH.
- Update checks no longer offer an older DSH runtime as an upgrade, and the
  update indicator renders as a circle. / El chequeo ya no ofrece como
  actualización un runtime DSH más viejo y el indicador de actualización es
  circular.

### Fixed / Corregido

- Prevented native Win32-created PowerShell (`pwsh`) children from briefly
  showing console windows and stealing focus; regression tests cover both
  ordinary and restricted-token process creation paths. / Se evita que los
  procesos PowerShell hijos creados por Win32 muestren ventanas de consola y
  roben el foco; hay tests para ambas rutas de creación.

### Verification / Verificación

- Source range: `v0.9.1..v0.9.2`. Verified with the shell Vitest suite,
  `pnpm --dir apps/shell typecheck`, and `pnpm --dir apps/shell package`.
  / Rango: `v0.9.1..v0.9.2`. Verificado con Vitest del shell, el chequeo de
  tipos y el empaquetado de `apps/shell`.

## 0.9.1 — 2026-10-08

### Changed / Cambiado

- **opencode2api v1.3.2 → v1.3.5** — vendored source refreshed (16 commits:
  phantom `tool_use` demotion, agent-shaped free-tier bodies, prompt-cache
  affinity knobs, configurable reasoning effort, SystemOne models endpoint);
  all four platform binaries rebuilt from source. / Fuente actualizada y
  los cuatro binarios reconstruidos desde el vendor.
- **Direct-first Tor failover** — the anonymous lane always starts on
  `direct`; any non-2xx advances to Tor inside the same gateway request,
  and a 401/403/429/5xx cools the sick proxy until recovery. Local vendor
  tweak documented in `vendor/opencode2api/internal/gateway/pool.go`
  (re-apply after every upstream refresh). / El lane anónimo siempre
  arranca por directo; cualquier no-2xx pasa a Tor en el mismo request.
- **Strict 200-only selector** — `deepseek-free` syncs only probed
  responders; with zero responders the list is erased instead of keeping
  stale models, and bounded refresh retries repopulate it on recovery. /
  El selector solo muestra modelos que responden 200.
- **License honesty** — upstream declares no license (no LICENSE file in
  v1.3.5); `NOTICE` and `runtime-deps.json` no longer claim MIT. /
  Se corrigió la atribución de licencia a su estado real.

### Fixed / Corregido

- Tor overlay fully localized (ES/EN/ZH) with initial status snapshot,
  rotate cooldown/feedback and HTML escaping; Tor status + rotate in the
  tray and Pool menu; pool worker slider disabled (automatic routing);
  neutral Spanish register; translated startup watchdog. / Overlay Tor
  traducido con estado inicial, cooldown y escape; Tor en tray y menú.
- Installer sanitizes a stale drive-relative InstallLocation (e.g. `D:dir`)
  back to the default (`%LOCALAPPDATA%\Programs\@freecodeshell`); without
  it the silent install landed nowhere with exit code 0. The beforePack
  patch inserts the check into installSection.nsh
  (`patchInstDirSanitize`); absolute /D paths are preserved. /
  El instalador corrige un InstallLocation relativo obsoleto al default;
  sin esto la instalación silenciosa no escribía nada con exit 0.
- No more ~1s console flash when a persistent terminal session closes:
  node-pty's ConPTY cleanup agent is forked hidden with piped stdio
  (new `160-*` upstream patch extending the vendored node-pty patch).
  The previous conceal fix had been lost from the repo, so repackaged
  0.9.x builds regressed to pristine node-pty. / Sin más flash de
  consola al cerrar terminales persistentes.
- Model-issued `Start-Process` no longer flashes a console: one-shot pwsh
  commands default grandchildren to `WindowStyle Hidden` (new `161-*`
  patch on the pwsh-local preamble; explicit `-WindowStyle` still wins).
  / `Start-Process` del modelo ya no abre ventanas.
- Effort/thinking selector for every advertised thinking model: the
  refresher reads the gateway `reasoning` metadata and offers generic
  off/low/high where advertised (verified live: current responders
  answer 200 with `reasoning_effort` honored); unknown models stay
  conservative. / Selector de esfuerzo para todos los modelos con
  thinking anunciado.
- Pool overlay rebuilt around Tor: fleet-era pool controls removed; a
  persistent DIRECT/TOR route pill plus an always-visible green-glow
  Tor on/off button, rotate with cooldown, and live details. New
  `tor:start`/`tor:stop` IPC; stopping only drops the failover leg. /
  Overlay centrado en Tor con indicador e interruptor siempre visible.
- Tor pill at the composer leading seat (new `162-*` patch): green-glow
  TOR indicator with click-to-toggle, hidden without the shell bridge. /
  Pill Tor al inicio de la barra del composer.
- Standard preset is now always the default (explicit opt-in to Gentle
  AI); stored selections untouched. / Estándar por defecto siempre.
- Harness view bounds re-sync on display-metrics changes (multi-monitor
  moves, DPI switches) so web content is never clipped by stale bounds. /
  Re-sincronía de bounds ante cambios de display.

## 0.9.0 — 2026-10-01

### Added / Agregado

- **Bundled single-instance Tor** — `resources/freecode/tor/` ships `tor.exe`,
  `geoip`, `geoip6` with a hardened fast-node `torrc` (`FastFirstHopPK`,
  `CircuitBuildTimeout 5`, `NumEntryGuards 3`, EU exit preference,
  `IsolateSOCKSAuth`). One daemon managed by the shell (SOCKS `127.0.0.1:9050`,
  control `127.0.0.1:9051`), replacing the Cloudflare WARP dependency. /
  **Tor único empaquetado** — `tor.exe` + `geoip`/`geoip6` con `torrc`
  endurecido; un solo daemon gestionado por el shell que reemplaza la
  dependencia de Cloudflare WARP.
- **Tor resilience IPC + overlay UI** — `tor:status` / `tor:rotate` channels,
  preload `window.freecode.tor`, and a "Resiliencia Tor" block in the status
  overlay with a `NEWNYM` button to rotate the circuit on demand. / IPC de
  resiliencia Tor + bloque en el overlay con botón `NEWNYM`.
- **Tor failover for opencode2api** — The gateway is launched with
  `proxies: ['direct', 'socks5://127.0.0.1:9050']`, started before the runtime
  and stopped on `before-quit`, so model traffic can fail over through Tor when
  direct egress is blocked. / **Failover Tor para opencode2api** — el gateway
  se lanza con los proxies direct+SOCKS; el tráfico de modelos puede fallar vía
  Tor cuando el egress directo está bloqueado.

### Changed / Cambiado

- **Single model lane (duplicates gone)** — The `opencode-free` duplicate lane
  (same opencode2api gateway as `deepseek-free`) is consolidated into one
  `deepseek-free` provider labeled *OpenCode Free*; every model appears exactly
  once in the selector. Legacy labels (`FreeLLMPool`, `DeepSeek Free (pool)`)
  migrate automatically and a default still pointing at `opencode-free` moves
  to `deepseek-free` keeping the same model id when served. /
  **Lane único de modelos** — el lane duplicado `opencode-free` se consolidó en
  `deepseek-free` (*OpenCode Free*); cada modelo aparece una sola vez.
- **Seeder preserves user model choice** — Boot no longer clobbers a
  user-selected `agent-default-model`; it only falls back when the default is
  missing, points at a removed route, or its model vanished. Custom user
  providers are untouched. / **El seeder respeta el modelo elegido** — el
  arranque ya no sobreescribe el `agent-default-model` del usuario.
- **opencode2api upstream confirmed** — Correct upstream is
  `jasonxu114514/opencode2api` (binary flags `-config`, `-listen`,
  `-web-listen`); `NOTICE` and contract tests updated. / Upstream correcto:
  `jasonxu114514/opencode2api`.
- **Dead-code cleanup** — Removed `warfleet.ts`, `torfleet.ts` and their IPC,
  dead `warp.auto.*` i18n keys (ES/EN/ZH), unused runtime config fields
  (`pythonPath`, `lbAuthHeader`, `onAllWorkersRateLimited`) and stale
  freellmpool comments. / **Limpieza de código muerto** — sin `warfleet`/
  `torfleet`, sin claves i18n WARP, sin campos runtime muertos.
- **Version 0.9.0** — Bumped in both `package.json` files; locale and release
  contract tests aligned. / Versión 0.9.0 en ambos `package.json`.

### Platform support / Plataformas

- Tested: Windows 10/11 x64 ONLY (clean install, `harness ready`, Tor
  listening, single lane, shutdown). / Probado: solo Windows 10/11 x64.
- NOT tested, NOT supported: Windows ARM64, Linux, macOS. No artifacts
  published. / NO probado, NO soportado: Windows ARM64, Linux, macOS. Sin
  artefactos publicados.

## 0.8.0 — 2026-09-27

### Added / Agregado

- **Gentle AI integrated mode** — Selectable `gentle-ai` agent preset that
  reuses IPC, MCP, ModelCatalog, permissions, sandbox, and plan-mode. Binary
  resolved from bundled `resources/gentle-ai/gentle-ai.exe` with PATH fallback;
  cached and null-safe. / Preset de agente `gentle-ai` seleccionable que
  reutiliza IPC, MCP, ModelCatalog, permisos, sandbox y plan-mode. Binario
  resuelto desde bundle con fallback a PATH.
- **Engram as third managed MCP row** — On by default. Provides persistent
  memory and knowledge storage across sessions. Replaces Serena in the managed
  catalog. / Engram como tercera fila MCP administrada, activa por defecto.
  Provee memoria y almacenamiento de conocimiento persistentes.
- **Bounded gentle-ai IPC** — `gentle-ai:status`, `gentle-ai:doctor`,
  `gentle-ai:run` channels with Zod contract exposed as
  `window.freecode.gentleAi` in the renderer preload. / IPC `gentle-ai:*`
  acotado con contrato Zod expuesto al renderer.
- **RDD v2 enforced** — `status → START → next_transition` verbatim transition
  enforcement in the harness. Gentle AI owns `.atl/skill-registry.md`. / RDD v2
  con transiciones literales impuestas.
- **Spanish locale** — Real `es` dictionaries via `141-*` patch (30 files,
  ~1000 keys). The language selector now renders Spanish correctly in the web UI.
  / Diccionarios `es` reales vía parche `141-*`. El selector renderiza español
  correctamente.

### Changed / Cambiado

- **freellmpool removed** — The harness now relies solely on `opencode2api`
  (OpenCode No-Auth) as the free model gateway. No Python dependency, no
  `freellmpool` process, no `startFreellmpoolProxy` import. `lbUrl` references
  replaced with `opencodeUrl` throughout `index.ts` and `runtime.ts`. /
  **freellmpool eliminado** — El harness depende ahora únicamente de
  `opencode2api`. Sin Python, sin proceso `freellmpool`.
- **Serena removed from managed catalog** — Serena is no longer a managed MCP
  entry. User-owned `servers.json` rows are preserved. Engram is the new managed
  semantic/memory surface. / **Serena eliminada del catálogo administrado** —
  Engram es la nueva superficie de memoria semántica.
- **Version 0.8.0** — Bumped in `package.json` and `apps/shell/package.json`;
  version gates, locale contract and release contract aligned. / Versión 0.8.0
  en ambos `package.json` y gates de versión alineados.
- **Installer size** — ~286 MB (down from ~300 MB in 0.7.0); freellmpool
  elimination removes Python dependency weight. / ~286 MB (antes ~300 MB).

### Platform support / Plataformas

- Tested: Windows 10/11 x64 ONLY. / Probado: solo Windows 10/11 x64.
- NOT tested, NOT supported: Windows ARM64, Linux, macOS. No artifacts
  published. / NO probado, NO soportado: Windows ARM64, Linux, macOS. Sin
  artefactos publicados.

## 0.7.0 — 2026-09-23

### Added / Agregado

- **OpenCode No-Auth lane** — Second model lane (`opencode-free`) served by
  the vendored opencode2api v1.3.2 gateway: anonymous free models in the
  selector, no keys, no login. / Segundo lane de modelos (`opencode-free`)
  servido por el gateway opencode2api v1.3.2 incluido: modelos gratuitos
  anónimos en el selector, sin keys ni login.
- **Strict 200-only model exposure** — Every advertised anonymous model is
  probed with a real chat completion; only responders sync into settings,
  stale entries are erased on zero responders, and bounded retries recover
  the lane after quota recovery. / Cada modelo anunciado se prueba con un
  chat real; solo los que responden llegan a settings, con borrado estricto
  y reintentos acotados.
- **Popup backstop** — The harness view denies `window.open` and a managed
  window registry destroys any native window outside splash/main/overlay.
  / La vista del harness deniega `window.open` y un registry destruye
  cualquier ventana nativa fuera de splash/main/overlay.
- **MCP availability gating** — Servers whose command cannot spawn start
  disabled instead of burning the reconnect budget; the Serena launcher
  override requires both the launcher file and a uvx command. / Los
  servidores que no pueden ejecutarse arrancan deshabilitados; el override
  del launcher de Serena exige archivo y comando uvx.

### Changed / Cambiado

- **Slimmer installer** — The dsh runtime stage drops dev-only weight:
  setup 559 MB → ~300 MB, payload 2.2 GB → ~1 GB, same clean-install
  contract. / Stage más liviano: setup 559 MB → ~300 MB, payload
  2,2 GB → ~1 GB.
- **Hermetic shell suite** — 165/165 green: PATH-isolated resolver tests,
  injectable uvx vendored roots, pinned System32 `tar`, corrected spawn
  contract test. / Suite hermética en verde, 165/165.
- **MCP catalog honesty** — free-search stays disabled until its binary is
  vendored; RTK/Caveman remain optional PATH helpers. / free-search
  deshabilitado hasta empaquetar su binario; RTK/Caveman siguen opcionales
  por PATH.

### Fixed / Corregido

- **Native addon ABI gate** — Packaging refuses mismatched native ABIs
  before they can hang the boot (`harness supervisor gave up`). / El
  empaquetado rechaza ABIs nativas incompatibles antes de colgar el arranque.
- **msys tar misparse** — Harness extraction pins System32 bsdtar; a
  Git-for-Windows-first PATH broke native `D:\` paths as remote tapes
  (production + updater test). / Extracción pineada a bsdtar de System32.
- **`run-package-runtime.mjs` cwd bug** — The stage script now resolves
  from the repo root instead of the package cwd. / El script resuelve
  desde la raíz del repo.
- **Stale seeder label tests** — Aligned to the `FreeLLMPool` rename. /
  Tests alineados al rename `FreeLLMPool`.

### Platform support / Plataformas

- Tested: Windows 10/11 x64 ONLY. / Probado: solo Windows 10/11 x64.
- NOT tested, NOT supported: Windows ARM64, Linux, macOS. No artifacts
  published. / NO probado, NO soportado: Windows ARM64, Linux, macOS. Sin
  artefactos publicados.

## 0.6.0 — 2026-09-09

### Added / Agregado

- **OCR module** — Bundled Windows Tesseract provides bounded OCR for direct
  image attachments and `read_image` when the model is text-only. Vision models
  retain the image; missing/empty/timeout/oversized OCR is explicit. / Tesseract
  viene incluido en Windows para adjuntos directos y `read_image` cuando el
  modelo es text-only; los fallos de OCR son explícitos.

- **Embedded MCP configuration** — Serena and free-search are shipped as
  managed integrations, materialized on first boot, enabled by default, and
  independently toggleable under the user's `dsh-home`. `servers.json` and
  the managed Cordis patch preserve unrelated user rows. Serena activates the
  selected project explicitly; free-search does not open a browser to search.
  The Windows uvx bootstrap reuses or silently provisions its pinned runtime. /
  Serena y free-search vienen como integraciones administradas, activas por
  defecto y alternables desde `dsh-home`; se preservan las filas ajenas,
  Serena activa explícitamente el proyecto y free-search no abre navegador.
  El bootstrap de uvx de Windows reutiliza o instala silenciosamente su
  runtime fijado.

- **Thinking model support** — Reasoning policy recognizes non-DeepSeek
  thinking-capable models. MiMo-V2.5 is a binary on/off thinking contract:
  FreeCode sends `thinking.type` and never sends the unsupported
  `reasoning_effort` field. / La política reconoce modelos con thinking.
  MiMo-V2.5 conserva un contrato binario on/off: FreeCode envía
  `thinking.type` y nunca envía el campo no soportado `reasoning_effort`.

- **Upstream sync with modular overlays** — `vendor/deepseek-harness` remains a
  git subtree and FreeCode changes are replayable patches in
  `patches/upstream/`: dialog bridge, browser tool, shell optimizers, and
  branding. The ordered, idempotent applier runs after upstream fetch/pull and
  fails closed on partial application. / El vendor queda como subtree y las
  modificaciones de FreeCode viven en patches modulares, reaplicables después
  de cada actualización de upstream.

### Fixed / Corregido

- **Critical security fixes from code review (56 findings)**:
  - `before-quit`: re-entrancy guard + try/catch wrapper + all timers cleared
  - `process.env` whitelist: prevent leaking Electron/Node internals to child
    processes in the Harness supervisor and workers
  - IPC: Zod validation for `pool:restartWorker` and `torfleet:enable`
  - `model-refresher`: atomic write (tmp+rename) for settings.yaml
  - `pool.ts`: snapshot workerMap before async healthTick iteration
  - `pool.ts`: catch unhandled rejections on healthTick
  - `lb.ts`: periodic sweep of stale sticky sessions

- **Race condition fixes**:
  - `HarnessSupervisor`: generations, one pending spawn, stale-event rejection
    and full-tree shutdown prevent duplicate processes
  - worker pool: bounded respawn and stop/restart generation guards
  - `TorFleet onChange`: remove duplicate listener on toggle (memory leak fix)

- **Failed-installer regression fixed** — The v0.6.0 candidate had lost the
  Electron dialog bridge from the Win32 `directory-picker-native` bundle.
  Preflight, source markers, bundle hashes and the clean installer layout smoke
  now reject a bridge-free or truncated runtime and point users to the last
  known-good `v0.4.3`; an upgrade from 0.4.3 is not a release gate.

- **Updater hardening** — About reads `app.getVersion()`, update checks run at
  startup and every six hours, the update control is the same 34px circular
  Send button with a down arrow, and the tray reports downloading/installing
  status. The app refuses to call `quitAndInstall(true)` without an explicit
  successful `downloadUpdate()`.

### Changed / Cambiado

- **Gemini2API removed** — The provider, supervisor, Python resources, selector
  models, fallback and refresher are gone. Managed migration removes only the
  exact Gemini route and preserves unrelated providers and sessions. /
  **Gemini2API eliminado** — Se retiraron provider, supervisor, recursos
  Python, modelos, fallback y refresher; la migración conserva providers y
  sesiones ajenos.

- **Contract strengthening**:
  - `ChatMessage` schema: cross-validate `toolCalls` (assistant role only) and
    `toolResults` (tool role only) via Zod refinement
  - `FreeCodeApi`: added missing `pool.restartWorker` method to preload bridge
  - WorkerHandle documentation: documented sync requirement between
    opencode-adapter/types and shared-types

- **Manual release validation** — The Windows NSIS installer, Windows portable
  executable and Windows Harness runtime archive are built locally after the
  full test, contract, bundle, closure, real-MCP and fresh-install gates pass;
  no GitHub Actions release workflow is used. Linux/macOS are out of scope for
  0.6.0.

- **Cross-platform contract hardening** — Linux versioned shared libraries such
  as `libvips-cpp.so.8.18.3` are now recognized by the native-runtime contract,
  and the WSL packager repairs stale Windows/WSL Vite links before rebuilding.
  / Las librerías Linux versionadas ahora son reconocidas por el contrato y el
  packager WSL repara links Vite viejos entre Windows y WSL.

- **Graphify refresh** — Graphify `0.9.53` produced the reproducible structural
  `apps/shell` map (433 nodes, 749 edges, 20 communities); semantic extraction
  was not claimed without an LLM API key. / Se actualizó el mapa estructural
  reproducible con Graphify `0.9.53`.

## 0.4.0 — 2026-08-29

### Added / Agregado

- Integrated Caveman context compression as an optional toggle alongside RTK in
  Shell settings. Disabled by default; enables compression of eligible command
  output when the Caveman binary is installed separately. / Se integró la
  compresión de contexto Caveman como toggle opcional junto a RTK en la
  configuración del Shell. Deshabilitado por defecto; activa la compresión de
  salida de comandos compatibles cuando el binario de Caveman está instalado
  por separado.

### Fixed / Corregido

- Fixed application updater: the installer now launches correctly after download
  with explicit download control, and a tray notification appears during the
  update process. / Corregido el actualizador de la aplicación: el instalador
  ahora se ejecuta correctamente después de la descarga con control explícito,
  y aparece una notificación en la bandeja durante el proceso de actualización.

- Aligned the update indicator button with the Send button visual system,
  replacing the standalone circular control with a rectangular button showing
  the update arrow and text. / Se alineó el botón de indicador de actualización
  con el sistema visual del botón Enviar, reemplazando el control circular
  independiente con un botón rectangular que muestra la flecha y texto de
  actualización.

### Changed / Cambiado

- Spanish locale support verified and documented. / Se verificó y documentó el
  soporte del locale español.

## 0.3.2 — 2026-08-29

### Changed / Cambiado

- The desktop selector now keeps only the OpenCode Free pool and the optional
  `Gemini Web (local)` provider. The short-lived local Perplexity provider and
  its native bridge were removed after anonymous requests proved unreliable.
  / El selector de escritorio conserva sólo el pool OpenCode Free y el provider
  opcional `Gemini Web (local)`. Se retiraron el provider local de Perplexity y
  su bridge nativo porque las solicitudes anónimas resultaron poco confiables.
- Existing settings migrate away the app-managed `perplexity-free` entry while
  preserving separately named user providers. / La configuración existente
  elimina la entrada `perplexity-free` administrada por la aplicación y conserva
  los providers del usuario con otro nombre.

### Build and operations / Build y operaciones

- The runtime package contains only the Gemini Web2API optional bridge; release
  packaging remains manual and no GitHub Actions workflow was added. / El
  runtime empaquetado contiene sólo el bridge opcional Gemini Web2API; el
  packaging de releases sigue siendo manual y no se agregó ningún workflow de
  GitHub Actions.

## 0.3.1 — 2026-08-28

### Added / Agregado

- Added the optional `Gemini Web (local)` provider backed by the pinned MIT-licensed `gemini-web2api` project. FreeCode seeds its OpenAI-compatible route, refreshes its model catalog, and starts the local bridge automatically when Python 3 is available; the OpenCode Free route remains the default. / Se agregó el provider opcional `Gemini Web (local)` basado en el proyecto MIT `gemini-web2api`. FreeCode siembra su ruta compatible con OpenAI, actualiza su catálogo de modelos y arranca automáticamente el puente local cuando Python 3 está disponible; OpenCode Free sigue siendo la ruta predeterminada.
- Added the optional `Perplexity Free (local)` provider backed by the pinned MIT-licensed `Perplexity-AI-API` project. It is seeded after Gemini, refreshes from `/v1/models`, and remains visible without a Perplexity account for basic anonymous text use when its local bridge is running. / Se agregó el provider opcional `Perplexity Free (local)` basado en el proyecto MIT `Perplexity-AI-API`. Se siembra debajo de Gemini, se actualiza desde `/v1/models` y queda visible sin cuenta de Perplexity para texto anónimo básico cuando el puente local está ejecutándose.

### Build and operations / Build y operaciones

- The packaged runtime now includes the pinned Gemini Web2API source under `resources/freecode/gemini-web2api`; user configuration stays in the per-user data directory and is never overwritten after creation. / El runtime empaquetado ahora incluye el código fijado de Gemini Web2API en `resources/freecode/gemini-web2api`; la configuración del usuario queda en el directorio de datos por usuario y no se sobrescribe después de crearla.
- The packaged runtime also includes the pinned Perplexity bridge source under `resources/freecode/perplexity-api`; the current upstream Rust helper is Linux x86_64-oriented and is not auto-built by the Windows shell. / El runtime empaquetado también incluye el código fijado del puente Perplexity en `resources/freecode/perplexity-api`; el helper Rust upstream actual está orientado a Linux x86_64 y el shell de Windows no lo compila automáticamente.

### Verification / Verificación

- Added provider seeding, multi-provider model refresh, resource resolution, config-preservation, and local Python lifecycle coverage. / Se agregó cobertura de seeding del provider, refresh multi-provider, resolución de recursos, preservación de configuración y ciclo de vida Python local.
- Added selector-order and static-catalog coverage for the Gemini-then-Perplexity provider groups. / Se agregó cobertura del orden del selector y del catálogo estático para los grupos Gemini y luego Perplexity.

## 0.3.0 — 2026-08-25

### Fixed / Corregido

- Embedded Chromium failures are now visible in the browser tab and recorded in the per-user `logs/browser.log`; renderer exits, unresponsive states, rejected loads, and failed main-frame navigations no longer disappear silently. / Los fallos de Chromium embebido ahora son visibles en la pestaña del navegador y se registran en el `logs/browser.log` del usuario; las salidas del renderer, estados sin respuesta, cargas rechazadas y navegaciones principales fallidas ya no desaparecen silenciosamente.
- Conversation backgrounds keep a static gradient fallback when animation/compositing is unavailable, while preserving reduced-motion behavior. / Los fondos de conversación conservan un degradado estático cuando la animación/composición no está disponible y mantienen el comportamiento de movimiento reducido.

### Improvements / Mejoras

- The packaged Harness runtime now ships a core allowlist and keeps optional Claude/Codex providers external-only, reducing the Windows package payload while retaining required native modules (`sharp`, `koffi`, and `ripgrep`). / El runtime empaquetado del Harness ahora usa una allowlist del core y deja los providers opcionales Claude/Codex sólo como externos, reduciendo el payload de Windows y conservando los módulos nativos requeridos (`sharp`, `koffi` y `ripgrep`).
- Added an opt-in `caveman` spike without enabling it by default or introducing downloads/network behavior. / Se agregó un spike `caveman` opt-in sin activarlo por defecto ni introducir descargas o comportamiento de red.

### Build and operations / Build y operaciones

- Release gates now verify runtime closure, compiled conversation bundles, populated NSIS layouts, installed-runtime headless behavior, and the 0.2.4 → candidate upgrade path. / Los gates de release ahora verifican el cierre del runtime, los bundles compilados de conversación, los layouts NSIS poblados, el comportamiento headless del runtime instalado y el camino de actualización 0.2.4 → candidate.
- Installer extraction receives a longer cold-machine budget so slow but healthy extraction is not reported as a false failure. / La extracción del instalador recibe un presupuesto mayor en máquinas frías para no reportar como fallo falso una extracción lenta pero sana.

### Verification / Verificación

- Shell tests: 77 passed; contract tests: 22 passed and 12 skipped; conversation motion tests: 2 passed; runtime-closure tests: 3 passed; NSIS install/layout smoke and installed-runtime smoke: passed. / Tests del shell: 77 pasaron; contratos: 22 pasaron y 12 fueron omitidos; motion de conversación: 2 pasaron; runtime-closure: 3 pasaron; smoke NSIS de instalación/layout y smoke del runtime instalado: pasaron.

Source: `v0.2.9..HEAD`
Reviewed commands: `pnpm --filter @freecode/shell test`, `pnpm --filter @freecode/shell typecheck`, `pnpm test:contract`, `node --test scripts/runtime-closure.test.mjs`, `pnpm release:gate`
Omitted internal-only details: generated build output and test-only implementation details.

## 0.2.8 — 2026-08-24

### Fixed / Corregido

- Fixed the Windows NSIS upgrade regression that could leave `dsh/packages/` and `dsh/node_modules/` empty. Upgrades no longer invoke a stale previous uninstaller against the shared install directory; the shipped `resources/freecode` payload is cleared before the new payload is extracted. / Corregida la regresión de actualización NSIS en Windows que podía dejar vacíos `dsh/packages/` y `dsh/node_modules/`. Las actualizaciones ya no ejecutan un desinstalador anterior obsoleto contra la carpeta compartida; el payload `resources/freecode` se limpia antes de extraer el nuevo.
- Added an installer smoke gate that requires populated runtime directories and a regression contract that rejects unsupported NSIS cleanup hooks. / Se agregó un smoke gate del instalador que exige directorios de runtime poblados y un contrato de regresión que rechaza hooks NSIS de limpieza no soportados.
- Added a local 0.2.4 → 0.2.8 upgrade smoke: stale payload files must be removed while user data survives. / Se agregó un smoke local de actualización 0.2.4 → 0.2.8: los restos del payload viejo deben eliminarse y los datos del usuario deben sobrevivir.
- Increased the Windows Harness cold-start readiness budget to 90 seconds so first-run profile materialization is not killed as a false supervisor failure. / Se amplió a 90 segundos el presupuesto de readiness del Harness en Windows para que la materialización del perfil en el primer arranque no se mate como un falso fallo del supervisor.

### Build and operations / Build y operaciones

- Windows setup, portable, Linux AppImage, and Harness runtime artifacts are built locally and published manually. / Los artefactos Windows setup, portable, Linux AppImage y runtime del Harness se compilan localmente y se publican manualmente.

## 0.2.7 — 2026-08-24

### Added / Agregado

- Tor Fleet auto-activates when every worker in the pool is rate-limited. The LB tracks each worker's last outcome and fires once when all ready workers have a fresh 429 with no 2xx in between; the shell then enables Tor Fleet automatically and shows a native dialog warning that traffic now routes through Tor circuits with higher latency, with buttons to keep it enabled or disable. The alarm re-arms only after the pool recovers (some worker returns 2xx), and dismissed auto-prompts are suppressed for 10 min so a sustained storm does not nag on every request. Manual toggle in the Pool overlay stays as-is. / Tor Fleet se auto-activa cuando todos los workers del pool están rate-limited. El LB rastrea el último resultado de cada worker y dispara una vez cuando todos los workers ready tienen un 429 fresco sin ningún 2xx en el medio; el shell entonces habilita Tor Fleet automáticamente y muestra un diálogo nativo avisando que el tráfico ahora pasa por circuitos Tor con más latencia, con botones para mantenerlo activo o desactivar. La alarma se re-arma solo cuando el pool se recupera (algún worker devuelve 2xx), y los auto-prompts dismisseados quedan suprimidos por 10 min para que una tormenta sostenida no moleste en cada request. El toggle manual en el overlay del Pool queda igual.

### Fixed / Corregido

- Tor Fleet port allocation now scans upward from the preferred base instead of silently skipping busy ports. When DeepSeek Harness, Hermes, or a stale Tor instance held one of the canonical bases (9150/9251), a fleet instance was dropped with no visible warning; the fleet now lands on the next free port. Mirrors Hermes' `alloc_ports.py::_alloc`. / La asignación de puertos de Tor Fleet ahora escanea hacia arriba desde la base preferida en vez de saltear en silencio los puertos ocupados. Cuando DeepSeek Harness, Hermes o una instancia Tor obsoleta ocupaban una de las bases canónicas (9150/9251), una instancia del fleet se descartaba sin aviso visible; ahora aterriza en el siguiente puerto libre. Espeja `alloc_ports.py::_alloc` de Hermes.

### Also includes v0.2.6 fix / Incluye también el fix de v0.2.6

- Startup preflight retries up to six times with a one-second delay before failing, so the auto-update settling window (NSIS extraction not yet visible to `readdirSync`) is no longer treated as a broken install. / El preflight de arranque reintenta hasta seis veces con un segundo de delay antes de fallar, así la ventana de asentamiento del auto-update (extracción NSIS aún no visible para `readdirSync`) ya no se trata como install roto.

### Build and operations / Build y operaciones

- Windows setup, portable, Linux AppImage, and Harness runtime artifacts were built locally and are published manually. / Los artefactos Windows setup, portable, Linux AppImage y runtime del Harness se compilaron localmente y se publican manualmente.

Source: `v0.2.6..HEAD`

## 0.2.6 — 2026-08-24

### Fixed / Corregido

- Startup preflight no longer kills the app during the auto-update settling window. It ran a single synchronous layout check ~30-100ms after launch and exited on any incompleteness; during an auto-update, `electron-updater` relaunches the app in the window where the NSIS setup has only just finished extracting 600+ `node_modules` directories, and Windows disk buffering / indexing / antivirus can make a freshly written directory read as briefly empty — a false positive that killed the app 98ms after relaunch. The preflight now retries up to six times with a one-second delay; a genuinely broken install stays empty across every attempt and still fails with the same dialog, so retries cost seconds, not correctness. / El preflight de arranque ya no mata la app durante la ventana de asentamiento del auto-update. Corría un único chequeo síncrono ~30-100ms tras el arranque y salía ante cualquier incompletitud; durante un auto-update, `electron-updater` relanza la app en el instante donde el setup NSIS recién terminó de extraer 600+ directorios de `node_modules`, y el buffering de disco / indexado / antivirus de Windows pueden hacer que un directorio recién escrito se lea como vacío por un instante — un falso positivo que mataba la app 98ms tras el relanzamiento. El preflight ahora reintenta hasta seis veces con un segundo de delay; un install genuinamente roto queda vacío en todos los intentos y falla igual con el mismo diálogo, así los reintentos cuestan segundos, no correctness.

### Build and operations / Build y operaciones

- Windows setup, portable, Linux AppImage, and Harness runtime artifacts were built locally and are published manually. / Los artefactos Windows setup, portable, Linux AppImage y runtime del Harness se compilaron localmente y se publican manualmente.

Source: `v0.2.5..HEAD`

## 0.2.5 — 2026-08-24

### Fixed / Corregido

- Bounded pre-stream retry across workers when the load balancer sees a 429/5xx before downstream headers are sent. The LB now fans out to up to three distinct workers (each a different opencode2api exit rotation), buffers the request body once for replay, and preserves the streaming invariant: once `res.writeHead` runs and the pipe starts, no retry ever fires. 429 responses do not park the worker (retry rotates exit naturally); 5xx / connect failures park the worker ~8s to steer new requests around it. Sticky sessions survive: the sticky map is committed to the worker that actually served, not the one that failed. / Retry acotado pre-stream entre workers cuando el load balancer ve 429/5xx antes de mandar headers al cliente. El LB ahora prueba hasta tres workers distintos (cada uno = rotación de exit distinta de opencode2api), bufferea el body del request una vez para poder reintentar, y preserva el invariante de streaming: una vez que corre `res.writeHead` y arranca el pipe, nunca reintenta. Las 429 no parkean el worker (el retry rota exit solo); 5xx / connect parkean el worker ~8s para desviar requests nuevos. Las sticky sessions sobreviven: el mapa sticky se commitea al worker que efectivamente sirvió, no al que falló.
- The harness webview now reflows around the embedded browser panel instead of being covered by it. The v0.2.2 attempt relied on finding the built-in webContents inside `contentView.children`, which is empty under Electron 30+; the fix composes the harness as an explicit `WebContentsView` child of `mainWindow.contentView`, so `setBounds` can shrink the harness viewport when the browser opens. / El webview del harness ahora se reacomoda alrededor del panel del navegador embebido en vez de quedar tapado. El intento de v0.2.2 dependía de encontrar el webContents built-in dentro de `contentView.children`, que queda vacío en Electron 30+; el fix compone el harness como `WebContentsView` explícito hijo de `mainWindow.contentView`, así `setBounds` puede achicar el viewport del harness cuando abre el navegador.
- Closing the main window with the X button now hides to the tray instead of destroying the window. Tray single-click, double-click, and the "Show" menu item all restore the same window with its state intact; if the window really died (Task Manager, hard quit) the tray recreates it from the harness URL. / Cerrar la ventana principal con la X ahora minimiza al tray en vez de destruir la ventana. El click, doble-click y el ítem "Mostrar" del tray restauran la misma ventana con su estado intacto; si la ventana efectivamente murió (Task Manager, quit forzado) el tray la recrea desde la URL del harness.
- Startup preflight verifies the harness runtime layout (`apps/cli/lib/bin.js`, `packages/`, `node_modules/`, dialog-bridge bundle, opencode2api worker) before spawning the supervisor. Missing paths surface an actionable error dialog with the specific missing file instead of the opaque "supervisor gave up" that appeared 30s later after five silent restarts. / Preflight de arranque verifica el layout del runtime del harness (`apps/cli/lib/bin.js`, `packages/`, `node_modules/`, bundle del dialog-bridge, worker de opencode2api) antes de spawnear el supervisor. Rutas faltantes ahora muestran un diálogo de error accionable con el archivo puntual en vez del opaco "supervisor se rindió" que aparecía 30s más tarde tras cinco reintentos silenciosos.
- The stuck-supervisor dialog now includes the last 800 characters of dsh stderr so the user can see why the runtime failed, not only that it failed. / El diálogo de supervisor colgado ahora incluye los últimos 800 caracteres del stderr de dsh así el usuario ve por qué falló el runtime, no solo que falló.

### Build and operations / Build y operaciones

- New pre-package gates refuse to build a broken installer: `verify-nsis-hooks` bans filesystem mutations inside NSIS `customInstall` (which runs AFTER extraction — the v0.2.4 install-crash root cause); `verify-vendor-bundles-fresh` hash-locks vendor `src/*.ts` against `lib/index.js` so an edit without rebuild fails the packaging script. A `smoke:nsis` script silently installs, verifies the runtime layout, then uninstalls. / Nuevos gates pre-package rechazan buildear un instalador roto: `verify-nsis-hooks` prohíbe mutaciones de filesystem dentro de `customInstall` de NSIS (que corre DESPUÉS de la extracción — causa raíz del install-crash de v0.2.4); `verify-vendor-bundles-fresh` hash-lockea `src/*.ts` del vendor contra `lib/index.js` así una edición sin rebuild falla el script de packaging. Un script `smoke:nsis` instala silenciosamente, verifica el layout del runtime, y desinstala.
- Windows setup, portable, Linux AppImage, and Harness runtime artifacts were built locally and are published manually. / Los artefactos Windows setup, portable, Linux AppImage y runtime del Harness se compilaron localmente y se publican manualmente.

Source: `v0.2.4..HEAD`

## 0.2.4 — 2026-08-24

### Fixed / Corregido

- The Win32 directory picker no longer crashes under packaged Electron. An Electron dialog bridge routes `dialog.showOpenDialog` through the shell's main process, bypassing the koffi NAPI incompatibility with `ELECTRON_RUN_AS_NODE`. The koffi worker remains the default for non-Electron hosts. / El directory picker Win32 ya no se cuelga en Electron empaquetado. Un bridge de diálogo Electron enruta `dialog.showOpenDialog` por el proceso principal del shell, evitando la incompatibilidad NAPI de koffi con `ELECTRON_RUN_AS_NODE`. El worker koffi sigue siendo el default para hosts sin Electron.

### Build and operations / Build y operaciones

- Windows setup, portable, Linux AppImage, and Harness runtime artifacts were built locally and are published manually. / Los artefactos Windows setup, portable, Linux AppImage y runtime del Harness se compilaron localmente y se publican manualmente.

Source: `v0.2.3..HEAD`

## 0.2.3 — 2026-08-23

### Fixed / Corregido

- The Win32 directory picker worker now sets `ELECTRON_RUN_AS_NODE=1` explicitly, preventing the child process from dying silently when the env variable is not inherited. The exit handler includes the exit code for diagnostics. / El worker del directory picker Win32 ahora fija `ELECTRON_RUN_AS_NODE=1` explícitamente, evitando que el proceso hijo muera silenciosamente. El handler de salida incluye el código de salida para diagnóstico.
- The NSIS installer now removes stale runtime files (`node_modules`, `packages`, `apps`) from the previous installation directory before extracting the new payload. User data in `%APPDATA%` is never touched. / El instalador NSIS ahora elimina archivos de runtime obsoletos de la instalación anterior antes de extraer la nueva. Los datos del usuario en `%APPDATA%` no se tocan.
- Installed (non-portable) builds write a version marker to `%APPDATA%`. Portable builds check this marker at startup and warn if a newer installed version exists. / Las builds instaladas escriben un marker de versión en `%APPDATA%`. Las builds portables verifican este marker al arrancar y avisan si hay una versión instalada más reciente.

### Build and operations / Build y operaciones

- Windows setup, portable, Linux AppImage, and Harness runtime artifacts were built locally and are published manually. / Los artefactos Windows setup, portable, Linux AppImage y runtime del Harness se compilaron localmente y se publican manualmente.
- Fixed `package-harness-update.mjs` tar failure on substituted drive letters (Windows tar interprets `X:` as a remote host). / Se corrigió el fallo de tar en `package-harness-update.mjs` con letras de unidad sustituidas (tar de Windows interpreta `X:` como host remoto).

Source: `v0.2.2..HEAD`

## 0.2.2 — 2026-08-23

### Fixed / Corregido

- Suppressed the misleading first-start degraded-catalog notification while Free workers and model probes warm up; the last known-good selection remains intact. / Se suprimió el aviso engañoso de catálogo degradado durante el calentamiento y se conserva la última selección válida.
- Serialized update checks, added semantic version comparison, and fixed the release preflight so the circular download indicator only appears for a real newer release. / Se serializaron los checks, se agregó comparación semántica y se corrigió el preflight para que la flecha circular aparezca sólo ante una release realmente nueva.
- Fixed the embedded Chromium toolbar: Enter and Go dispatch reliably, bare hosts become HTTPS, and the Harness viewport reflows instead of hiding text behind the browser panel. / Se corrigió la barra del Chromium embebido: Enter e Ir funcionan, los hosts simples pasan a HTTPS y el viewport se reacomoda sin tapar texto.
- Forced Windows PTY tool terminals through ConPTY while keeping normal child processes headless. / Los terminales PTY de herramientas en Windows usan ConPTY y los procesos hijos normales siguen siendo headless.

### Build and operations / Build y operaciones

- Windows setup, portable, and Harness runtime artifacts were built locally and are published manually; no GitHub Actions release workflow is used. / Los artefactos Windows setup, portable y runtime del Harness se compilaron localmente y se publican manualmente; no se usa workflow de release de GitHub Actions.

Source: `v0.2.1..0ee19cecb4`
Reviewed commands: `pnpm --filter @freecode/shell typecheck`, `pnpm --filter @freecode/shell test`, `pnpm test:contract`, `pnpm build:desktop`.

## 0.2.1 — 2026-08-23

### Fixed

- Se eliminó el aviso falso de `Pool opencode2api no disponible` durante el cierre normal de FreeCode; las transiciones reales del pool siguen notificándose.
- La configuración de RTK ahora es un toggle opcional y efectivo en tiempo real para Bash y PowerShell; si `rtk` no está instalado, la opción no rompe la ejecución.

### Build and operations

- Se reforzaron los contratos y tests del apagado, RTK y configuración del shell.
- La release y sus artefactos se publican manualmente para no consumir cuota gratuita de GitHub Actions.

## 0.1.8 — 2026-08-23

### Fixed

- Se restauró Español como opción persistente del selector y se reforzó la paridad de diccionarios `zh/en/es` con una prueba AST.
- Los tool calls mantienen las rutas de proceso headless; el selector de proyecto sigue siendo la única superficie GUI intencional.
- `network_error` ahora se clasifica como transporte transitorio y usa el retry policy existente, con backoff acotado y sin repetir herramientas parcialmente iniciadas.
- La interfaz web y los menús nativos mantienen el idioma elegido en español, inglés o chino; se eliminaron textos visibles residuales como `Deep diving`, `Full access` y `feedback`.
- El fondo animado de las conversaciones vuelve a renderizarse con CSS y respeta `prefers-reduced-motion`.

### Added

- Navegador Chromium embebido visible con perfil persistente, sesión reutilizable y herramienta `computer_use` para el Harness.
- Actualización desde dentro de la aplicación para el shell y para el runtime del Harness, con validación de digest y reemplazo atómico.

## 0.1.7 — 2026-08-22

### Fixed

- El vendored DeepSeek Harness se actualizó al upstream `0.1.1-rc.2` (`b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`); el runtime ahora registra ese commit en su manifest para que la comprobación de versión no dependa del historial del subtree.
- El actualizador de la aplicación prioriza un asset compatible del runtime (`deepseek-harness-runtime-<version>-<os>-<arch>.tar.gz`) y reemplaza atómicamente solo `dsh`; el shell, el pool opencode2api, Tor y los datos quedan intactos.
- El reemplazo del runtime valida la estructura del CLI y el digest SHA-256 publicado por GitHub cuando está disponible; ante un fallo conserva el runtime anterior.
- La actualización local del upstream recompila únicamente `package:runtime`; ya no reconstruye ni reemplaza el escritorio completo para actualizar el Harness.
- Las caídas del catálogo y del pool se distinguen en logs/notificaciones, con reintentos escalonados del catálogo y conservación de la última selección válida mientras se recupera.
- La política de razonamiento ahora es por modelo: solo los modelos DeepSeek publican `off/low/high/max`; el resto queda explícitamente sin razonamiento.
- Las instalaciones existentes migran `reasoning: high` y `agent-default-model.reasoningEffort` obsoletos, evitando que `x-preview-f` u otro modelo sin razonamiento falle con `UNSUPPORTED_REASONING_EFFORT`.
- El adaptador pi-ai ignora defaults de ruta heredados cuando el modelo seleccionado no declara razonamiento, pero conserva el rechazo de efforts explícitos incompatibles.
- El instalador NSIS ya incluye los overrides y parches efectivos de proceso y desinstalación; evita falsos positivos al detectar la aplicación y no aborta porque el desinstalador anterior devuelva un exit code no fatal.
- Las entradas de registro antiguas que apuntan a un desinstalador inexistente ya no dejan la instalación nueva trabajando indefinidamente.
- Se conserva el fallback nativo de extracción de electron-builder; se eliminó un parche frágil que podía dejar el script LogicLib sin un `${endIf}` balanceado.
- Los tool calls de Windows quedan headless en todas las rutas: subprocess común, runtime directo del SDK y helper `node-pty` de limpieza ConPTY. El `wscript` del selector es un helper GUI sin consola; se mantiene visible solo su diálogo interactivo de selección de carpeta.
- El pool público ya traduce cualquier modelo visible sin sufijo a su variante `-free` aunque el catálogo remoto falle al iniciar; evita mostrar un falso error de API key durante una caída transitoria de descubrimiento.
- El shell empaquetado ya no propaga `write EOF` desde pipes de consola cerrados y el runtime web hijo recibe `--no-open`; los tool calls y el arranque quedan headless sin abrir un navegador externo.

### Build and operations

- `electron-builder@25.1.8` resuelve la misma copia de `app-builder-lib` que compila el instalador; la configuración activa conecta `beforePack` y `nsis.include` explícitamente.
- `electron-winstaller` quedó habilitado en `allowBuilds`, permitiendo que `pnpm install` y el build local terminen.
- Se reconstruyeron localmente los artefactos NSIS y portable 0.1.7 con `--publish never`.
- Se ejecutó el setup silenciosamente con exit code `0` usando el destino citado; se verificaron ejecutable, `app.asar`, runtime con el fix, desinstalador, registro HKCU y shortcut del menú Inicio apuntando a la ruta correcta.
- Se verificaron 3 suites de headless tool processes (19 tests) y el typecheck/build completo del vendor.
- Se reconstruyeron localmente los cuatro binarios de `opencode2api`; el test de regresión del fallback público pasa.
- El empaquetado local deja en `apps/shell/release` el asset de actualización del Harness y su `.sha256`; ambos quedaron adjuntos manualmente a la release remota `v0.1.7` junto con los instaladores, sin ejecutar workflows.

### Release status

- La release remota `v0.1.7` fue actualizada manualmente con los artefactos Windows y el runtime del Harness; no se ejecutó ningún workflow de GitHub.

Source: commit `de540d714e` audited on 2026-08-22 (no tag range; includes the vendored Harness update and the product/runtime fixes described above).
Reviewed commands: upstream `0.1.1-rc.2` build, vendored effort/headless tests (133), `pnpm package:runtime`, `pnpm --filter @freecode/shell typecheck`, `pnpm --filter @freecode/shell test -- --run` (8 files / 33 tests), `pnpm --filter @freecode/opencode-adapter test -- --run` (10 tests), local Electron setup/portable packaging, Harness tar/digest verification, and GitHub Release asset verification. Assets were uploaded manually; no GitHub workflow was used.
