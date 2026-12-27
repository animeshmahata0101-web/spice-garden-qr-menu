import React, { useEffect, useMemo, useState } from 'react'
import {
  Search,
  X,
  Star,
  MapPin,
  Clock,
  Wifi,
  BellRing,
  QrCode,
  Sparkles,
  Plus,
  Minus,
  Share2,
  Check,
  ChevronRight,
  UtensilsCrossed,
} from 'lucide-react'
import { CATEGORIES, DEFAULT_RESTAURANT, MENU_ITEMS } from './data/menuData'
import { DietaryBadge, SpiceIndicator } from './components/DietaryBadge'
import DishModal from './components/DishModal'
import ShortlistDrawer from './components/ShortlistDrawer'
import QRPreviewModal from './components/QRPreviewModal'

function readUrlOverrides() {
  if (typeof window === 'undefined') return { restaurant: DEFAULT_RESTAURANT, table: '04' }
  const params = new URLSearchParams(window.location.search)
  return {
    restaurant: {
      ...DEFAULT_RESTAURANT,
      name: params.get('name')?.trim() || DEFAULT_RESTAURANT.name,
      tagline: params.get('tagline')?.trim() || DEFAULT_RESTAURANT.tagline,
      city: params.get('city')?.trim() || DEFAULT_RESTAURANT.city,
    },
    table: (params.get('table')?.trim() || '04').padStart(2, '0').slice(0, 4),
  }
}

