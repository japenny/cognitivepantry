export function validateScoreInput(input) {
  const required = ['customerId', 'gameType', 'weekId', 'score', 'maxScore'];
  for (const field of required) {
    if (input[field] === undefined || input[field] === null || input[field] === '') {
      return { valid: false, error: `Missing required field: ${field}` };
    }
  }
  if (typeof input.score !== 'number' || input.score < 0) {
    return { valid: false, error: 'Score must be a non-negative number' };
  }
  if (typeof input.maxScore !== 'number' || input.maxScore <= 0) {
    return { valid: false, error: 'maxScore must be a positive number' };
  }
  if (input.score > input.maxScore) {
    return { valid: false, error: 'Score cannot be greater than maxScore' };
  }
  return { valid: true };
}

export function buildMetafieldPayload(customerGid, gameType, weekId, score, maxScore) {
  return {
    key: `${gameType}_${weekId}`,
    namespace: 'cognitivepantry_scores',
    ownerId: customerGid,
    type: 'json',
    value: JSON.stringify({
      score,
      maxScore,
      gameType,
      weekId,
      date: new Date().toISOString(),
    }),
  };
}

export async function saveScoreToShopify(shopDomain, accessToken, customerGid, gameType, weekId, score, maxScore) {
  const metafield = buildMetafieldPayload(customerGid, gameType, weekId, score, maxScore);
  const mutation = `
    mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        metafields { key namespace value }
        userErrors { field message }
      }
    }
  `;
  const response = await fetch(`https://${shopDomain}/admin/api/2024-10/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
    },
    body: JSON.stringify({ query: mutation, variables: { metafields: [metafield] } }),
  });
  const data = await response.json();
  if (data.errors || data.data?.metafieldsSet?.userErrors?.length > 0) {
    const errors = data.errors || data.data.metafieldsSet.userErrors;
    throw new Error(`Shopify API error: ${JSON.stringify(errors)}`);
  }
  return data.data.metafieldsSet.metafields[0];
}
