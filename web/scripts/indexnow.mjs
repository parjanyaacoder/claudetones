#!/usr/bin/env node

const HOST = 'www.claudetones.com'
const KEY = '681eab4b4e8e9a30bf340c29699e4ef6'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`

const DEFAULT_URLS = [
  `https://${HOST}/`,
  `https://${HOST}/studio`,
  `https://${HOST}/waitlist`,
  `https://${HOST}/contact`,
]

const cliUrls = process.argv.slice(2).filter(Boolean)
const urlList = cliUrls.length > 0 ? cliUrls : DEFAULT_URLS

async function main() {
  // 1. Verify the hosted key file is reachable and matches
  const keyRes = await fetch(KEY_LOCATION)
  const keyBody = (await keyRes.text()).trim()
  if (!keyRes.ok || keyBody !== KEY) {
    console.error(`Key verification failed at ${KEY_LOCATION}: HTTP ${keyRes.status}, body="${keyBody}"`)
    process.exit(1)
  }
  console.log(`Verified key file at ${KEY_LOCATION}`)

  // 2. Submit URLs to Bing IndexNow (automatically shares with all IndexNow search engines)
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  }

  const res = await fetch('https://www.bing.com/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  })

  const text = await res.text()
  console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}${text ? ` — ${text}` : ''}`)
  if (res.status !== 200 && res.status !== 202) {
    process.exit(1)
  }
  console.log('Submitted URLs:', urlList.join(', '))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
