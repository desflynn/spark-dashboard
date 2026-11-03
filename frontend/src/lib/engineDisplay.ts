import type { EngineSnapshot } from '@/types/metrics'

// This Spark's display names are independent of checkpoint paths and served IDs.
// Array order is also the presentation order; endpoints remain engine identities.
const DISPLAY_ENGINES = [
  { endpoint: 'http://localhost:18322', name: 'Cyber Tiel 35B A3B' },
  { endpoint: 'http://localhost:18300', name: 'Qwen 3.8 0Z2' },
  { endpoint: 'http://localhost:18318', name: 'Clef Flash' },
]

// Seats rotate their port. :18323 alone has carried the ornith control, o821f/g,
// o814h/i and dec1, so a label keyed on the endpoint would mislabel whichever
// experiment boots next. The served checkpoint carries its own label instead.
const SERVED_MODEL_LABELS: Record<string, string> = {
  'cybertiel-coder-35b-a3b': 'Cyber Tiel 35B A3B',
}

/** Strip the "organization/" prefix from a HuggingFace-style model id, and the
 *  leading path segments from a bare checkpoint path. */
function modelBaseName(name: string): string {
  const slash = name.lastIndexOf('/')
  return slash >= 0 ? name.slice(slash + 1) : name
}

/** ":port" from an endpoint URL — the last fallback when an engine has neither
 *  a display entry nor a model of its own. */
function portFallback(endpoint: string): string | undefined {
  try {
    const url = new URL(endpoint)
    return url.port ? `:${url.port}` : undefined
  } catch {
    const match = endpoint.match(/:(\d+)(?:\/|$)/)
    return match ? `:${match[1]}` : undefined
  }
}

export function engineDisplayOverride(engine: Pick<EngineSnapshot, 'endpoint'>): string | undefined {
  return DISPLAY_ENGINES.find(({ endpoint }) => endpoint === engine.endpoint)?.name
}

/** The one label every surface shows for an engine: the endpoint's display
 *  entry, else the served checkpoint's label, else the model's base name, else
 *  the port. Header chips, the engine header, the tab tooltip and the log
 *  viewer scope all call this, so no two surfaces can disagree and none can
 *  fall through to a raw checkpoint id. */
export function engineDisplayLabel(engine: Pick<EngineSnapshot, 'endpoint' | 'model'>): string {
  const override = engineDisplayOverride(engine)
  if (override) return override
  const name = engine.model?.name
  if (name) return SERVED_MODEL_LABELS[name] ?? SERVED_MODEL_LABELS[modelBaseName(name)] ?? modelBaseName(name)
  return portFallback(engine.endpoint) ?? engine.endpoint
}

export function orderEnginesForDisplay<T extends Pick<EngineSnapshot, 'endpoint'>>(engines: readonly T[]): T[] {
  const rank = (engine: T) => {
    const index = DISPLAY_ENGINES.findIndex(({ endpoint }) => endpoint === engine.endpoint)
    return index < 0 ? DISPLAY_ENGINES.length : index
  }
  return [...engines].sort((a, b) => rank(a) - rank(b))
}
