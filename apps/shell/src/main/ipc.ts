import { ipcMain, BrowserWindow, shell, type IpcMainInvokeEvent, type WebContents } from 'electron';
import {
  IpcChannels,
  IpcPayloads,
  ModelCatalogSchema,
  ModelCatalogRefreshStateSchema,
  WorkerHandleSchema,
  type ModelCatalog,
} from '@freecode/shared-types';
import { ShellRuntime } from './runtime.js';
import { refreshModels } from './model-refresher.js';
import { pickQuotaFallbackModel } from './quota-fallback.js';
import { z } from 'zod';
import { ensureEmbeddedMcpConfig, setEmbeddedMcpEnabled } from './mcp-home.js';
import type { ModelCatalogRefreshStateStore } from './model-refresh-state.js';

const PoolResizePayloadSchema = z.object({ size: z.number().int().min(1).max(16) });
const LocaleSetPayloadSchema = z.object({ locale: z.enum(['zh', 'en', 'es']) });
const PoolRestartWorkerPayloadSchema = z.object({ id: z.string().min(1).max(128) });
const McpSetEnabledPayloadSchema = z.object({ id: z.string().min(1).max(64), enabled: z.boolean() });
const QuotaFallbackPayloadSchema = z.string().min(1).max(200);

/**
 * IPC contract — zod-validated channel handlers exposed to the renderer
 * through the preload bridge (window.freecode).
 */

export interface IpcDeps {
  runtime: ShellRuntime;
  userDataDir: string;
  homeDir: string;
  lbBaseUrl: string;
  resourcesDir?: string;
  catalogStore: { get(): unknown };
  catalogRefreshState: ModelCatalogRefreshStateStore;
  reportModelRefreshFailure?: (error: unknown) => void;
  /** Trigger a guarded model refresh (shares the refreshInFlight mutex with the
   *  timer). IPC calls this instead of refreshModels() directly to prevent
   *  concurrent reads and writes to settings.yaml. Returns the catalog. */
  triggerRefresh?: () => Promise<ModelCatalog>;
  setLocale: (locale: 'zh' | 'en' | 'es') => void;
  /** Optional override for renderer broadcast targets. Defaults to every
   *  BrowserWindow's built-in webContents. When the harness runs inside a
   *  nested WebContentsView, the shell provides this so pushes reach the
   *  actual harness page, not the (blank) window container webContents. */
  getRendererTargets?: () => WebContents[];
  /** Validate the invoking main-frame WebContents and its origin per channel. */
  isTrustedRendererInvocation: (event: IpcMainInvokeEvent, channel: string) => boolean;
}

function defaultRendererTargets(): WebContents[] {
  return BrowserWindow.getAllWindows().map((win) => win.webContents);
}

