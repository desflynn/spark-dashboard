import type { EngineSnapshot } from '@/types/metrics'

// This Spark's display names are independent of checkpoint paths and served IDs.
// Array order is also the presentation order; endpoints remain engine identities.
const DISPLAY_ENGINES = [
  { endpoint: 'http://localhost:18300', name: 'Qwen 3.8 0Z2' },
  { endpoint: 'http://localhost:18318', name: 'Clef Flash' },
]

export function engineDisplayOverride(engine: Pick<EngineSnapshot, 'endpoint'> & Partial<Pick<EngineSnapshot, 'engine_type' | 'model'>>): string | undefined {
  if (engine.engine_type === 'Infernix') {
    const id = engine.model?.name
    return id?.startsWith('qwen4-35b-a3b-') ? 'Qwen4 35B A3B' : id ?? 'Infernix'
  }
  return DISPLAY_ENGINES.find(({ endpoint }) => endpoint === engine.endpoint)?.name
}

export function orderEnginesForDisplay<T extends Pick<EngineSnapshot, 'endpoint'>>(engines: readonly T[]): T[] {
  const rank = (engine: T) => {
    const local = engine.endpoint.replace('http://127.0.0.1:', 'http://localhost:')
    const index = DISPLAY_ENGINES.findIndex(({ endpoint }) => endpoint === local)
    return index < 0 ? DISPLAY_ENGINES.length : index
  }
  return [...engines].sort((a, b) => rank(a) - rank(b))
}
