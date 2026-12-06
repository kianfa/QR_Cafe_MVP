'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Coffee, House, Stamp, Users, ShoppingCart, Gift, QrCode, Clock3, Check, X, Search, RotateCcw, Menu, History, CreditCard, ChevronLeft, Sparkles, FileText, Plus, ArrowUpRight, LockKeyhole, ScanLine, CircleCheck, CircleX, PanelRightClose, Flower2 } from 'lucide-react'
import { SEED, STORAGE_KEY, decideRequest, submitRequest, recordPurchase, redeemReward, faNumber, toman, customerById, type DemoState, type RequestStatus } from '@/lib/demo-store'

type Section = 'requests' | 'overview' | 'customers' | 'purchase' | 'rules' | 'rewards' | 'qr'
type CustomerTab = 'card' | 'rewards' | 'history'
const navigation: { id: Section; label: string; icon: typeof House }[] = [
  { id: 'overview', label: 'نمای کلی', icon: House }, { id: 'requests', label: 'درخواست‌های مهر', icon: Stamp }, { id: 'customers', label: 'مشتریان', icon: Users }, { id: 'purchase', label: 'ثبت خرید', icon: ShoppingCart }, { id: 'rules', label: 'قوانین وفاداری', icon: FileText }, { id: 'rewards', label: 'جوایز', icon: Gift }, { id: 'qr', label: 'کدهای QR', icon: QrCode },
]
const statusLabels: Record<RequestStatus, string> = { pending: 'در انتظار', approved: 'تأیید شده', rejected: 'رد شده' }

function useDemoStore() {
  const [state, setState] = useState<DemoState>(SEED)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) setState(JSON.parse(saved) as DemoState) } catch { localStorage.removeItem(STORAGE_KEY) }
    setReady(true)
  }, [])
  useEffect(() => { if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) }, [state, ready])
  return { state, setState, ready }
}

function Brand({ light = false }: { light?: boolean }) { return <div className={`brand ${light ? 'brand-light' : ''}`}><Flower2 className="brand-flower" aria-hidden="true" /><span>کافه لیلاک</span></div> }
function DemoSwitch({ compact = false }: { compact?: boolean }) { const path = usePathname(); const customer = path?.startsWith('/c/') ?? false; return <div className={`demo-switch ${compact ? 'demo-switch-compact' : ''}`} aria-label="تغییر نمای دمو"><Link className={!customer ? 'switch-active' : ''} href="/staff">پنل کارکنان</Link><Link className={customer ? 'switch-active' : ''} href="/c/lilac">کارت مشتری</Link></div> }
function ResetButton({ onReset }: { onReset: () => void }) { return <button className="reset-button" onClick={onReset}><RotateCcw size={15} /> بازنشانی دمو</button> }
function Badge({ children, kind = 'gold' }: { children: React.ReactNode; kind?: string }) { return <span className={`badge badge-${kind}`}>{children}</span> }
function EmptyState({ text }: { text: string }) { return <div className="empty-state"><Sparkles size={22} /><p>{text}</p></div> }