export function registerIpc(deps: IpcDeps): () => void {
  const { runtime, userDataDir, homeDir, lbBaseUrl } = deps;

  const rendererTargets = (): WebContents[] => (deps.getRendererTargets?.() ?? defaultRendererTargets())
    .filter((wc) => !wc.isDestroyed());

  const handle = (
    channel: string,
    listener: (event: IpcMainInvokeEvent, ...args: unknown[]) => unknown,
  ): void => {
    ipcMain.handle(channel, async (event, ...args) => {
      if (!deps.isTrustedRendererInvocation(event, channel)) {
        throw new Error(`Rejected IPC invocation from an untrusted renderer (${channel})`);
      }
      return listener(event, ...args);
    });
  };

  // models:refresh (invoke) — route through guarded path when available to
  // prevent concurrent settings.yaml writes with the timer.
  handle(IpcChannels.modelsRefresh, async () => {
    try {
      const catalog = deps.triggerRefresh
        ? await deps.triggerRefresh()
        : await refreshModels({
        lbBaseUrl,
        homeDir,
        userDataDir,
        authHeader: 'Bearer public',
      });
      const parsed = ModelCatalogSchema.parse(catalog);
      for (const wc of rendererTargets()) wc.send(IpcChannels.modelsCatalog, parsed);
      return parsed;
    } catch (error) {
      deps.reportModelRefreshFailure?.(error);
      throw error;
    }
  });

  // The status snapshot covers refreshes that started before the Harness
  // renderer subscribed; the push keeps it current without polling.
  handle(IpcChannels.modelsGetRefreshState, () =>
    ModelCatalogRefreshStateSchema.parse(deps.catalogRefreshState.get()));
  handle(IpcChannels.modelsPickQuotaFallback, async (_e, currentModelId: unknown) => {
    const parsed = QuotaFallbackPayloadSchema.parse(currentModelId);
    return pickQuotaFallbackModel({
      baseUrl: lbBaseUrl,
      currentModelId: parsed,
      homeDir,
      authHeader: 'Bearer public',
    });
  });
  const offCatalogRefreshState = deps.catalogRefreshState.subscribe((state) => {
    const payload: IpcPayloads[typeof IpcChannels.modelsRefreshState] =
      ModelCatalogRefreshStateSchema.parse(state);
    for (const wc of rendererTargets()) wc.send(IpcChannels.modelsRefreshState, payload);
  });


  // harness:restart (invoke)
  handle(IpcChannels.harnessRestart, () => runtime.supervisor.restart());


  // settings:openFolder (invoke) — reveal DSH_HOME in the OS file manager
  handle(IpcChannels.settingsOpenFolder, () => shell.openPath(homeDir));

  // mcp:* — product-managed catalog controls. The renderer receives only a
  // projection; paths and patch writes stay in the main process.
  handle(IpcChannels.mcpGetState, () => {
    // Refresh the persisted flags, then merge the live initialize/tools/list
    // evidence maintained by the supervisor. A green toggle alone is not a
    // connection guarantee.
    return deps.runtime.refreshMcpState();
  });
  handle(IpcChannels.mcpSetEnabled, async (_e, payload: unknown) => {
    const parsed = McpSetEnabledPayloadSchema.parse(payload);
    setEmbeddedMcpEnabled(homeDir, parsed.id, parsed.enabled);
    deps.runtime.refreshMcpState();
    // The MCP composition is evaluated when the web child mounts Standard.
    // Restart it so the toggle is effective for new and existing sessions;
    // the shell itself and the persisted catalog remain intact.
    deps.runtime.resetMcpStatus();
    await runtime.supervisor.restart();
    return deps.runtime.mcpState();
  });
  handle(IpcChannels.mcpOpenConfig, async () => {
    const state = ensureEmbeddedMcpConfig(homeDir);
    const failure = await shell.openPath(state.configPath);
    if (failure) throw new Error(failure);
  });

  const offMcpStatus = deps.runtime.onMcpStatus((status) => {
    for (const wc of rendererTargets()) wc.send(IpcChannels.mcpStatus, status);
  });

  // locale:set — keep native Electron menus/tray in step with the web selector.
  handle(IpcChannels.localeSet, (_e, payload: unknown) => {
    const parsed = LocaleSetPayloadSchema.parse(payload);
    deps.setLocale(parsed.locale);
  });

  return () => {
    ipcMain.removeHandler(IpcChannels.modelsRefresh);
    ipcMain.removeHandler(IpcChannels.modelsGetRefreshState);
    ipcMain.removeHandler(IpcChannels.modelsPickQuotaFallback);
    ipcMain.removeHandler(IpcChannels.harnessRestart);
    ipcMain.removeHandler(IpcChannels.settingsOpenFolder);
    ipcMain.removeHandler(IpcChannels.mcpGetState);
    ipcMain.removeHandler(IpcChannels.mcpSetEnabled);
    ipcMain.removeHandler(IpcChannels.mcpOpenConfig);
    ipcMain.removeHandler(IpcChannels.localeSet);
    offMcpStatus();
    offCatalogRefreshState();
  };
}
