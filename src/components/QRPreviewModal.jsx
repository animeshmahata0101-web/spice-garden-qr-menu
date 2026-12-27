import React, { useMemo, useRef, useState } from 'react'
import QRCode from 'react-qr-code'
import { X, Download, Copy, Check, Sparkles, QrCode } from 'lucide-react'

const TABLES = ['01', '02', '03', '04', '05', '06', '07', '08']

function downloadQrCard(svgEl, restaurantName, tagline, tableNo) {
  if (!svgEl) return
  const serializer = new XMLSerializer()
  let source = serializer.serializeToString(svgEl)
  if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
    source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"')
  }
  const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source)

  const img = new Image()
  img.onload = () => {
    const width = 800
    const height = 1040
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#FAF7F2'
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = '#C84B31'
    ctx.fillRect(0, 0, width, 165)

    ctx.fillStyle = '#FAF7F2'
    ctx.font = 'bold 42px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText(restaurantName, width / 2, 82)

    ctx.fillStyle = '#FDE68A'
    ctx.font = '500 22px Arial, sans-serif'
    ctx.fillText(tagline.slice(0, 48), width / 2, 126)

    // White QR card container (compatible across older mobile WebViews)
    ctx.fillStyle = '#FFFFFF'
    ctx.strokeStyle = '#E7E5E4'
    ctx.lineWidth = 3
    const x = 130
    const y = 225
    const w = 540
    const h = 560
    const r = 32
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    ctx.drawImage(img, 180, 265, 440, 440)

    ctx.fillStyle = '#1C1917'
    ctx.font = 'bold 30px Arial, sans-serif'
    ctx.fillText(`TABLE ${tableNo}`, width / 2, 756)

    ctx.fillStyle = '#1C1917'
    ctx.font = 'bold 32px Arial, sans-serif'
    ctx.fillText('SCAN FOR DIGITAL MENU', width / 2, 865)

    ctx.fillStyle = '#78716C'
    ctx.font = '22px Arial, sans-serif'
    ctx.fillText('Point your phone camera at the QR code', width / 2, 912)

    const link = document.createElement('a')
    const slug = restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'restaurant'
    link.download = `${slug}-table-${tableNo}-qr.png`
    link.href = canvas.toDataURL('image/png')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  img.src = svgUrl
}

export default function QRPreviewModal({
  open,
  onClose,
  restaurant,
  tableNo,
  onChangeTable,
  onUpdateRestaurant,
}) {
  const qrWrapRef = useRef(null)
  const [copied, setCopied] = useState(false)
  const [nameInput, setNameInput] = useState(restaurant.name)
  const [taglineInput, setTaglineInput] = useState(restaurant.tagline)
  const [cityInput, setCityInput] = useState(restaurant.city)

  const shareUrl = useMemo(() => {
    const url = new URL(window.location.href)
    url.search = ''
    url.hash = ''
    if (restaurant.name !== 'The Spice Garden') {
      url.searchParams.set('name', restaurant.name)
    }
    if (restaurant.tagline !== 'Modern Indian & Multi-Cuisine Kitchen') {
      url.searchParams.set('tagline', restaurant.tagline)
    }
    if (restaurant.city !== 'Park Street, Kolkata') {
      url.searchParams.set('city', restaurant.city)
    }
    url.searchParams.set('table', tableNo)
    return url.toString()
  }, [restaurant, tableNo])

  if (!open) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleApplyBranding = (e) => {
    e.preventDefault()
    onUpdateRestaurant({
      name: nameInput.trim() || 'The Spice Garden',
      tagline: taglineInput.trim() || 'Modern Indian & Multi-Cuisine Kitchen',
      city: cityInput.trim() || 'Park Street, Kolkata',
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="QR Code Preview and Customizer"
    >
      <div
        className="w-full sm:max-w-md bg-cream rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-sheet-up max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-stone-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Table QR &amp; Demo Setup</h3>
              <p className="text-[11px] text-stone-500">
                Download printable QR or preview any restaurant name
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR preview"
            className="w-9 h-9 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center hover:bg-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Table Tent Card Preview */}
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card overflow-hidden">
            <div className="bg-terracotta text-white px-4 py-3 text-center">
              <div className="font-display text-lg font-bold leading-tight">{restaurant.name}</div>
              <div className="text-[11px] text-amber-100 mt-0.5">{restaurant.tagline}</div>
            </div>

            <div className="p-5 flex flex-col items-center">
              <div
                ref={qrWrapRef}
                className="p-3.5 bg-white rounded-2xl border border-stone-200 shadow-sm"
              >
                <QRCode value={shareUrl} size={164} fgColor="#1C1917" bgColor="#FFFFFF" />
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-stone-200 text-xs font-bold text-ink">
                TABLE {tableNo} • SCAN FOR MENU
              </div>

              {/* Quick table switcher */}
              <div className="mt-3 flex items-center gap-1.5 flex-wrap justify-center">
                {TABLES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChangeTable(t)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                      t === tableNo
                        ? 'bg-ink text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    T{t}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 w-full mt-4">
                <button
                  type="button"
                  onClick={() =>
                    downloadQrCard(
                      qrWrapRef.current?.querySelector('svg'),
                      restaurant.name,
                      restaurant.tagline,
                      tableNo
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-terracotta text-white font-semibold text-xs flex items-center justify-center gap-1.5 hover:opacity-95"
                >
                  <Download className="w-4 h-4" /> Save QR PNG
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="py-2.5 px-3 rounded-xl border border-stone-300 bg-white text-ink font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-stone-50"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-herb" /> Link Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy Demo Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Customize for client pitch */}
          <form
            onSubmit={handleApplyBranding}
            className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Sparkles className="w-3.5 h-3.5 text-terracotta" />
              Customize for a Client Restaurant
            </div>
            <p className="text-[11px] text-stone-500 -mt-1">
              Enter a prospect&apos;s restaurant name, apply, then copy the demo link to send on
              WhatsApp.
            </p>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Royal Tadka Kitchen"
                  className="w-full rounded-xl border border-stone-200 bg-cream/60 px-3 py-2 text-xs text-ink focus:outline-none focus:border-terracotta"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={taglineInput}
                    onChange={(e) => setTaglineInput(e.target.value)}
                    placeholder="Multi-Cuisine Dining"
                    className="w-full rounded-xl border border-stone-200 bg-cream/60 px-3 py-2 text-xs text-ink focus:outline-none focus:border-terracotta"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="City / Area"
                    className="w-full rounded-xl border border-stone-200 bg-cream/60 px-3 py-2 text-xs text-ink focus:outline-none focus:border-terracotta"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ink text-white font-semibold text-xs hover:opacity-90 transition"
            >
              Apply Restaurant Name &amp; Update QR Link
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
