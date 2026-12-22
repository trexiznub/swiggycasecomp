import { useState } from 'react'
import photos from '../data/photos.json'
import type { MenuItem, SizeLabel } from '../types'
import { DishArt } from './DishArt'

export interface Photo { src: string; title: string; author: string; license: string; licenseUrl: string; source: string }
const byItem = photos as Record<string, Photo | undefined>

/** A photo of the dish. Falls back to the portion drawing when there is no photo or it can't load. */
export default function DishPhoto({ item, size, className = '' }: { item: MenuItem; size: SizeLabel; className?: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const photo = byItem[item.id]
  return (
    <div className={`relative overflow-hidden bg-mist ${className}`}>
      {photo && state !== 'failed'
        ? <img src={photo.src} alt="" loading="lazy" decoding="async" onLoad={() => setState('ready')} onError={() => setState('failed')}
            className={`size-full object-cover transition duration-500 ${state === 'ready' ? '' : 'scale-105 opacity-0'}`} />
        : <DishArt item={item} size={size} className="mx-auto h-full p-2" />}
    </div>
  )
}