export default function App() {
  const initial = useMemo(() => readUrlOverrides(), [])
  const [restaurant, setRestaurant] = useState(initial.restaurant)
  const [tableNo, setTableNo] = useState(initial.table)
  const [search, setSearch] = useState('')
  const [dietFilter, setDietFilter] = useState('all') // 'all' | 'veg' | 'nonveg' | 'bestseller'
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedDish, setSelectedDish] = useState(null)
  const [picksMap, setPicksMap] = useState({})
  const [shortlistOpen, setShortlistOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [wifiOpen, setWifiOpen] = useState(false)
  const [wifiCopied, setWifiCopied] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.title = `${restaurant.name} — Digital QR Menu`
  }, [restaurant.name])

  const showToast = (message) => {
    setToast(message)
    window.clearTimeout(window.__qrMenuToastTimer)
    window.__qrMenuToastTimer = window.setTimeout(() => setToast(null), 2600)
  }

  const addPick = (id) => {
    setPicksMap((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
  }

  const removePick = (id) => {
    setPicksMap((prev) => {
      const next = { ...prev }
      if ((next[id] || 0) <= 1) {
        delete next[id]
      } else {
        next[id] -= 1
      }
      return next
    })
  }

  const clearPicks = () => setPicksMap({})

  const picksList = useMemo(() => {
    return Object.entries(picksMap)
      .map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id)
        return item ? { ...item, qty } : null
      })
      .filter(Boolean)
  }, [picksMap])

  const totalPicksCount = picksList.reduce((sum, i) => sum + i.qty, 0)
  const totalPicksPrice = picksList.reduce((sum, i) => sum + i.price * i.qty, 0)

  const specials = useMemo(() => MENU_ITEMS.filter((item) => item.chefSpecial), [])

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return MENU_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false
      if (dietFilter === 'veg' && !item.veg) return false
      if (dietFilter === 'nonveg' && item.veg) return false
      if (dietFilter === 'bestseller' && !item.bestseller) return false
      if (q) {
        const hay = `${item.name} ${item.description} ${item.pairing || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [activeCategory, dietFilter, search])

  const groupedSections = useMemo(() => {
    const catsToShow =
      activeCategory === 'all'
        ? CATEGORIES
        : CATEGORIES.filter((cat) => cat.id === activeCategory)

    return catsToShow
      .map((cat) => ({
        ...cat,
        items: filteredItems.filter((item) => item.category === cat.id),
      }))
      .filter((section) => section.items.length > 0)
  }, [activeCategory, filteredItems])

  const handleCallWaiter = () => {
    showToast(`Demo: Waiter notified for Table ${tableNo}`)
  }

  const handleShareMenu = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${restaurant.name} — Digital QR Menu`,
          text: `Check out the digital QR menu for ${restaurant.name}`,
          url,
        })
        return
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      showToast('Menu link copied to clipboard!')
    } catch {
      setQrOpen(true)
    }
  }

  const handleCopyWifi = async () => {
    try {
      await navigator.clipboard.writeText(restaurant.wifiPass)
      setWifiCopied(true)
      setTimeout(() => setWifiCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="min-h-screen bg-stone-100/80 pb-28">
      <div className="max-w-xl mx-auto min-h-screen bg-cream shadow-soft relative">
        {/* Hero Banner */}
        <header className="relative h-56 sm:h-64 overflow-hidden bg-stone-900">
          <img
            src={restaurant.heroImage}
            alt={restaurant.name}
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/45" />

          {/* Top Bar */}
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white text-xs font-semibold hover:bg-black/65 transition"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Table {tableNo}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShareMenu}
                aria-label="Share menu link"
                className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/65 transition"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-ink text-xs font-bold shadow-sm hover:bg-stone-100 transition"
              >
                <QrCode className="w-3.5 h-3.5 text-terracotta" />
                QR &amp; Customize
              </button>
            </div>
          </div>

          {/* Restaurant Title Overlay */}
          <div className="absolute bottom-5 left-4 right-4 text-white">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/15 text-[11px] font-medium mb-2">
              <Sparkles className="w-3 h-3 text-amber-300" />
              Digital QR Menu Demo
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-none">
              {restaurant.name}
            </h1>
            <p className="text-xs sm:text-sm text-stone-200 mt-1.5">{restaurant.tagline}</p>
          </div>
        </header>

        {/* Restaurant Info & Utility Strip */}
        <section className="px-4 -mt-3 relative z-10">
          <div className="bg-white rounded-2xl border border-stone-200/80 shadow-card p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-3 text-stone-600 flex-wrap">
                <span className="inline-flex items-center gap-1 font-semibold text-ink">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {restaurant.rating}
                  <span className="font-normal text-stone-400">({restaurant.reviewCount})</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-terracotta" />
                  {restaurant.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  {restaurant.hours}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-herb text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-herb" /> Open Now
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setWifiOpen(true)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-cream hover:bg-stone-200/60 text-xs font-semibold text-ink transition"
              >
                <Wifi className="w-3.5 h-3.5 text-terracotta" /> Free Guest Wi-Fi
              </button>
              <button
                type="button"
                onClick={handleCallWaiter}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-terracotta/10 hover:bg-terracotta/15 text-xs font-semibold text-terracotta transition"
              >
                <BellRing className="w-3.5 h-3.5" /> Call Waiter (T{tableNo})
              </button>
            </div>
          </div>
        </section>

        {/* Chef's Specials Carousel */}
        {!search && activeCategory === 'all' && dietFilter === 'all' && (
          <section className="mt-5">
            <div className="px-4 flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-saffron" />
                <h2 className="font-display text-lg font-bold text-ink">Today&apos;s Specials</h2>
              </div>
              <span className="text-[11px] font-medium text-stone-400 flex items-center gap-0.5">
                Swipe <ChevronRight className="w-3 h-3" />
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1 snap-x snap-mandatory">
              {specials.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => setSelectedDish(dish)}
                  className="snap-start shrink-0 w-52 bg-white rounded-2xl border border-stone-200/80 shadow-card overflow-hidden text-left group hover:border-terracotta/40 transition"
                >
                  <div className="relative aspect-[16/10] bg-stone-200 overflow-hidden">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-400/95 text-ink text-[10px] font-bold">
                      Chef&apos;s Pick
                    </span>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center gap-1.5">
                      <DietaryBadge veg={dish.veg} />
                      <span className="font-bold text-xs text-ink truncate">{dish.name}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-sm font-bold text-terracotta">₹{dish.price}</span>
                      <SpiceIndicator level={dish.spice} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Sticky Search + Dietary + Category Filters */}
        <div className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-stone-200/80 mt-4 pt-3 pb-2.5 px-4 space-y-2.5">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes (e.g. Paneer, Biryani, Chai)..."
              className="w-full bg-white border border-stone-200/90 rounded-xl pl-10 pr-9 py-2.5 text-sm text-ink placeholder:text-stone-400 focus:outline-none focus:border-terracotta shadow-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dietary Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'veg', label: 'Pure Veg', vegDot: true },
              { id: 'nonveg', label: 'Non-Veg', nonVegDot: true },
              { id: 'bestseller', label: 'Bestsellers ★' },
            ].map((pill) => {
              const active = dietFilter === pill.id
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setDietFilter(pill.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  {pill.vegDot && <DietaryBadge veg />}
                  {pill.nonVegDot && <DietaryBadge veg={false} />}
                  {pill.label}
                </button>
              )
            })}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeCategory === 'all'
                  ? 'bg-terracotta text-white shadow-sm'
                  : 'bg-stone-200/60 text-stone-600 hover:bg-stone-200'
              }`}
            >
              All ({MENU_ITEMS.length})
            </button>
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-terracotta text-white shadow-sm'
                      : 'bg-stone-200/60 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {cat.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Menu List */}
        <main className="px-4 pt-4 space-y-6">
          {groupedSections.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-8 text-center space-y-2">
              <UtensilsCrossed className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-ink">No matching dishes found</p>
              <p className="text-xs text-stone-500">
                Try clearing your search or switching back to All Items.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setDietFilter('all')
                  setActiveCategory('all')
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            groupedSections.map((section) => (
              <section key={section.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-ink">{section.name}</h2>
                  <span className="text-xs font-semibold text-stone-400">
                    {section.items.length} {section.items.length === 1 ? 'dish' : 'dishes'}
                  </span>
                </div>

                <div className="space-y-3">
                  {section.items.map((dish) => {
                    const qty = picksMap[dish.id] || 0
                    return (
                      <article
                        key={dish.id}
                        className="bg-white rounded-2xl border border-stone-200/80 p-3.5 shadow-card flex gap-3.5 justify-between items-stretch hover:border-terracotta/30 transition"
                      >
                        {/* Left Info */}
                        <div
                          className="flex-1 min-w-0 flex flex-col justify-between cursor-pointer"
                          onClick={() => setSelectedDish(dish)}
                        >
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <DietaryBadge veg={dish.veg} />
                              {dish.bestseller && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                                  Bestseller
                                </span>
                              )}
                              {dish.chefSpecial && (
                                <span className="px-1.5 py-0.5 rounded bg-terracotta/10 text-terracotta text-[10px] font-bold">
                                  Chef&apos;s Special
                                </span>
                              )}
                            </div>

                            <h3 className="font-bold text-[15px] text-ink mt-1.5 leading-snug">
                              {dish.name}
                            </h3>

                            <div className="flex items-center gap-2.5 mt-1">
                              <span className="font-bold text-sm text-ink">₹{dish.price}</span>
                              <span className="text-stone-300">•</span>
                              <SpiceIndicator level={dish.spice} />
                            </div>

                            <p className="text-xs text-stone-500 mt-1.5 line-clamp-2 leading-relaxed">
                              {dish.description}
                            </p>
                          </div>

                          <div className="text-[11px] text-stone-400 font-medium mt-2">
                            {dish.serves} • Tap for details
                          </div>
                        </div>

                        {/* Right Thumbnail + Pick Button */}
                        <div className="w-28 shrink-0 flex flex-col items-center">
                          <button
                            type="button"
                            onClick={() => setSelectedDish(dish)}
                            className="w-28 h-24 rounded-xl overflow-hidden bg-stone-200 relative group"
                          >
                            <img
                              src={dish.image}
                              alt={dish.name}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          </button>

                          {qty > 0 ? (
                            <div className="-mt-3 relative z-10 flex items-center bg-terracotta text-white rounded-xl shadow-md px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() => removePick(dish.id)}
                                aria-label={`Remove ${dish.name}`}
                                className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-black/15"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-5 text-center text-xs font-bold">{qty}</span>
                              <button
                                type="button"
                                onClick={() => addPick(dish.id)}
                                aria-label={`Add ${dish.name}`}
                                className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-black/15"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addPick(dish.id)}
                              className="-mt-3 relative z-10 px-4 py-1.5 rounded-xl bg-white border border-terracotta/40 text-terracotta font-bold text-xs shadow-md hover:bg-terracotta hover:text-white transition flex items-center gap-1"
                            >
                              <Plus className="w-3 h-3" /> Pick
                            </button>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            ))
          )}

          {/* Demo Footer */}
          <footer className="pt-4 pb-8 text-center space-y-2 border-t border-stone-200/80">
            <p className="text-xs text-stone-500">
              All prices in INR • Taxes extra as applicable • Zero app download required
            </p>
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta hover:underline"
            >
              <QrCode className="w-3.5 h-3.5" /> Generate Table QR or Customize Restaurant Name
            </button>
          </footer>
        </main>

        {/* Floating Table Picks Bar */}
        {totalPicksCount > 0 && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[33rem] z-40">
            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              className="w-full bg-ink text-white rounded-2xl px-4 py-3.5 shadow-2xl flex items-center justify-between gap-3 hover:bg-stone-800 transition"
            >
              <div className="flex items-center gap-2.5 text-left">
                <span className="w-8 h-8 rounded-xl bg-terracotta text-white font-bold text-xs flex items-center justify-center">
                  {totalPicksCount}
                </span>
                <div>
                  <div className="text-xs font-bold">Table {tableNo} Picks • ₹{totalPicksPrice}</div>
                  <div className="text-[11px] text-stone-300">
                    Tap to show list to your waiter
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                View Picks <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-ink text-white text-xs font-semibold shadow-xl flex items-center gap-2 animate-sheet-up whitespace-nowrap">
            <Check className="w-4 h-4 text-emerald-400" />
            {toast}
          </div>
        )}

        {/* Wi-Fi Modal */}
        {wifiOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
            onClick={() => setWifiOpen(false)}
          >
            <div
              className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-2xl space-y-4 animate-sheet-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center">
                    <Wifi className="w-4 h-4" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-ink">Guest Wi-Fi</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setWifiOpen(false)}
                  className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-cream rounded-2xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Network</span>
                  <span className="font-bold text-ink">{restaurant.wifiName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Password</span>
                  <span className="font-bold text-ink font-mono">{restaurant.wifiPass}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyWifi}
                className="w-full py-2.5 rounded-xl bg-terracotta text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                {wifiCopied ? (
                  <>
                    <Check className="w-4 h-4" /> Password Copied!
                  </>
                ) : (
                  'Copy Wi-Fi Password'
                )}
              </button>
            </div>
          </div>
        )}

        <DishModal
          dish={selectedDish}
          quantity={selectedDish ? picksMap[selectedDish.id] || 0 : 0}
          onClose={() => setSelectedDish(null)}
          onAdd={addPick}
          onRemove={removePick}
        />

        <ShortlistDrawer
          open={shortlistOpen}
          onClose={() => setShortlistOpen(false)}
          picks={picksList}
          tableNo={tableNo}
          restaurantName={restaurant.name}
          onAdd={addPick}
          onRemove={removePick}
          onClear={clearPicks}
          onNotifyWaiter={handleCallWaiter}
        />

        <QRPreviewModal
          open={qrOpen}
          onClose={() => setQrOpen(false)}
          restaurant={restaurant}
          tableNo={tableNo}
          onChangeTable={setTableNo}
          onUpdateRestaurant={(next) => {
            setRestaurant((prev) => ({ ...prev, ...next }))
            showToast(`Updated preview for ${next.name}`)
          }}
        />
      </div>
    </div>
  )
}
