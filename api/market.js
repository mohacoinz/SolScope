const buckets = new Map()
const address = '[1-9A-HJ-NP-Za-km-z]{32,44}'
const routes = [
  /^coins\/[a-z0-9][a-z0-9_-]{0,99}\/ohlc\?vs_currency=usd&days=(1|7|30)$/,
  /^onchain\/networks\/solana\/trending_pools$/, 
  new RegExp('^onchain/search/pools[?]network=solana&include=base_token,quote_token,dex&query='+address+'$'),
  new RegExp('^onchain/networks/solana/tokens/'+address+'/info$'),
  new RegExp('^onchain/networks/solana/pools/'+address+'/ohlcv/(hour|day)[?]aggregate=(1|4)&currency=usd&token=base&limit=(24|42|30)$'),
  /^coins\/[a-z0-9][a-z0-9_-]{0,99}\?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false$/
]
module.exports = async (req,res) => {
  const fail = (status,error)=>res.status(status).json({error})
  if(req.method!=='GET')return fail(405,'GET only')
  if(req.headers['sec-fetch-site']==='cross-site')return fail(403,'Cross-site request')
  const key=process.env.COINGECKO_API_KEY?.trim()
  if(!key)return fail(503,'Server key missing')
  const path=new URL(req.url,'https://localhost').searchParams.get('path')||''
  if(path.length>300 || /[\r\n]/.test(path))return fail(400,'Invalid request')
  let route=path
  if(path.startsWith('search?query=')){
    const q=new URLSearchParams(path.slice(7)).get('query')?.trim()
    if(!q||q.length>100)return fail(400,'Invalid search')
    route='search?query='+encodeURIComponent(q)
  }else if(!routes.some(re=>re.test(path)))return fail(400,'Unsupported query')
  const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0]
  const now=Date.now()
  for(const [id,b] of buckets)if(now>=b.until)buckets.delete(id)
  if(!buckets.has(ip))buckets.set(ip,{n:0,until:now+60000})
  if(++buckets.get(ip).n>40||buckets.size>2000)return fail(429,'Try again shortly')
  try{
    const r=await fetch('https://pro-api.coingecko.com/api/v3/'+route,{
      headers:{'x-cg-pro-api-key':key,accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(5400)
    })
    if(!r.ok)return fail(r.status===429?429:502,'Provider request failed')
    const j=await r.json()
    if(!j||j.error||j.status?.error_code)return fail(502,'Provider unavailable')
    let result=j
    if(route.startsWith('coins/')&&!route.includes('/ohlc?')){
      const m=j.market_data||{}
      result={id:j.id,name:j.name,symbol:j.symbol,platforms:{solana:j.platforms?.solana},last_updated:j.last_updated,
        market_data:{current_price:{usd:m.current_price?.usd},market_cap:{usd:m.market_cap?.usd},total_volume:{usd:m.total_volume?.usd},price_change_percentage_24h:m.price_change_percentage_24h,last_updated:m.last_updated}}
    }else if(route.startsWith('search?'))result={coins:(j.coins||[]).map(({id,name,symbol,market_cap_rank})=>({id,name,symbol,market_cap_rank}))}
    res.setHeader('X-Provider','CoinGecko Pro')
    res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=30')
    return res.status(200).json(result)
  }catch{return fail(502,'Provider unavailable')}
}
