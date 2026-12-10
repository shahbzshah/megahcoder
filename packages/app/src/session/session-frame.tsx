import type { ParentProps } from "solid-js"

export function SessionRouteFrame(props: ParentProps<{ padded?: boolean }>) {
  return (
    <div
      class="relative flex size-full flex-col"
      classList={{
        "px-[var(--shell-inline-inset,8px)] pb-[var(--shell-bottom-inset,8px)] pt-[var(--shell-top-inset,8px)]":
          props.padded,
      }}
    >
      {props.children}
    </div>
  )
}

// The MegahCoder workbench is flat: panels sit edge to edge on the base surface with 1px borders, never as
// floating rounded cards. `raised` is kept so callers do not change; it no longer lifts the panel.
export function SessionPanelFrame(props: ParentProps<{ raised?: boolean }>) {
  void props.raised

  return (
    <div class="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-v2-background-bg-base">
      {props.children}
    </div>
  )
}
