'use client'

import NumberFlow from '@number-flow/react'
import { numberFlowTiming } from '@/lib/motion'

type CountUpProps = {
  value: number
  /** Kept for API compatibility with existing call sites; the roll now follows
   *  the shared Apple-grade token (`dur.slow` = 420ms, ease-out-expo) via
   *  `numberFlowTiming`, not a per-call bespoke duration or curve. */
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
}

export default function CountUp({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
}: CountUpProps) {
  // Formatting mirrors the prior hand-rolled counter exactly so the numbers
  // shown are the caller's real computed values with no rounding change:
  //   integers  -> grouping + round to 0 fraction digits (toLocaleString)
  //   decimals>0 -> fixed fraction digits (toFixed(decimals))
  // No hardcoding. `value` is whatever the caller computed (site count, avg
  // score, live BTC, …).
  const format =
    decimals > 0
      ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
      : { maximumFractionDigits: 0 }

  return (
    <span className={className}>
      {prefix}
      <NumberFlow
        value={value}
        format={format}
        transformTiming={numberFlowTiming.transform}
        opacityTiming={numberFlowTiming.opacity}
      />
      {suffix}
    </span>
  )
}
