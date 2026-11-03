import { describe, it, expect } from 'vitest'
import { engineDisplayLabel, engineDisplayOverride } from '../lib/engineDisplay'
import type { EngineSnapshot, ModelInfo } from '../types/metrics'

const model = (name: string): ModelInfo => ({
  name,
  parameter_size: null,
  quantization: null,
  precision: null,
  tensor_type: null,
  model_type: null,
  pipeline_tag: null,
})

const engine = (endpoint: string, modelName: string | null): EngineSnapshot => ({
  engine_type: 'Vllm',
  endpoint,
  status: { type: 'Running' },
  model: modelName === null ? null : model(modelName),
  metrics: null,
  sampled_at_ms: null,
  recent_requests: [],
  deployment_mode: 'Docker',
  gpu_indexes: [],
})

// The served id is a checkpoint slug, not a label. No display path may show it.
const CYT_SLUG = 'cybertiel-coder-35b-a3b'

describe('engineDisplayLabel', () => {
  it('returns the display entry for a listed endpoint', () => {
    expect(engineDisplayLabel(engine('http://localhost:18322', CYT_SLUG))).toBe(
      'Cyber Tiel 35B A3B',
    )
  })

  it('labels a second seat serving the same checkpoint, on any port', () => {
    // :18323 is the rotating scratch port beside the protected :18322, so the
    // label must travel with the checkpoint, not the port.
    for (const port of [18323, 18324, 18500]) {
      const label = engineDisplayLabel(engine(`http://localhost:${port}`, CYT_SLUG))
      expect(label).toBe('Cyber Tiel 35B A3B')
      expect(label).not.toContain('cybertiel-coder')
    }
  })

  it('does not mislabel a different checkpoint that lands on the scratch port', () => {
    expect(engineDisplayLabel(engine('http://localhost:18323', 'ornith-4b'))).toBe('ornith-4b')
  })

  it('strips the organisation prefix for an unlisted model', () => {
    expect(
      engineDisplayLabel(engine('http://localhost:19999', 'Qwen/Qwen2.5-7B-Instruct')),
    ).toBe('Qwen2.5-7B-Instruct')
  })

  it('falls back to the port when the engine has no model', () => {
    expect(engineDisplayLabel(engine('http://localhost:19999', null))).toBe(':19999')
  })

  it('never returns an empty label', () => {
    expect(engineDisplayLabel(engine('not a url', null))).toBe('not a url')
  })

  it('agrees with engineDisplayOverride wherever an entry exists', () => {
    for (const endpoint of ['http://localhost:18322', 'http://localhost:18300']) {
      const e = engine(endpoint, 'unknown-model')
      const override = engineDisplayOverride(e)
      expect(override).toBeDefined()
      expect(engineDisplayLabel(e)).toBe(override)
    }
  })
})
