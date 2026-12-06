export type RequestStatus = 'pending' | 'approved' | 'rejected'
export type DemoCustomer = { id: string; name: string; phone: string; stamps: number }
export type StampRequest = { id: string; customerId: string; time: string; status: RequestStatus; reason?: string }
export type Purchase = { id: string; customerId: string; amount: number; stamps: number; date: string }
export type Activity = { id: string; customerId: string; kind: 'stamp' | 'request' | 'reward' | 'purchase'; detail: string; date: string }
export type DemoState = { customers: DemoCustomer[]; requests: StampRequest[]; purchases: Purchase[]; activity: Activity[]; visitStamps: number; spendingThreshold: number; spendingStamps: number }

export const SEED: DemoState = {
  customers: [
    { id: 'sara', name: 'سارا احمدی', phone: '۰۹۱۲•••۴۸۲۱', stamps: 6 },
    { id: 'ali', name: 'علی رضایی', phone: '۰۹۳۵•••۷۱۹۴', stamps: 10 },
    { id: 'maryam', name: 'مریم نادری', phone: '۰۹۱۹•••۳۶۵۸', stamps: 3 },
  ],
  requests: [
    { id: 'req-sara', customerId: 'sara', time: '۱۴:۳۲', status: 'pending' },
    { id: 'req-ali', customerId: 'ali', time: '۱۵:۱۰', status: 'pending' },
    { id: 'req-maryam', customerId: 'maryam', time: '۱۵:۲۷', status: 'pending' },
  ],
  purchases: [{ id: 'purchase-seed', customerId: 'sara', amount: 180000, stamps: 0, date: '۱۴۰۵/۰۳/۱۲' }],
  activity: [{ id: 'activity-seed', customerId: 'sara', kind: 'request', detail: 'درخواست مهر ثبت شد · در انتظار تأیید', date: '۱۴۰۵/۰۳/۱۲، ۱۴:۳۲' }],
  visitStamps: 1, spendingThreshold: 200000, spendingStamps: 1,
}

export const STORAGE_KEY = 'cafe-lilac-demo-v1'
export const faNumber = (value: number) => new Intl.NumberFormat('fa-IR').format(value)
export const toman = (value: number) => `${faNumber(value)} تومان`
export const customerById = (state: DemoState, id: string) => state.customers.find((customer) => customer.id === id)

export function decideRequest(state: DemoState, id: string, decision: Exclude<RequestStatus, 'pending'>, reason = ''): DemoState {
  const request = state.requests.find((item) => item.id === id)
  if (!request || request.status !== 'pending') return state
  const customer = customerById(state, request.customerId)
  if (!customer) return state
  const detail = decision === 'approved' ? `درخواست مهر تأیید شد · ${faNumber(state.visitStamps)} مهر` : `درخواست مهر رد شد${reason ? ` · ${reason}` : ''}`
  return {
    ...state,
    customers: state.customers.map((item) => item.id === customer.id ? { ...item, stamps: item.stamps + (decision === 'approved' ? state.visitStamps : 0) } : item),
    requests: state.requests.map((item) => item.id === id ? { ...item, status: decision, reason } : item),
    activity: [{ id: `activity-${Date.now()}`, customerId: customer.id, kind: 'request', detail, date: `۱۴۰۵/۰۳/۱۲، ${request.time}` }, ...(decision === 'approved' ? [{ id: `stamp-${Date.now()}`, customerId: customer.id, kind: 'stamp' as const, detail: `${faNumber(state.visitStamps)} مهر بابت مراجعه`, date: `۱۴۰۵/۰۳/۱۲، ${request.time}` }] : []), ...state.activity],
  }
}

export function submitRequest(state: DemoState, customerId = 'sara'): DemoState {
  if (state.requests.some((request) => request.customerId === customerId && request.status === 'pending')) return state
  const id = `req-${Date.now()}`
  return { ...state, requests: [{ id, customerId, time: '۱۶:۰۴', status: 'pending' }, ...state.requests], activity: [{ id: `activity-${id}`, customerId, kind: 'request', detail: 'درخواست مهر ثبت شد · در انتظار تأیید', date: '۱۴۰۵/۰۳/۱۲، ۱۶:۰۴' }, ...state.activity] }
}

export function recordPurchase(state: DemoState, customerId: string, amount: number): DemoState {
  const stamps = Math.floor(amount / state.spendingThreshold) * state.spendingStamps
  if (!Number.isFinite(amount) || amount <= 0 || !customerById(state, customerId)) return state
  const purchase: Purchase = { id: `purchase-${Date.now()}`, customerId, amount, stamps, date: '۱۴۰۵/۰۳/۱۲' }
  return { ...state, customers: state.customers.map((item) => item.id === customerId ? { ...item, stamps: item.stamps + stamps } : item), purchases: [purchase, ...state.purchases], activity: [{ id: `activity-${purchase.id}`, customerId, kind: 'purchase', detail: `خرید ${toman(amount)}${stamps ? ` · ${faNumber(stamps)} مهر` : ''}`, date: '۱۴۰۵/۰۳/۱۲' }, ...(stamps ? [{ id: `stamp-${purchase.id}`, customerId, kind: 'stamp' as const, detail: `${faNumber(stamps)} مهر بابت خرید`, date: '۱۴۰۵/۰۳/۱۲' }] : []), ...state.activity] }
}

export function redeemReward(state: DemoState, customerId: string): DemoState {
  const customer = customerById(state, customerId)
  if (!customer || customer.stamps < 10) return state
  return { ...state, customers: state.customers.map((item) => item.id === customerId ? { ...item, stamps: item.stamps - 10 } : item), activity: [{ id: `reward-${Date.now()}`, customerId, kind: 'reward', detail: 'دریافت جایزه قهوه رایگان · ۱۰ مهر', date: '۱۴۰۵/۰۳/۱۲' }, ...state.activity] }
}
