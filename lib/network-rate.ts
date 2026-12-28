/**
 * Bitcoin network rate from mempool.space, which reads the public chain.
 * Hashprice is the bitcoin paid in a real block window, spread over the
 * hours that window actually took, divided by the hashrate mempool reports.
 */

export type NetworkWindow = {
  hashrateHs: number
  totalRewardSats: number
  totalFeeSats: number
  startUnix: number
  endUnix: number
  checkedAt: string
}

export type NetworkRate = {
  seconds: number
  /** Wall-clock hours the 144-block window happened to take (for display only — not the basis). */
  windowHours: number
  rewardBtc: number
  feeBtc: number
  btcPerDay: number
  hashrateTh: number
  ehPerS: number
  btcPerThDay: number
}

const MEMPOOL = 'https://mempool.space'

export function networkRate(window: NetworkWindow): NetworkRate | null {
  const seconds = window.endUnix - window.startUnix
  if (!(window.hashrateHs > 0) || !(seconds > 0) || !(window.totalRewardSats > 0)) return null
  const rewardBtc = window.totalRewardSats / 1e8
  const feeBtc = Math.max(0, window.totalFeeSats) / 1e8
  // 144 blocks IS one day of blocks at the 10-minute target: the protocol's daily
  // issuance is 144 block subsidies plus fees. Scaling the window's reward by
  // 86400/seconds would annualise whatever speed streak the window happened to
  // cover — 144 blocks landing in 19.9 h is one day's coins, not 1.21 days' worth,
  // and extrapolating it overstated the daily rate by ~21% (measured 2026-12-28).
  // Keep the wall-clock hours for the caption only; the rate uses the block count.
  const btcPerDay = rewardBtc
  const hashrateTh = window.hashrateHs / 1e12
  if (!(hashrateTh > 0)) return null
  return {
    seconds,
    windowHours: seconds / 3600,
    rewardBtc,
    feeBtc,
    btcPerDay,
    hashrateTh,
    ehPerS: window.hashrateHs / 1e18,
    btcPerThDay: btcPerDay / hashrateTh,
  }
}

async function readJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`)
  return res.json()
}

export async function fetchNetworkWindow(signal?: AbortSignal): Promise<NetworkWindow | null> {
  try {
    const [hashBody, rewardBody] = await Promise.all([
      readJson(`${MEMPOOL}/api/v1/mining/hashrate/3d`, signal),
      readJson(`${MEMPOOL}/api/v1/mining/reward-stats/144`, signal),
    ])
    const hash = hashBody as { currentHashrate?: number; currentDifficulty?: number }
    const reward = rewardBody as { startBlock?: number; endBlock?: number; totalReward?: string; totalFee?: string }
    // Prefer the difficulty-implied hashrate (difficulty × 2³² / 600): it is the same
    // denominator scripts/generate-live-stats.js uses for the build-time stat, and it
    // does not inherit the timing noise of the 144-block reward window (Andrea, 2026-12-28:
    // mempool currentHashrate 890.87 EH/s vs 907 EH/s implied ≈ 1.7% optimistic bias).
    // Fall back to mempool's hash-rate estimate when difficulty is missing.
    const diff = Number(hash.currentDifficulty)
    const hashrateHs = diff > 0 ? (diff * Math.pow(2, 32)) / 600 : Number(hash.currentHashrate)
    const startBlock = Number(reward.startBlock)
    const endBlock = Number(reward.endBlock)
    const totalRewardSats = Number(reward.totalReward)
    const totalFeeSats = Number(reward.totalFee)
    if (!(hashrateHs > 0) || !(startBlock > 0) || !(endBlock > startBlock) || !(totalRewardSats > 0)) return null
    const [startHashRes, endHashRes] = await Promise.all([
      fetch(`${MEMPOOL}/api/block-height/${startBlock}`, { signal }),
      fetch(`${MEMPOOL}/api/block-height/${endBlock}`, { signal }),
    ])
    if (!startHashRes.ok || !endHashRes.ok) return null
    const startHash = (await startHashRes.text()).trim()
    const endHash = (await endHashRes.text()).trim()
    const [startBlockBody, endBlockBody] = await Promise.all([
      readJson(`${MEMPOOL}/api/block/${startHash}`, signal),
      readJson(`${MEMPOOL}/api/block/${endHash}`, signal),
    ])
    const startUnix = Number((startBlockBody as { timestamp?: number }).timestamp)
    const endUnix = Number((endBlockBody as { timestamp?: number }).timestamp)
    if (!(endUnix > startUnix)) return null
    return {
      hashrateHs,
      totalRewardSats,
      totalFeeSats: Number.isFinite(totalFeeSats) ? totalFeeSats : 0,
      startUnix,
      endUnix,
      checkedAt: new Date().toISOString(),
    }
  } catch {
    return null
  }
}
