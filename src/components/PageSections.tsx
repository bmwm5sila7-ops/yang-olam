import {
  Building2,
  CheckCircle2,
  Cpu,
  MapPin,
  Navigation,
  Network,
  Send,
  Users,
  Zap,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  ABOUT_CONCEPTS,
  CITY_LANDMARKS,
  NAV_ITEMS,
  TECH_FEATURES,
  type AboutConcept,
} from '../data/cityData';

interface PageSectionsProps {
  onFocusLandmark: (landmarkId: string) => void;
  onNavigate: (sectionId: string) => void;
}

function renderConceptIcon(name: AboutConcept['iconName']) {
  const cls = 'h-5 w-5 text-cyan-600 dark:text-cyan-400';
  switch (name) {
    case 'building':
      return <Building2 className={cls} />;
    case 'navigation':
      return <Navigation className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'network':
      return <Network className={cls} />;
    case 'users':
      return <Users className={cls} />;
  }
}

export function PageSections({ onFocusLandmark, onNavigate }: PageSectionsProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError('Iltimos, barcha maydonlarni to‘ldiring.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-slate-50 dark:bg-[#050814] text-slate-900 dark:text-slate-100 transition-colors">
      {/* 1. SHAHAR HAQIDA */}
      <section
        id="about"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            Konseptual qarash · Barqaror urbanistika
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Kelajak qanday bo‘lishi mumkin?
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            MY WORLD — zamonaviy shaharsozlik, ekologik energiya va aqlli
            raqamli yechimlar uyg‘unligini ko‘rsatuvchi konseptual kelajak shahri
            modeli.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ABOUT_CONCEPTS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0A1024] p-6 transition-colors hover:border-cyan-500/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 dark:bg-cyan-500/10">
                    {renderConceptIcon(item.iconName)}
                  </div>
                  <span className="font-mono-nums text-xs font-semibold text-slate-400 dark:text-slate-500">
                    {item.index}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-cyan-700 dark:text-cyan-400">
                  {item.summary}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.detail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. HUDUDLAR */}
      <section
        id="districts"
        className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#070C1D]/70"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                5 ta asosiy nuqta · Interaktiv navigatsiya
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Shahar hududlari va diqqatga sazovor joylar
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Istalgan hududni tanlang va 3D kamerani bevosita o‘sha nuqtaga
                yo‘naltiring.
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CITY_LANDMARKS.map((landmark) => (
              <article
                key={landmark.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1228] p-6 transition-colors hover:border-cyan-500/60"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono-nums font-semibold text-cyan-600 dark:text-cyan-400">
                      {landmark.zoneCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{landmark.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{landmark.heightLabel}</span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
                    {landmark.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {landmark.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {landmark.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onFocusLandmark(landmark.id)}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-cyan-600 px-4 text-xs font-semibold text-white hover:bg-cyan-600 dark:hover:bg-cyan-500 transition-colors cursor-pointer"
                  >
                    <MapPin className="h-4 w-4" />
                    Kamerani shu yerga olib borish
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TEXNOLOGIYALAR */}
      <section
        id="technologies"
        className="border-t border-slate-200/80 dark:border-slate-800/80 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            WebGL va Three.js arxitekturasi
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Shaharni harakatga keltiruvchi texnologiyalar
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Haqiqiy 3D sahna, samarali instancing va moslashuvchan yoritish
            tizimi barcha qurilmalarda ravon ishlashni ta’minlaydi.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {TECH_FEATURES.map((tech) => (
            <div
              key={tech.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1024] p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <Cpu className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    <span>{tech.subtitle}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold">
                    {tech.title}
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {tech.metricLabel}
                  </span>
                  <span className="font-mono-nums text-sm font-bold text-cyan-600 dark:text-cyan-400">
                    {tech.metricValue}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tech.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. ALOQA */}
      <section
        id="contact"
        className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#070C1D]/70"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                Fikr va takliflar
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Loyiha bo‘yicha bog‘laning
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                MY WORLD 3D shahri konsepti, yangi hududlar qo‘shish yoki dizayn
                takliflaringiz bo‘lsa, xabar qoldiring.
              </p>

              <div className="mt-6 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <p>Loyiha formati: Interaktiv 3D Web tajriba</p>
                <p>Hududlar soni: 5 ta asosiy markaz va ko‘p qatlamli havo yo‘llari</p>
                <p>Moslashuv: Kompyuter, planshet va mobil ekranlar</p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1228] p-6 sm:p-8"
              >
                {submitted ? (
                  <div className="py-6 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                    <h3 className="mt-3 font-display text-xl font-bold">
                      Xabaringiz qabul qilindi
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Taklifingiz uchun rahmat! Istasangiz yana 3D shaharni
                      tomosha qilishga qaytishingiz mumkin.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-cyan-600 px-5 text-xs font-semibold text-white hover:bg-cyan-500 cursor-pointer"
                    >
                      Yangi xabar yuborish
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Ismingiz
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Masalan, Sardor"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Elektron pochta
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="siz@example.uz"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Xabar matni
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Fikr yoki taklifingizni yozing..."
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cyan-600 px-6 text-sm font-semibold text-white hover:bg-cyan-500 transition-colors cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      Xabarni yuborish
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-100/70 dark:bg-[#040712]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-display text-base font-bold">MY WORLD</span>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Futuristik 3D kelajak shahri konseptual veb-tajribasi
            </p>
          </div>

          <nav aria-label="Pastki menyu" className="flex flex-wrap gap-5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className="text-xs font-medium text-slate-600 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
