import { describe, expect, it } from 'vitest';
import { getSlaState } from '../src/services/sla.service.js';

describe('getSlaState', () => {
  it('identifica um chamado em atraso', () => {
    const state = getSlaState({ resolutionDueAt: new Date(Date.now() - 60_000), status: 'OPEN', resolvedAt: null });
    expect(state).toBe('OVERDUE');
  });

  it('identifica um chamado próximo do vencimento', () => {
    const state = getSlaState({ resolutionDueAt: new Date(Date.now() + 30 * 60_000), status: 'IN_PROGRESS', resolvedAt: null });
    expect(state).toBe('AT_RISK');
  });

  it('não considera chamado fechado como pendente', () => {
    const state = getSlaState({ resolutionDueAt: new Date(Date.now() - 60_000), status: 'CLOSED', resolvedAt: new Date() });
    expect(state).toBe('COMPLETED');
  });
});
