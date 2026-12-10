import { type ComponentProps } from "solid-js"

// MegahCoder lettermarks: the pixel "opencode" letters are replaced with the
// MegahCoder serif wordmark, set in the Gelasio face from
// packages/app/src/index.css. The SVG shells keep the same viewBox and
// sizing API, so every caller renders unchanged.
export const Mark = (props: { class?: string }) => {
  return (
    <svg
      data-component="logo-mark"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 16 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <text
        x="8"
        y="16"
        text-anchor="middle"
        font-family="var(--font-family-serif)"
        font-weight="600"
        font-size="18"
        fill="var(--icon-strong-base)"
      >
        M
      </text>
    </svg>
  )
}

export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => {
  return (
    <svg
      ref={props.ref}
      data-component="logo-splash"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 80 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <text
        x="40"
        y="72"
        text-anchor="middle"
        font-family="var(--font-family-serif)"
        font-weight="600"
        font-size="72"
        fill="var(--icon-strong-base)"
      >
        M
      </text>
    </svg>
  )
}

export const Logo = (props: { class?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 234 42"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <text
        x="0"
        y="34"
        font-family="var(--font-family-serif)"
        font-weight="600"
        font-size="36"
        fill="var(--icon-strong-base)"
      >
        MegahCoder
      </text>
    </svg>
  )
}
