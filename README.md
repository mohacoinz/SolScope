# SolScope V4

[Open the dashboard](https://solscope-brown.vercel.app) · Mohamed Salad

SolScope compares a global cryptocurrency price with individual Solana liquidity pools. It helps users explore how liquidity, trading activity and price movement affect a hypothetical order.

## Try the dashboard

1. Search Bitcoin and choose the Bitcoin listing. Inspect market candles with the pointer, touch or arrow keys. Select 24H, 7D or 30D.
2. Search Jupiter and select JUP. Compare the global USD price with a pool quote, then switch venues and move the order slider.
3. Export a CSV snapshot of the current listing and returned pools. Demo mode uses fictional CORAL pools and labels the export accordingly.

## Data and limitations

[CoinGecko](https://www.coingecko.com/) supplies global listings and USD candles. CoinGecko onchain data and [GeckoTerminal](https://www.geckoterminal.com/) provide Solana pool data. Public requests may be used if the server proxy fails. History, holder coverage and API access vary. A missing value is unavailable.

A listing needs a matching Solana base mint for pool analysis. Native SOL uses wrapped SOL for pools. Wrapped token capitalization and FDV can differ substantially from global SOL figures. Trending results show up to six distinct base mints from trending pools when available. They are unverified and can include misleading names.

The active market or address refreshes every minute while the tab is visible and search is idle. Provider timestamps can lag. A five-minute delay, liquidity below $10,000 and absolute price gaps of 2% or more trigger informational flags. The trending strip loads on page opening.

## Pool stress

Let L be USD pool reserves, T be 24-hour USD volume divided by L and M be the absolute 24-hour percentage change in percentage points. Sum the following contributions before rounding.

| Component | Points |
| --- | --- |
| Thin liquidity | 40 × 100000 / (100000 + L) |
| Turnover | 25 × T / (T + 3) |
| Price movement | 35 × M / (M + 15) |

Below 30 is lower, 30 to below 60 is elevated and 60 or higher is high. The heuristic has no backtest and cannot establish token safety. A high turnover rate can also indicate active trading.

For a USD order X the modeled shortfall fraction is X / (X + L/2). This assumes equal-value reserves and constant product. Fees, concentrated liquidity and routing can materially change execution. Comparisons use matching base and quote addresses. No orders are executed.

## Deploy

Use the repository root with Vercel's Other preset. Keep index.html and api/market.js in their original locations. Set COINGECKO_API_KEY as a production secret for a CoinGecko Pro API account and redeploy. Keep credentials out of the repository and browser. GitHub Pages uses public fallback requests only.

The server allows specific read-only routes, caches successful responses for 30 seconds on Vercel and applies a per-instance request limit. Monitor your API credits and configure platform rate limits for public traffic. Disable automatic updates to conserve requests.
