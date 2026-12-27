import React from 'react'

/** Authentic FSSAI-style Vegetarian / Non-Vegetarian mark. */
export function DietaryBadge({ veg, size = 'sm' }) {
  const boxClass = size === 'md' ? 'w-4 h-4 rounded-[4px]' : 'w-3.5 h-3.5 rounded-[3px]'
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={veg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center border-[1.5px] shrink-0 ${boxClass} ${
        veg ? 'border-herb' : 'border-red-600'
      }`}
    >
      {veg ? (
        <span className="w-1.5 h-1.5 rounded-full bg-herb" />
      ) : (
        <span
          className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-b-[6px] border-l-transparent border-r-transparent border-b-red-600"
        />
      )}
    </span>
  )
}

/** Visual 3-level spice heat indicator for Indian dishes. */
export function SpiceIndicator({ level = 0 }) {
  if (!level) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
        Mild
      </span>
    )
  }

  const labels = { 1: 'Medium', 2: 'Spicy', 3: 'Fiery' }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-terracotta">
      <span className="inline-flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((dot) => (
          <span
            key={dot}
            className={`w-1.5 h-1.5 rounded-full ${
              dot <= level ? 'bg-terracotta' : 'bg-stone-200'
            }`}
          />
        ))}
      </span>
      {labels[level] || 'Medium'}
    </span>
  )
}
