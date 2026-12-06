# SolScope V4

[Open the dashboard](https://solscope-brown.vercel.app) · Mohamed Salad

SolScope compares a global cryptocurrency price with individual Solana liquidity pools. It helps users explore how liquidity, trading activity and price movement affect a hypothetical order.

## What a researcher can learn

How much does the venue matter for a $1,000 order? Select one token, compare pools with the same two token addresses, and move the order slider. The estimated shortfall changes with pool depth even when displayed prices are close.

In a 6 December 2026 SolScope export, two SOL/USDC pools had the same displayed quote of $59.97533. Their liquidity was $13.96M and $9.62M. The model below estimates a $0.14 and $0.21 shortfall respectively for a $1,000 order. These are illustrative calculations from a historical snapshot, not executable quotes. [Market data by CoinGecko](https://www.coingecko.com/) · [On-chain data by GeckoTerminal](https://www.geckoterminal.com/)

## How CoinGecko API is used

Search resolves a name or ticker to a coin ID. Coin details provide the global USD reference, valuation, provider timestamp and Solana mint. OHLC data drives the market candles. The onchain API supplies trending pools, pool search, pool candles and token holder information when available. The Vercel function reads the private key on the server. The browser computes the price gap, stress components and order impact.

## How Solana is used

SolScope matches the base token mint on Solana and identifies each pool by address. A researcher can switch between venues, inspect the mint on Solscan and follow a pool link to GeckoTerminal. The dashboard is read-only and requires no wallet.

## Built during the December 2026 hackathon

The December build added listing-based price comparison, server-side CoinGecko access, global candles, exact token-pair comparisons, freshness and liquidity warnings, CSV export and a separate wrapped SOL valuation label.

## Screenshots

Both captures use the built-in fictional CORAL demo. For real quotes open the live app and search for SOL or Jupiter.

![Pool price and the components of the stress score in Demo mode](demo.png)

![Comparing pools and varying order size in the dark theme, with fictional data](compare.png)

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

## Run locally

Install Node.js 22 and Git. Clone the project and start the Vercel development server from the repository root.

```sh
git clone https://github.com/mohacoinz/SolScope.git
cd SolScope
npx vercel dev
```

Follow the CLI prompts and open the local address it prints. Local HTTP uses public data. For a key-free walkthrough select Demo. For authenticated requests deploy over HTTPS as described above using your own Pro key. The included .env.example contains only the variable name. Never commit a populated environment file.
