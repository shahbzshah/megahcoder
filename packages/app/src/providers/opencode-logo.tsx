// MegahCoder lettermark: a serif "M" in the MegahCoder amber, replacing the
// OpenCode pixel logo. Kept in this file so its single caller
// (providers/models/provider-group.tsx) needs no change.
export function OpenCodeLogo(props: { class?: string }) {
  return (
    <span
      data-component="megahcoder-logo"
      aria-hidden="true"
      class={props.class}
      style={{
        "font-family": "var(--font-family-serif)",
        "font-weight": "600",
        color: "var(--v2-text-text-accent, #FDBA45)",
        "line-height": "1",
        display: "inline-flex",
        "align-items": "center",
        "justify-content": "center",
      }}
    >
      M
    </span>
  )
}
