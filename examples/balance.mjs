// Read every private balance for a wallet. Run: PRIVATE_KEY=0x… node examples/balance.mjs
import { EverwoldClient } from '../dist/index.js'

const everwold = new EverwoldClient({ privateKey: process.env.PRIVATE_KEY })
await everwold.signIn()
console.log('address:', await everwold.address())
for (const b of await everwold.getBalances()) {
  console.log(`${b.symbol}: balance=${b.balance} spendable=${b.spendable} notes=${b.notes}`)
}
