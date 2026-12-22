import type { Photo } from '../components/DishPhoto'
import { getItem } from '../data'
import photos from '../data/photos.json'

export default function Credits() {
  return (
    <section className="mx-auto max-w-3xl rounded-3xl bg-white p-5 sm:p-8">
      <h1 className="font-extrabold tracking-tight text-2xl leading-none">Photo credits</h1>
      <p className="pt-3 text-[15px] text-muted">Dish photos come from Wikimedia Commons and are cropped to fit. They show the kind of dish, not a restaurant’s actual plate.</p>
      <ul className="pt-4 text-[15px]">
        {Object.entries(photos as Record<string, Photo>).map(([id, p]) => (
          <li key={id} className="border-t border-line py-2.5 break-words">
            <b>{getItem(id).name}</b>: <a className="underline underline-offset-2 hover:text-brand" href={p.source}>{p.title}</a> by {p.author},{' '}
            {p.licenseUrl ? <a className="underline underline-offset-2 hover:text-brand" href={p.licenseUrl}>{p.license}</a> : p.license}
          </li>
        ))}
      </ul>
    </section>
  )
}
