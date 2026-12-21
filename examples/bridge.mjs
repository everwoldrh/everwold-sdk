// Bridge ZEC / SOL / BTC privately into the pool, or back out.
//
//   PRIVATE_KEY=0x… node examples/bridge.mjs quote btc 0.01
//   PRIVATE_KEY=0x… node examples/bridge.mjs in zec 1.5 t1YourRefundAddr [eth|wzec]
//   PRIVATE_KEY=0x… node examples/bridge.mjs out zec 0.2 t1YourPayoutAddr [eth|wzec]
//   PRIVATE_KEY=0x… node examples/bridge.mjs follow <order-token>
import { EverwoldClient } from '../dist/index.js'

const [cmd, a, b, c, d] = process.argv.slice(2)
const everwold = new EverwoldClient({ privateKey: process.env.PRIVATE_KEY })
await everwold.signIn()
const log = (m) => console.log(' ', m)

if (cmd === 'quote') {
  console.log(await everwold.bridgeQuote({ from: a, amount: b }))
} else if (cmd === 'in') {
  const order = await everwold.bridgeDeposit({ from: a, amount: b, refundTo: c, receive: d })
  console.log(`Send ${order.amountInFormatted} ${a.toUpperCase()} to ${order.depositAddress}` + (order.depositMemo ? ` (memo ${order.depositMemo})` : ''))
  console.log(`Order ${order.token} — waiting for it to land, then shielding…`)
  const { order: final, shieldTx } = await everwold.bridgeComplete(order.token, { onProgress: log, onUpdate: (o) => log(o.status) })
  console.log(final.status, shieldTx ?? '')
} else if (cmd === 'out') {
  const { order, txHash } = await everwold.bridgeWithdraw({ to: a, amount: b, destination: c, asset: d }, log)
  console.log(`Withdrawal ${txHash} paid the bridge; order ${order.token} pays ${order.amountOutFormatted} to ${c}`)
} else if (cmd === 'follow') {
  const { order, shieldTx } = await everwold.bridgeComplete(a, { onProgress: log, onUpdate: (o) => log(o.status) })
  console.log(order.status, shieldTx ?? '')
} else {
  console.log('usage: quote | in | out | follow — see the header of this file')
}
process.exit(0)
