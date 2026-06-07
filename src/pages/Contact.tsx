import { MapPin, Phone, Clock } from 'lucide-react'

const PHONE_NUMBER = '0500000000'
const MAPS_URL = 'https://maps.google.com'

export default function Contact() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-amber-300/15 bg-white/5 p-6">
        <div className="font-[Changa] text-2xl font-bold text-zinc-50">التواصل</div>
        <div className="mt-2 text-sm leading-7 text-zinc-300">
          عدّل بيانات التواصل لاحقاً حسب معلومات ورشتك (الهاتف/الموقع).
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-amber-300/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Phone className="size-4 text-amber-200" />
            الهاتف
          </div>
          <div className="mt-3 text-sm text-zinc-300">{PHONE_NUMBER}</div>
          <div className="mt-4 flex gap-2">
            <a
              href={`tel:${PHONE_NUMBER}`}
              className="rounded-2xl border border-amber-300/15 bg-black/30 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-black/50"
            >
              اتصال
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-amber-300/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Clock className="size-4 text-amber-200" />
            ساعات العمل
          </div>
          <div className="mt-3 text-sm text-zinc-300">السبت - الخميس: 9 ص إلى 9 م</div>
          <div className="mt-1 text-sm text-zinc-400">الجمعة: إجازة</div>
        </div>

        <div className="rounded-3xl border border-amber-300/10 bg-white/5 p-5 md:col-span-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <MapPin className="size-4 text-amber-200" />
            الموقع
          </div>
          <div className="mt-3 text-sm text-zinc-300">
            ضع رابط خرائط جوجل لموقع الورشة هنا.
          </div>
          <div className="mt-4">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-amber-300/15 bg-black/30 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-black/50"
            >
              فتح الخرائط
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

