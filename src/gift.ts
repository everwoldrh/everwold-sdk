// Gift cards: buy a card (Bitrefill) straight from the private vault. See agents/gift.mjs for the flow.
export interface GiftBrand { slug: string; name: string; countries: string[]; currency: string; categories: string[]; inStock: boolean }
export interface GiftPackage { value: string; currency: string; priceUsd: number }
export interface GiftProduct { slug: string; name: string; country: string; currency: string; inStock: boolean; subtitle: string; note: string; packages: GiftPackage[] }
export type GiftStatus = 'awaiting_deposit' | 'bridging' | 'funded' | 'buying' | 'waiting_code' | 'done' | 'failed' | 'refunded' | 'expired'
export interface GiftOrder {
  token: string
  status: GiftStatus
  slug: string
  name: string
  packageValue: string
  priceUsd: number
  /** Deposit address of the route; the vault pays it with a relayed withdrawal of `amountWei`. */
  payTo?: string
  amountWei?: string
  deadline?: string
  refundTo: string
  error?: string
  /** The redemption info (code, PIN, link), only for the signed-in owner once the order is done. */
  code?: unknown
  createdAt: number
  updatedAt: number
}
export class GiftApiError extends Error {
  constructor(message: string, public status: number) { super(message); this.name = 'GiftApiError' }
}
export class GiftApi {
  constructor(private base: string) {}
  private async request<T>(path: string, opt: { method?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
    const res = await fetch(this.base.replace(/\/+$/, '') + path, {
      method: opt.method ?? (opt.body ? 'POST' : 'GET'),
      headers: { 'content-type': 'application/json', ...(opt.headers ?? {}) },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
    })
    const data: any = await res.json().catch(() => ({}))
    if (!res.ok) throw new GiftApiError(String(data.reason || data.error || `request failed (${res.status})`), res.status)
    return data as T
  }
  status() { return this.request<{ enabled: boolean; provider: string; network: string }>('/gift/status') }
  products(q: string, country?: string) {
    return this.request<{ products: GiftBrand[] }>(`/gift/products?q=${encodeURIComponent(q)}${country ? `&country=${encodeURIComponent(country)}` : ''}`)
  }
  product(slug: string) { return this.request<GiftProduct>(`/gift/product?slug=${encodeURIComponent(slug)}`) }
  createOrder(body: { slug: string; packageValue: string; refundAddress: string }, headers: Record<string, string>) {
    return this.request<GiftOrder>('/gift/order', { body, headers })
  }
  order(token: string, headers: Record<string, string>) { return this.request<GiftOrder>(`/gift/order/${encodeURIComponent(token)}`, { headers }) }
  async orders(headers: Record<string, string>) { return (await this.request<{ orders: GiftOrder[] }>('/gift/orders', { headers })).orders }
}
export const isFinalGiftStatus = (s: GiftStatus) => ['done', 'failed', 'refunded', 'expired'].includes(s)
