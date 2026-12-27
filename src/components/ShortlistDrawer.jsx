import React, { useState } from 'react'
import { X, Plus, Minus, Trash2, Copy, Check, Utensils } from 'lucide-react'
import { DietaryBadge } from './DietaryBadge'

export default function ShortlistDrawer({
  open,
  onClose,
  picks,
  tableNo,
  restaurantName,
  onAdd,
  onRemove,
  onClear,
  onNotifyWaiter,
}) {
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const totalItems = picks.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = picks.reduce((sum, item) => sum + item.price * item.qty, 0)

  const handleCopyList = async () => {
    const lines = [
      `${restaurantName} (Table ${tableNo})`,
      ...picks.map((item) => `• ${item.name} × ${item.qty} — ₹${item.price * item.qty}`),
      `Estimated Subtotal: ₹${subtotal}`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(lines)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors on restricted browsers
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Your Table Picks"
    >
      <div
        className="w-full sm:max-w-md bg-cream rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-sheet-up max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-stone-200/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-xl font-bold text-ink">Table Picks</h3>
              <span className="px-2 py-0.5 rounded-full bg-terracotta/10 text-terracotta text-xs font-bold">
                Table {tableNo}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Show this shortlist to your waiter when ready to order
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist"
            className="w-9 h-9 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center hover:bg-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-2.5">
          {picks.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Utensils className="w-8 h-8 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-stone-600">No dishes picked yet</p>
              <p className="text-xs text-stone-400">
                Tap &ldquo;+ Pick&rdquo; on any dish to shortlist items for your table.
              </p>
            </div>
          ) : (
            picks.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-3 border border-stone-200/80 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-1">
                    <DietaryBadge veg={item.veg} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-ink truncate">{item.name}</div>
                    <div className="text-xs text-stone-500">
                      ₹{item.price} each •{' '}
                      <span className="font-semibold text-ink">₹{item.price * item.qty}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-cream border border-stone-200 rounded-xl px-1.5 py-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove one ${item.name}`}
                    className="w-7 h-7 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-ink"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => onAdd(item.id)}
                    aria-label={`Add one ${item.name}`}
                    className="w-7 h-7 rounded-lg bg-terracotta text-white flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {picks.length > 0 && (
          <div className="p-4 bg-white border-t border-stone-200/80 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">
                Estimated Total ({totalItems} {totalItems === 1 ? 'item' : 'items'})
              </span>
              <span className="text-lg font-bold text-ink">₹{subtotal}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyList}
                className="py-2.5 px-3 rounded-xl border border-stone-300 text-ink font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-stone-50"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-herb" /> Copied List
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Dish List
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onNotifyWaiter()
                  onClose()
                }}
                className="py-2.5 px-3 rounded-xl bg-terracotta text-white font-semibold text-xs flex items-center justify-center gap-1.5 hover:opacity-95"
              >
                <Utensils className="w-4 h-4" /> Call Waiter (Table {tableNo})
              </button>
            </div>

            <button
              type="button"
              onClick={onClear}
              className="w-full py-1.5 text-xs text-stone-400 hover:text-red-600 flex items-center justify-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear shortlist
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
