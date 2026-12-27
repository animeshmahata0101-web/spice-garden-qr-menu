import React from 'react'
import { X, Clock, Users, Sparkles, Plus, Minus, Check, AlertCircle } from 'lucide-react'
import { DietaryBadge, SpiceIndicator } from './DietaryBadge'

export default function DishModal({ dish, quantity = 0, onClose, onAdd, onRemove }) {
  if (!dish) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={dish.name}
    >
      <div
        className="w-full sm:max-w-md bg-cream rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-sheet-up max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/10] w-full bg-stone-200 shrink-0">
          <img
            src={dish.image}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center backdrop-blur-sm hover:bg-black/75 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            {dish.chefSpecial && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-400 text-ink shadow-sm">
                <Sparkles className="w-3 h-3" /> Chef&apos;s Special
              </span>
            )}
            {dish.bestseller && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-terracotta text-white shadow-sm">
                Bestseller
              </span>
            )}
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <DietaryBadge veg={dish.veg} size="md" />
                <SpiceIndicator level={dish.spice} />
              </div>
              <h3 className="font-display text-2xl font-bold text-ink leading-tight">
                {dish.name}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl font-bold text-ink">₹{dish.price}</div>
              <div className="text-[11px] text-stone-500">excl. taxes</div>
            </div>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed">{dish.description}</p>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2 bg-white border border-stone-200/80 rounded-xl px-3 py-2.5">
              <Users className="w-4 h-4 text-terracotta shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  Portion
                </div>
                <div className="text-xs font-semibold text-ink">{dish.serves}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white border border-stone-200/80 rounded-xl px-3 py-2.5">
              <Clock className="w-4 h-4 text-terracotta shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold">
                  Prep Time
                </div>
                <div className="text-xs font-semibold text-ink">{dish.prepTime}</div>
              </div>
            </div>
          </div>

          {dish.pairing && (
            <div className="bg-amber-50/90 border border-amber-200/80 rounded-xl px-3.5 py-2.5 text-xs text-amber-950">
              <span className="font-semibold">Pairs great with: </span>
              {dish.pairing}
            </div>
          )}

          {dish.allergens?.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap text-xs text-stone-500">
              <AlertCircle className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <span>Contains:</span>
              {dish.allergens.map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700 font-medium text-[11px]"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 pt-3 border-t border-stone-200/80 bg-white flex items-center justify-between gap-3">
          {quantity > 0 ? (
            <>
              <div className="flex items-center gap-2 bg-cream border border-stone-200 rounded-xl px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => onRemove(dish.id)}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-ink hover:bg-stone-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-7 text-center font-bold text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => onAdd(dish.id)}
                  aria-label="Increase quantity"
                  className="w-8 h-8 rounded-lg bg-terracotta text-white flex items-center justify-center hover:opacity-95"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl bg-ink text-white font-semibold text-sm flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Saved to Table Picks (₹{dish.price * quantity})
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(dish.id)}
              className="w-full py-3.5 px-4 rounded-xl bg-terracotta text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.99] transition"
            >
              <Plus className="w-4 h-4" /> Add to Table Picks • ₹{dish.price}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
