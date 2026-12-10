import { useLanguage } from "@/runtime/i18n/language"
import { useServers } from "@/runtime/server/registry"
import { useServerCtx } from "@/runtime/server/runtime"
import { createOptimisticSetting, globalConfigDocuments, notifyServerSettingError } from "@/settings/general/controllers"

export interface GodModeSettings {
  readonly autoAllowShell: boolean
  readonly autoAllowEdit: boolean
}

export const godModeDefaults: GodModeSettings = { autoAllowShell: true, autoAllowEdit: true }

/**
 * The `experimental.god` toggles of this computer's server, written to its
 * global config. The God plugin watches the config and reloads the agent when
 * a toggle changes, so a flip applies at once — no restart, no redeploy.
 * Absent values mean ON: that is the point of God mode.
 */
export function createGodModeController() {
  const language = useLanguage()
  const servers = useServers()
  const source = useServerCtx(() => servers.list.find(servers.current))

  const setting = createOptimisticSetting({
    source,
    initial: godModeDefaults,
    initialMeta: undefined,
    load: async (context) => {
      const entries = await context.sdk.api.config.get()

      const god = globalConfigDocuments(entries)
        .flatMap((entry) => (entry.info.experimental?.god ? [entry.info.experimental.god] : []))
        .at(-1)

      return {
        meta: undefined,
        value: {
          autoAllowShell: god?.autoAllowShell ?? true,
          autoAllowEdit: god?.autoAllowEdit ?? true,
        },
      }
    },
    write: async (value, context) => {
      await context.sdk.api.experimental.config.update({ experimental: { god: value } })
    },
    onError: (failure) => notifyServerSettingError(language, failure),
  })

  return {
    available: () => source() !== undefined,
    value: setting.value,
    set: setting.select,
  }
}
