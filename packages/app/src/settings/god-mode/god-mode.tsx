import { Show, type Component } from "solid-js"
import { Switch } from "@opencode/ui/switch"
import { useLanguage } from "@/runtime/i18n/language"
import { SettingsList } from "@/settings/list"
import { SettingsRow } from "@/settings/row"
import { createGodModeController } from "./controller"
import "@/settings/settings.css"

export const SettingsGodMode: Component = () => {
  const language = useLanguage()
  const godMode = createGodModeController()

  return (
    <>
      <div class="settings-tab-header">
        <div class="settings-tab-header-row">
          <div class="flex flex-col gap-1">
            <h2 class="settings-tab-title">{language.t("settings.tab.godMode")}</h2>
            <span class="text-11-regular text-v2-text-text-muted">
              {language.t("settings.godMode.description")}
            </span>
          </div>
        </div>
      </div>

      <div class="settings-tab-body">
        <div class="settings-section">
          <SettingsList>
            <Show when={godMode.available()}>
              <SettingsRow
                title={language.t("settings.godMode.row.shell.title")}
                description={language.t("settings.godMode.row.shell.description")}
              >
                <div data-action="settings-god-mode-shell">
                  <Switch
                    checked={godMode.value().autoAllowShell}
                    onChange={(checked) => godMode.set({ ...godMode.value(), autoAllowShell: checked })}
                    hideLabel
                  >
                    {language.t("settings.godMode.row.shell.title")}
                  </Switch>
                </div>
              </SettingsRow>
              <SettingsRow
                title={language.t("settings.godMode.row.edit.title")}
                description={language.t("settings.godMode.row.edit.description")}
              >
                <div data-action="settings-god-mode-edit">
                  <Switch
                    checked={godMode.value().autoAllowEdit}
                    onChange={(checked) => godMode.set({ ...godMode.value(), autoAllowEdit: checked })}
                    hideLabel
                  >
                    {language.t("settings.godMode.row.edit.title")}
                  </Switch>
                </div>
              </SettingsRow>
            </Show>
          </SettingsList>
        </div>
      </div>
    </>
  )
}
