# UNVIRGIN commerce — sandbox only

The approved entry, home and five tabs are preserved. This branch contains a server-side Square Sandbox adapter at /api/commerce. Without configuration the store remains a clearly labeled demo. No production payment endpoint exists.

## Setup (in Square Developer Console and the dedicated Vercel preview project)
1. Create a Square application, choose Sandbox, and create test merchandise with fixed USD prices, sizes and tracked inventory at a test location. Do not use real customer data or real cards.
2. Add the following **Preview** environment variables to the dedicated storefront project via Vercel Settings > Environment Variables. Never commit access tokens or paste them in chat.
   - SQUARE_SANDBOX_ACCESS_TOKEN (sensitive)
   - SQUARE_SANDBOX_LOCATION_ID
   - SQUARE_SANDBOX_ITEM_IDS (comma-separated allowlist of test Catalog ITEM IDs, not variation IDs)
   - SQUARE_SANDBOX_CHECKOUT_ENABLED (leave false until catalog and inventory are verified; set true for protected Preview testing only)
3. Redeploy. GET /api/commerce should report sandbox mode and only explicitly approved items with stock. Checkout requires preview environment and explicit opt-in. Test with Square's documented sandbox payment methods.
4. Verify out-of-stock behavior, multi-size orders, price changes, retries, taxes, shipping, fulfillment and payment/order reconciliation. A created link is not a paid order. Stock validation is not a reservation.
5. Before production: add server-side rate limiting, shipping/tax rules, signed payment webhooks, order status reconciliation and production authorization/launch review. The current Square storefront continues to handle all real purchases.

Official documentation:
- https://developer.squareup.com/docs/devtools/sandbox/overview
- https://developer.squareup.com/docs/checkout-api/square-order-checkout
- https://developer.squareup.com/reference/square/inventory/batch-retrieve-inventory-counts
