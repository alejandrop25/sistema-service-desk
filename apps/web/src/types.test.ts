import { describe, expect, it } from 'vitest';
import { priorityLabels, statusLabels } from './types';

describe('labels de interface', () => {
  it('possui rótulos em português para os status', () => {
    expect(statusLabels.OPEN).toBe('Aberto');
    expect(statusLabels.IN_PROGRESS).toBe('Em andamento');
  });
  it('possui rótulos para prioridades', () => {
    expect(priorityLabels.URGENT).toBe('Urgente');
  });
});
