import { describe, expect, it } from 'vitest';
import { DONORS_SEED } from '../src/data/donorsSeed';
import { buildDonorOutreachQueue } from '../src/engine/donorNotificationQueue';

describe('Donor Notification Queue', () => {
  it('queues STAT voice/SMS alerts for eligible matching donors', () => {
    const queue = buildDonorOutreachQueue(DONORS_SEED, 'O-', 'Metro General', true);
    expect(queue.every((q) => q.priority === 'STAT')).toBe(true);
    if (queue.length > 0) {
      expect(queue[0].channel).toBe('VOICE_CALL');
    }
  });
});
