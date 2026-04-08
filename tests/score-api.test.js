import { buildMetafieldPayload, validateScoreInput } from '../score-api/lib/shopify.js';

describe('Score API helpers', () => {
  describe('validateScoreInput', () => {
    it('accepts valid input', () => {
      const input = { customerId: '12345', gameType: 'word-recall', weekId: 'week-1', score: 8, maxScore: 12 };
      expect(validateScoreInput(input)).toEqual({ valid: true });
    });

    it('rejects missing customerId', () => {
      const input = { gameType: 'word-recall', weekId: 'week-1', score: 8, maxScore: 12 };
      const result = validateScoreInput(input);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('customerId');
    });

    it('rejects negative score', () => {
      const input = { customerId: '1', gameType: 'word-recall', weekId: 'week-1', score: -1, maxScore: 12 };
      expect(validateScoreInput(input).valid).toBe(false);
    });

    it('rejects score greater than maxScore', () => {
      const input = { customerId: '1', gameType: 'word-recall', weekId: 'week-1', score: 15, maxScore: 12 };
      expect(validateScoreInput(input).valid).toBe(false);
    });
  });

  describe('buildMetafieldPayload', () => {
    it('builds a valid metafield mutation payload', () => {
      const payload = buildMetafieldPayload('gid://shopify/Customer/12345', 'word-recall', 'week-1', 8, 12);
      expect(payload.key).toBe('word-recall_week-1');
      expect(payload.namespace).toBe('cognitivepantry_scores');
      expect(payload.ownerId).toBe('gid://shopify/Customer/12345');
      expect(payload.type).toBe('json');
      const value = JSON.parse(payload.value);
      expect(value.score).toBe(8);
      expect(value.maxScore).toBe(12);
      expect(value.date).toBeDefined();
    });
  });
});