export function StaffDashboard() {
  const { state, setState, ready } = useDemoStore()
  const [section, setSection] = useState<Section>('requests')
  const [filter, setFilter] = useState<RequestStatus>('pending')
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [toast, setToast] = useState('')
  const [search, setSearch] = useState('')
  const [purchaseCustomer, setPurchaseCustomer] = useState('sara')
  const [purchaseAmount, setPurchaseAmount] = useState('')
  const [rewardCustomer, setRewardCustomer] = useState('ali')
  const [mobileMenu, setMobileMenu] = useState(false)
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }
  const reset = () => { setState(SEED); setSection('requests'); setFilter('pending'); notify('دمو به وضعیت اولیه بازگشت') }
  const filtered = state.requests.filter((item) => item.status === filter)
  const requestsWithCustomer = filtered.map((request) => ({ request, customer: customerById(state, request.customerId) })).filter((item) => item.customer)
  const selected = customerById(state, purchaseCustomer)
  const previewStamps = Math.floor((Number(purchaseAmount) || 0) / state.spendingThreshold) * state.spendingStamps
  const matchingCustomers = state.customers.filter((customer) => `${customer.name} ${customer.phone}`.includes(search.trim()))
  const heading = navigation.find((item) => item.id === section)?.label ?? 'درخواست‌های مهر'
  if (!ready) return <div className="loading-screen" dir="rtl">در حال آماده‌سازی دمو…</div>

  function decide(id: string, decision: Exclude<RequestStatus, 'pending'>, why = '') {
    const current = state.requests.find((item) => item.id === id)
    if (!current || current.status !== 'pending') return
    setState((prev) => decideRequest(prev, id, decision, why))
    setRejectId(null); setReason('')
    notify(decision === 'approved' ? 'درخواست تأیید شد و مهر به کارت اضافه شد' : 'درخواست با موفقیت رد شد')
  }
  function doPurchase() {
    const amount = Number(purchaseAmount)
    if (!amount || amount <= 0) return notify('مبلغ معتبر را به تومان وارد کنید')
    setState((prev) => recordPurchase(prev, purchaseCustomer, amount)); setPurchaseAmount(''); notify(`${faNumber(previewStamps)} مهر برای خرید ثبت شد`)
  }

  return <main className="staff-shell" dir="rtl">
    <aside className={`staff-sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Brand light /><span className="demo-tag">نسخه آزمایشی</span></div>
      <nav className="staff-nav" aria-label="ناوبری پنل کارکنان">{navigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setSection(id); setMobileMenu(false) }} className={`nav-item ${section === id ? 'nav-active' : ''}`}><Icon size={20} /><span>{label}</span>{id === 'requests' && state.requests.filter((r) => r.status === 'pending').length > 0 && <span className="nav-count">{faNumber(state.requests.filter((r) => r.status === 'pending').length)}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-flower">❧</div><DemoSwitch compact /></div>
    </aside>
    {mobileMenu && <button aria-label="بستن منو" className="menu-backdrop" onClick={() => setMobileMenu(false)} />}
    <section className="staff-workspace">
      <header className="staff-topbar"><button className="mobile-menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="باز کردن منو">{mobileMenu ? <PanelRightClose /> : <Menu />}</button><div className="breadcrumbs"><span>کافه لیلاک</span><ChevronLeft size={15} /><strong>{heading}</strong></div><div className="top-actions"><DemoSwitch compact /><button className="quick-purchase" onClick={() => setSection('purchase')}><Plus size={16} /> ثبت خرید</button><ResetButton onReset={reset} /></div></header>
      <div className="staff-content">
        <div className="page-heading"><div><span className="eyebrow">باشگاه وفاداری کافه لیلاک</span><h1>{heading}</h1><p>مدیریت تجربه‌ی مشتریان در یک فضای آرام و دلنشین</p></div><span className="heading-mark">☕</span></div>
        {section === 'requests' && <section className="panel queue-panel"><div className="tabs-row">{(['pending', 'approved', 'rejected'] as RequestStatus[]).map((status) => <button key={status} className={`queue-tab ${filter === status ? 'queue-tab-active' : ''}`} onClick={() => setFilter(status)}>{statusLabels[status]} <span>{faNumber(state.requests.filter((r) => r.status === status).length)}</span></button>)}</div><div className="table-wrap"><table><thead><tr><th>مشتری</th><th>شماره موبایل</th><th>ساعت</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>{requestsWithCustomer.map(({ request, customer }) => <tr key={request.id}><td><strong>{customer!.name}</strong><span className="customer-sub">کارت وفاداری</span></td><td><span dir="ltr" className="ltr-number">{customer!.phone}</span></td><td><span dir="ltr" className="ltr-number">{request.time}</span></td><td><Badge kind={request.status}>{statusLabels[request.status]}</Badge></td><td>{request.status === 'pending' ? <div className="row-actions"><button className="action-approve" onClick={() => decide(request.id, 'approved')}><Check size={15} /> تأیید</button><button className="action-reject" onClick={() => { setRejectId(request.id); setReason('') }}><X size={15} /> رد</button></div> : <span className="muted">{request.status === 'rejected' && request.reason ? request.reason : '—'}</span>}</td></tr>)}</tbody></table>{requestsWithCustomer.length === 0 && <EmptyState text={`درخواست ${statusLabels[filter]}ی برای نمایش وجود ندارد.`} />}</div></section>}
        {section === 'overview' && <Overview state={state} setSection={setSection} />}
        {section === 'customers' && <section className="panel customer-panel"><label className="search-box"><Search size={18} /><input aria-label="جست‌وجوی مشتری" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جست‌وجو بر اساس نام یا شماره موبایل" /></label><div className="customer-grid">{matchingCustomers.map((customer) => <article className="customer-card" key={customer.id}><div className="customer-card-top"><div className="avatar-mark">{customer.name.slice(0, 1)}</div><div><h3>{customer.name}</h3><span dir="ltr" className="ltr-number">{customer.phone}</span></div><Badge>{faNumber(customer.stamps)} مهر</Badge></div><div className="customer-history"><strong>تاریخچه مهر و خرید</strong>{state.activity.filter((item) => item.customerId === customer.id).slice(0, 3).map((item) => <div key={item.id}><span>{item.detail}</span><small>{item.date}</small></div>)}{state.activity.filter((item) => item.customerId === customer.id).length === 0 && <small>هنوز فعالیتی ثبت نشده است.</small>}</div><span className="customer-purchases">{faNumber(state.purchases.filter((item) => item.customerId === customer.id).length)} خرید ثبت‌شده</span></article>)}{matchingCustomers.length === 0 && <EmptyState text="مشتری‌ای با این مشخصات پیدا نشد." />}</div></section>}
        {section === 'purchase' && <section className="panel form-panel"><div className="form-intro"><div className="form-icon"><ShoppingCart /></div><div><h2>ثبت خرید مشتری</h2><p>مهرهای خرید با توجه به قانون فعال محاسبه می‌شوند.</p></div></div><label className="field-label">انتخاب مشتری<select value={purchaseCustomer} onChange={(e) => setPurchaseCustomer(e.target.value)}>{state.customers.map((c) => <option value={c.id} key={c.id}>{c.name} · {c.phone}</option>)}</select></label><label className="field-label">مبلغ خرید <span>(تومان)</span><input inputMode="numeric" type="number" min="0" value={purchaseAmount} onChange={(e) => setPurchaseAmount(e.target.value)} placeholder="مثلاً ۴۰۰۰۰۰" /></label><div className="purchase-preview"><span>مهرهای قابل دریافت</span><strong>{faNumber(previewStamps)} مهر</strong><small>به ازای هر {toman(state.spendingThreshold)}، {faNumber(state.spendingStamps)} مهر</small></div><button className="gold-button wide-button" onClick={doPurchase}>تأیید و ثبت خرید <ArrowUpRight size={17} /></button><p className="helper-note">خرید و مهرهای حاصل از آن جداگانه در سوابق ثبت می‌شوند.</p><div className="recent-purchases"><h3>آخرین خریدها</h3>{state.purchases.slice(0, 4).map((purchase) => <div key={purchase.id}><span>{customerById(state, purchase.customerId)?.name}</span><span>{toman(purchase.amount)}</span><small>{faNumber(purchase.stamps)} مهر</small></div>)}</div></section>}
        {section === 'rules' && <Rules state={state} setState={setState} notify={notify} />}
        {section === 'rewards' && <section className="panel reward-admin"><div className="reward-display"><div className="reward-cup"><Coffee size={36} /></div><span className="eyebrow">جایزه محبوب مشتریان</span><h2>قهوه رایگان</h2><p>با جمع‌آوری ۱۰ مهر، یک قهوه مهمان ما باشید.</p><Badge>{faNumber(10)} مهر</Badge></div><div className="redeem-form"><h3>ثبت دریافت جایزه</h3><p>مشتری واجد شرایط را انتخاب کنید. تأیید، ۱۰ مهر از موجودی او کم می‌کند.</p><label className="field-label">انتخاب مشتری<select value={rewardCustomer} onChange={(e) => setRewardCustomer(e.target.value)}>{state.customers.map((c) => <option value={c.id} key={c.id}>{c.name} · {faNumber(c.stamps)} مهر</option>)}</select></label><div className="eligible-note">موجودی: <strong>{faNumber(customerById(state, rewardCustomer)?.stamps ?? 0)} مهر</strong>{(customerById(state, rewardCustomer)?.stamps ?? 0) >= 10 ? <Badge kind="approved">قابل دریافت</Badge> : <Badge kind="rejected">قفل‌شده</Badge>}</div><button disabled={(customerById(state, rewardCustomer)?.stamps ?? 0) < 10} className="gold-button wide-button" onClick={() => { setState((prev) => redeemReward(prev, rewardCustomer)); notify('جایزه ثبت شد و ۱۰ مهر کسر شد') }}>تأیید دریافت جایزه <Gift size={17} /></button><h3 className="redemption-heading">جایزه‌های دریافت‌شده</h3>{state.activity.filter((a) => a.kind === 'reward').length ? state.activity.filter((a) => a.kind === 'reward').map((a) => <div className="history-row" key={a.id}><span>{customerById(state, a.customerId)?.name}</span><small>{a.date}</small></div>) : <p className="muted">هنوز جایزه‌ای دریافت نشده است.</p>}</div></section>}
        {section === 'qr' && <section className="panel qr-panel"><div className="qr-art" aria-label="کد QR نمایشی"><div className="qr-grid">{Array.from({ length: 81 }, (_, index) => <span key={index} className={(index * 7 + index * index) % 5 < 2 || [0, 1, 2, 9, 11, 18, 19, 20, 6, 7, 8, 15, 17, 24, 25, 26, 54, 55, 56, 63, 65, 72, 73, 74].includes(index) ? 'qr-dark' : ''} />)}</div></div><div><Badge>کافه لیلاک</Badge><h2>کد درخواست مهر</h2><p>این QR در نسخه‌ی آزمایشی فقط جهت نمایش است. از پیوند زیر برای بررسی جریان مشتری استفاده کنید.</p><Link href="/c/lilac?scan=1" className="gold-button">بازکردن جریان مشتری <ArrowUpRight size={17} /></Link><p className="helper-note">کد QR واقعی و اعتبارسنجی آن در اتصال به بک‌اند فعال خواهد شد.</p></div></section>}
      </div>
    </section>
    {rejectId && <div className="dialog-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setRejectId(null) }}><section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="reject-title"><button className="dialog-close" onClick={() => setRejectId(null)} aria-label="بستن"><X /></button><div className="dialog-icon"><X /></div><h2 id="reject-title">رد درخواست مهر</h2><p>در صورت نیاز، دلیل رد درخواست را برای ثبت در سوابق وارد کنید.</p><label className="field-label">دلیل رد <span>(اختیاری)</span><textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="مثلاً درخواست تکراری است" rows={3} /></label><div className="dialog-actions"><button className="outline-button" onClick={() => setRejectId(null)}>بازگشت</button><button className="action-reject" onClick={() => decide(rejectId, 'rejected', reason.trim())}>رد درخواست</button></div></section></div>}
    {toast && <div role="status" className="toast-message"><CircleCheck size={18} />{toast}</div>}
  </main>
}

function Overview({ state, setSection }: { state: DemoState; setSection: (section: Section) => void }) {
  const items = [ { label: 'درخواست‌های در انتظار', value: state.requests.filter((r) => r.status === 'pending').length, icon: Clock3, color: 'lilac', action: 'requests' as Section }, { label: 'درخواست‌های تأییدشده', value: state.requests.filter((r) => r.status === 'approved').length, icon: CircleCheck, color: 'gold', action: 'requests' as Section }, { label: 'جایزه‌های دریافت‌شده', value: state.activity.filter((a) => a.kind === 'reward').length, icon: Gift, color: 'plum', action: 'rewards' as Section } ]
  return <><div className="stats-grid">{items.map(({ label, value, icon: Icon, color, action }) => <button className="stat-card" key={label} onClick={() => setSection(action)}><span className={`stat-icon ${color}`}><Icon /></span><span className="stat-value">{faNumber(value)}</span><span className="stat-label">{label}</span><ChevronLeft className="stat-arrow" size={16} /></button>)}</div><section className="panel overview-latest"><div className="section-title"><div><h2>فعالیت‌های اخیر</h2><p>آخرین رویدادهای باشگاه وفاداری</p></div><button className="text-link" onClick={() => setSection('requests')}>مشاهده درخواست‌ها <ChevronLeft size={15} /></button></div>{state.activity.slice(0, 5).map((item) => <div className="overview-activity" key={item.id}><span className="activity-icon">{item.kind === 'reward' ? <Gift /> : item.kind === 'purchase' ? <ShoppingCart /> : <Stamp />}</span><span><strong>{customerById(state, item.customerId)?.name}</strong><small>{item.detail}</small></span><time>{item.date.split('، ').at(-1)}</time></div>)}</section></>
}

function Rules({ state, setState, notify }: { state: DemoState; setState: React.Dispatch<React.SetStateAction<DemoState>>; notify: (message: string) => void }) {
 const [visit, setVisit] = useState(String(state.visitStamps)); const [threshold, setThreshold] = useState(String(state.spendingThreshold)); const [spending, setSpending] = useState(String(state.spendingStamps))
 useEffect(() => { setVisit(String(state.visitStamps)); setThreshold(String(state.spendingThreshold)); setSpending(String(state.spendingStamps)) }, [state.visitStamps, state.spendingThreshold, state.spendingStamps])
 return <section className="rules-grid"><article className="panel rule-card"><div className="rule-icon"><Coffee /></div><span className="eyebrow">قانون اول · مراجعه</span><h2>مهر به‌ازای هر مراجعه تأییدشده</h2><p>پس از تأیید درخواست مشتری، این تعداد مهر به کارت او اضافه می‌شود.</p><label className="field-label">تعداد مهر<input type="number" min="1" value={visit} onChange={(e) => setVisit(e.target.value)} /></label></article><article className="panel rule-card"><div className="rule-icon"><ShoppingCart /></div><span className="eyebrow">قانون دوم · خرید</span><h2>مهر به‌ازای مبلغ خرید</h2><p>مشتری با هر بار رسیدن به مبلغ تعیین‌شده، مهر دریافت می‌کند.</p><label className="field-label">آستانه خرید <span>(تومان)</span><input type="number" min="1" value={threshold} onChange={(e) => setThreshold(e.target.value)} /></label><label className="field-label">مهر به‌ازای هر آستانه<input type="number" min="1" value={spending} onChange={(e) => setSpending(e.target.value)} /></label></article><div className="rules-footer"><p>تغییرها فقط روی رویدادهای آینده اعمال می‌شوند.</p><button className="gold-button" onClick={() => { const v = Math.max(1, Number(visit) || 1); const t = Math.max(1, Number(threshold) || 1); const s = Math.max(1, Number(spending) || 1); setState((prev) => ({ ...prev, visitStamps: v, spendingThreshold: t, spendingStamps: s })); notify('قوانین وفاداری ذخیره شد') }}>ذخیره تغییرات</button></div></section>
}

export function CustomerApp() {
  const { state, setState, ready } = useDemoStore()
  const [tab, setTab] = useState<CustomerTab>('card')
  const [scanOpen, setScanOpen] = useState(false)
  const [scanned, setScanned] = useState(false)
  const [toast, setToast] = useState('')
  const customer = customerById(state, 'sara')!
  const pending = state.requests.find((r) => r.customerId === 'sara' && r.status === 'pending')
  const latestRequest = state.requests.find((r) => r.customerId === 'sara')
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }
  const reset = () => { setState(SEED); setTab('card'); notify('دمو به وضعیت اولیه بازگشت') }
  useEffect(() => { if (new URLSearchParams(window.location.search).get('scan') === '1') setScanOpen(true) }, [])
  if (!ready) return <div className="loading-screen customer-loading" dir="rtl">در حال آماده‌سازی دمو…</div>
  const nav: { id: CustomerTab; label: string; icon: typeof CreditCard }[] = [{ id: 'card', label: 'کارت من', icon: CreditCard }, { id: 'rewards', label: 'جوایز', icon: Gift }, { id: 'history', label: 'سوابق', icon: History }]
  return <main className="customer-shell" dir="rtl"><header className="customer-header"><Brand light /><div className="customer-head-actions"><span className="demo-tag">نسخه آزمایشی</span><DemoSwitch compact /><ResetButton onReset={reset} /></div></header><div className="customer-layout"><aside className="customer-aside"><div className="aside-flower">❧</div><p>هر فنجان، یک خاطره</p><span>به باشگاه وفاداری لیلاک خوش آمدید.</span></aside><section className="customer-main"><div className="customer-welcome"><div><span className="eyebrow">سلام، {customer.name}</span><h1>{tab === 'card' ? 'کارت وفاداری من' : tab === 'rewards' ? 'جوایز کافه' : 'سوابق من'}</h1></div><button className="reset-icon-button" aria-label="بازنشانی دمو" onClick={reset}><RotateCcw size={17} /></button></div>
    {tab === 'card' && <><LoyaltyCard stamps={customer.stamps} /><div className="request-status"><div className={`request-status-icon ${latestRequest?.status ?? 'pending'}`}>{latestRequest?.status === 'approved' ? <Check /> : latestRequest?.status === 'rejected' ? <X /> : <Clock3 />}</div><div><strong>{latestRequest?.status === 'approved' ? 'درخواست تأیید شد' : latestRequest?.status === 'rejected' ? 'درخواست رد شد' : 'در انتظار تأیید'}</strong><span>{latestRequest?.status === 'rejected' && latestRequest.reason ? latestRequest.reason : latestRequest?.status === 'approved' ? 'یک مهر به کارت شما اضافه شد' : `درخواست امروز، ساعت ${latestRequest?.time ?? '۱۴:۳۲'}`}</span></div><Badge kind={latestRequest?.status ?? 'pending'}>{statusLabels[latestRequest?.status ?? 'pending']}</Badge></div><button className="scan-button" disabled={!!pending} onClick={() => { setScanned(false); setScanOpen(true) }}><ScanLine size={20} />{pending ? 'درخواست شما در انتظار تأیید است' : 'اسکن کد QR'}</button><p className="customer-footnote">برای دریافت مهر، پس از مراجعه به کافه کد QR را اسکن کنید.</p></>}
    {tab === 'rewards' && <div className="customer-rewards"><article className="customer-reward-card"><div className="reward-cup"><Coffee size={32} /></div><Badge kind={customer.stamps >= 10 ? 'approved' : 'rejected'}>{customer.stamps >= 10 ? 'قابل دریافت' : 'قفل‌شده'}</Badge><h2>قهوه رایگان</h2><p>با تکمیل ۱۰ مهر، یک قهوه مهمان کافه لیلاک باشید.</p><div className="reward-progress"><span style={{ width: `${Math.min(100, customer.stamps * 10)}%` }} /></div><div className="reward-progress-label"><span>{faNumber(customer.stamps)} از ۱۰ مهر</span><span>قهوه رایگان</span></div>{customer.stamps >= 10 ? <div className="staff-code"><Gift size={19} /><span><strong>نمایش به کارکنان</strong><small>برای دریافت، این صفحه را به صندوق‌دار نشان دهید.</small></span><span className="staff-code-mark">L</span></div> : <p className="locked-note"><LockKeyhole size={15} /> {faNumber(Math.max(0, 10 - customer.stamps))} مهر دیگر تا دریافت جایزه</p>}</article></div>}
    {tab === 'history' && <section className="customer-history-list">{state.activity.filter((item) => item.customerId === 'sara').map((item) => <article className="customer-history-item" key={item.id}><span className={`history-symbol ${item.kind}`} >{item.kind === 'reward' ? <Gift /> : item.kind === 'purchase' ? <ShoppingCart /> : item.kind === 'stamp' ? <Stamp /> : <Clock3 />}</span><div><strong>{item.detail}</strong><small>{item.date}</small></div></article>)}{state.activity.filter((item) => item.customerId === 'sara').length === 0 && <EmptyState text="هنوز سابقه‌ای برای نمایش ندارید." />}</section>}
    </section></div><nav className="customer-bottom-nav" aria-label="ناوبری مشتری">{nav.map(({ id, label, icon: Icon }) => <button className={tab === id ? 'customer-nav-active' : ''} key={id} onClick={() => setTab(id)}><Icon size={21} /><span>{label}</span></button>)}</nav>
    {scanOpen && <div className="dialog-backdrop customer-dialog-backdrop"><section className="dialog-card scan-dialog" role="dialog" aria-modal="true" aria-labelledby="scan-title"><button className="dialog-close" onClick={() => setScanOpen(false)} aria-label="بستن"><X /></button><div className="scan-preview"><QrCode size={54} /></div><span className="eyebrow">کافه لیلاک</span><h2 id="scan-title">درخواست مهر جدید</h2>{pending ? <><p>درخواست شما در انتظار تأیید کارکنان کافه است.</p><div className="pending-callout"><Clock3 size={18} /> درخواست امروز، ساعت {pending.time}</div><button className="gold-button wide-button" onClick={() => setScanOpen(false)}>متوجه شدم</button></> : !scanned ? <><p>برای آزمایش جریان، کد نمایشی کافه را اسکن کنید.</p><button className="gold-button wide-button" onClick={() => setScanned(true)}><ScanLine size={18} /> شبیه‌سازی اسکن</button></> : <><div className="scanned-cafe"><CircleCheck size={19} /><span>کافه لیلاک شناسایی شد</span></div><p>درخواست شما برای دریافت مهر به کارکنان کافه ارسال می‌شود.</p><button className="gold-button wide-button" onClick={() => { setState((prev) => submitRequest(prev)); setScanOpen(false); setTab('card'); notify('درخواست مهر برای کافه لیلاک ارسال شد') }}>ارسال درخواست مهر <ArrowUpRight size={17} /></button></>}</section></div>}
    {toast && <div role="status" className="toast-message customer-toast"><CircleCheck size={18} />{toast}</div>}
  </main>
}

function LoyaltyCard({ stamps }: { stamps: number }) {
 const filled = Math.min(10, stamps)
 return <article className="loyalty-card"><div className="card-floral">❧</div><div className="loyalty-card-top"><Brand light /><span className="card-chip">LILAC CLUB</span></div><div className="stamp-grid" aria-label={`${faNumber(filled)} از ۱۰ مهر`} dir="rtl">{Array.from({ length: 10 }, (_, index) => <div className={`stamp-slot ${index < filled ? 'stamp-filled' : ''}`} key={index}>{index < filled ? <Coffee size={22} strokeWidth={2.4} /> : <span />}</div>)}</div><div className="card-summary"><strong>{faNumber(filled)} از ۱۰ مهر</strong><span>{faNumber(Math.max(0, 10 - filled))} مهر تا یک قهوه رایگان</span></div><div className="card-cardholder"><span>MEMBER</span><strong>{customerById(SEED, 'sara')?.name}</strong><span>NO. ۰۰۱ · LILAC</span></div></article>
}
