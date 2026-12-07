// Copied from Magic UI (MIT) — see shared/ui-kit/LICENSES/magicui-MIT.md
// Source: https://github.com/magicuidesign/magicui/blob/2ef6969696aa8ddea19dbaf9a77536285e318694/apps/www/registry/magicui/marquee.tsx
// Local changes:
//   - import path for cn (src/lib/cn.ts)
//   - motion-reduce:animate-none (stops scrolling for reduced-motion users)
//   - needs ui-kit.css for the marquee keyframes
// GENERATED COPY IN FRONTENDS: edit shared/ui-kit, then run scripts/sync-ui-kit.mjs.

import { type ComponentPropsWithoutRef } from "react"

import { cn } from "../../lib/cn"

interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Optional CSS class name to apply custom styles
   */
  className?: string
  /**
   * Whether to reverse the animation direction
   * @default false
   */
  reverse?: boolean
  /**
   * Whether to pause the animation on hover
   * @default false
   */
  pauseOnHover?: boolean
  /**
   * Content to be displayed in the marquee
   */
  children: React.ReactNode
  /**
   * Whether to animate vertically instead of horizontally
   * @default false
   */
  vertical?: boolean
  /**
   * Number of times to repeat the content
   * @default 4
   */
  repeat?: number
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  return (
    <div
      {...props}
      className={cn(
        "group flex gap-(--gap) overflow-hidden p-2 [--duration:40s] [--gap:1rem]",
        {
          "flex-row": !vertical,
          "flex-col": vertical,
        },
        className
      )}
    >
      {Array(repeat)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            className={cn("flex shrink-0 justify-around gap-(--gap)", {
              "animate-marquee flex-row motion-reduce:animate-none": !vertical,
              "animate-marquee-vertical flex-col motion-reduce:animate-none": vertical,
              "group-hover:[animation-play-state:paused]": pauseOnHover,
              "[animation-direction:reverse]": reverse,
            })}
          >
            {children}
          </div>
        ))}
    </div>
  )
}
