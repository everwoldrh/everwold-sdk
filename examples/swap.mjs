// Deposit → swap → withdraw. Run: PRIVATE_KEY=0x… node examples/swap.mjs
import { EverwoldClient } from '../dist/index.js'

const everwold = new EverwoldClient({ privateKey: process.env.PRIVATE_KEY })
await everwold.signIn()

console.log('quote:', await everwold.quote('eth', 'usdg', '0.01'))
// await everwold.deposit('eth', '0.05')
// const { amountOut } = await everwold.swap({ from: 'eth', to: 'usdg', amountIn: '0.02', slippagePct: 1 })
// console.log('got', amountOut, 'USDG')
// await everwold.withdraw('usdg', '10', '0xYourAddress')
