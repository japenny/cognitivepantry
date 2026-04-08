import { validateScoreInput, saveScoreToShopify } from '../lib/shopify.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { customerId, gameType, weekId, score, maxScore } = req.body;
  const validation = validateScoreInput({ customerId, gameType, weekId, score, maxScore });
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }
  const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN;
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  if (!shopDomain || !accessToken) {
    return res.status(500).json({ error: 'Server configuration error' });
  }
  const customerGid = `gid://shopify/Customer/${customerId}`;
  try {
    const result = await saveScoreToShopify(shopDomain, accessToken, customerGid, gameType, weekId, score, maxScore);
    return res.status(200).json({ success: true, metafield: result });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save score' });
  }
}
