import { TabsTrigger } from '@/components/ui/tabs'
import { engineDisplayName } from '@/lib/format'
import { engineKey } from '@/lib/identity'
import { engineDisplayLabel } from '@/lib/engineDisplay'
import { getProviderLogo } from '@/lib/providerLogo'
import type { EngineSnapshot } from '@/types/metrics'

interface EngineTabProps {
  engine: EngineSnapshot
  /** Rotation cycle counter — used as `key` so the CSS countdown animation restarts per cycle. */
  cycle?: number
  /** Current cycle duration in ms. `0` disables the countdown animation. */
  intervalMs?: number
  /** `true` when this tab is the active tab AND rotation is enabled. */
  showCountdown?: boolean
}

export function EngineTab({ engine, cycle, intervalMs, showCountdown }: EngineTabProps) {
  const displayName = engineDisplayName(engine.engine_type)
  const statusLabel = engine.status.type === 'Error'
    ? `Error: ${engine.status.message}`
    : engine.status.type
  const isStopped = engine.status.type === 'Stopped'
  const isDocker = engine.deployment_mode === 'Docker'
  const modeLabel = isDocker ? 'Docker' : 'Direct'

  const instanceLabel = engineDisplayLabel(engine)

  const providerLogo = getProviderLogo(engine.model?.name)

  const showBar = showCountdown === true && typeof intervalMs === 'number' && intervalMs > 0

  return (
    <TabsTrigger
      value={engineKey(engine)}
      className={`relative flex items-center gap-2.5 px-6 py-4 leading-none rounded-md transition-colors duration-200 min-w-0 !flex-initial hover:bg-white/[0.03] data-[active]:bg-white/[0.05] ${
        isStopped ? 'opacity-40' : ''
      } data-[active]:border-b-2 data-[active]:border-[#76B900]`}
      aria-label={`${displayName} ${instanceLabel} · ${modeLabel} - ${statusLabel}`}
    >
      {providerLogo && (
        <span className="h-5 w-5 shrink-0 rounded bg-white p-0.5 flex items-center justify-center ring-1 ring-white/[0.06]">
          <img
            src={providerLogo.url}
            alt={providerLogo.alt}
            className="h-full w-full object-contain"
            onError={(e) => {
              const tile = e.currentTarget.parentElement
              if (tile) tile.style.display = 'none'
            }}
          />
        </span>
      )}
      <span
        className={`text-xs font-semibold tracking-tight leading-none truncate min-w-0 ${
          isStopped ? 'text-zinc-600' : 'text-zinc-200'
        }`}
        title={engineDisplayLabel(engine)}
      >
        {instanceLabel}
      </span>
      {showBar && (
        <span
          key={cycle}
          aria-hidden="true"
          className="tab-rotation-bar absolute left-0 bottom-0 h-0.5 w-full bg-[#76B900]/70"
          style={{ ['--rotation-duration' as string]: `${intervalMs}ms` }}
        />
      )}
    </TabsTrigger>
  )
}
