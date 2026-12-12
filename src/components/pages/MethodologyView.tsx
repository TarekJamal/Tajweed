'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  FileText,
  History,
  Info,
  Library,
  Mic2,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { FadeIn } from '@/components/ui/AnimationWrapper';
import { arNumber } from '@/lib/utils';

const references = [
  {
    title: 'متن تحفة الأطفال',
    author: 'سليمان الجمزوري',
    scope: 'أحكام النون الساكنة والتنوين، والميم الساكنة، والمدود، واللامات، والوقف.',
    note: 'أصل مختصر منظوم، اعتمدنا ترتيبه في أغلب وحدات الأحكام.',
  },
  {
    title: 'المقدمة الجزرية',
    author: 'ابن الجزري',
    scope: 'المخارج والصفات، وضبط الأداء، وأصول التلاوة.',
    note: 'مرجع أصلي في وصف المخارج والصفات اللازمة والعارضة.',
  },
  {
    title: 'التمهيد في علم التجويد',
    author: 'ابن الجزري',
    scope: 'أصول التجويد وعلله ومقادير المدود.',
    note: 'اعتُمد في تفسير العلل والمقادير وربطها بالأمثلة.',
  },
  {
    title: 'الرسم العثماني',
    author: 'النص القرآني',
    scope: 'ضبط رسم الكلمات وعلامات الوقف في سور التطبيق.',
    note: 'النسخة الحالية تحتاج مطابقة نهائية بمصحف معتمد قبل الاعتماد التعليمي الرسمي.',
  },
];

const reviewRows = [
  {
    area: 'الحروف والمخارج والصفات',
    status: 'مراجعة داخلية',
    detail: 'مطابقة مع المقدمة الجزرية وترتيب المخارج السبعة عشر.',
  },
  {
    area: 'أحكام النون والميم والمدود واللامات',
    status: 'مراجعة داخلية',
    detail: 'مطابقة مع متن تحفة الأطفال والأمثلة القرآنية.',
  },
  {
    area: 'الوقف والابتداء وهمزة الوصل',
    status: 'مراجعة داخلية',
    detail: 'شرح مبسّط للمبتدئين، ويحتاج تفصيلًا أوسع في المرحلة القادمة.',
  },
  {
    area: 'مراجعة مقرئ مجاز',
    status: 'بانتظار المراجعة',
    detail: 'لم تُنجز بعد. هذه مسؤولية بشرية خارج نطاق الإصدار الحالي.',
  },
  {
    area: 'النص القرآني والتلاوات',
    status: 'بانتظار التحقق النهائي',
    detail: 'يجب مطابقة النص بمصحف معتمد والتحقق من ترخيص إعادة نشر التلاوات.',
  },
];

const principles = [
  'التدرّج: الحروف، ثم المخارج، ثم الصفات، ثم الأحكام، ثم التطبيق القرآني.',
  'كل حكم يعرض تعريفه وحروفه وكيفية أدائه ومثالًا قرآنيًا وتنبيهًا عمليًا.',
  'الأمثلة من القرآن الكريم، والشرح بلغة عربية مبسّطة تناسب المبتدئ.',
  'التلوين والعلامات البصرية أدوات مساعدة، ولا تُغني عن السماع للمقرئ والمشافهة.',
  'لا نُنسب التطبيق إلى جهة إقراء أو إجازة، ولا نمنح شهادة شرعية.',
];

export function MethodologyView() {
  return (
    <div className="readable-text">
      <PageHeader
        eyebrow="المنهج والمراجع"
        title="كيف بُني هذا المحتوى؟"
        description="نوضّح هنا المصادر التي اعتمدنا عليها، وحدود المراجعة العلمية، وما يجب التحقق منه قبل الاعتماد التعليمي الرسمي."
        icon="book"
        color="#7C5CBF"
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <FadeIn>
            <section className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-notice">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-gold-700 dark:text-gold-300">
                  <AlertTriangle className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h2 id="methodology-notice" className="text-base font-extrabold">
                    تنبيه مهم قبل الاعتماد
                  </h2>
                  <p className="mt-1.5 text-sm leading-7 text-content-muted">
                    المحتوى مبني على متون تجويد معتمدة ومراجعة داخلية، لكنه <strong className="text-content">لم يخضع بعد لمراجعة نهائية من مقرئ مجاز</strong>.
                    يُستخدم التطبيق كأداة تعليمية مساعدة، ولا يُغني عن التلقي والمشافهة على يد معلم.
                    الشهادة داخل التطبيق تحفيزية وليست إجازة شرعية في التجويد.
                  </p>
                </div>
              </div>
            </section>
          </FadeIn>

          <FadeIn delay={0.04}>
            <section className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-principles">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-purple-500/10 text-purple-700 dark:text-purple-300">
                  <ScrollText className="h-4 w-4" aria-hidden />
                </span>
                <h2 id="methodology-principles" className="text-base font-extrabold">
                  مبادئ المنهج
                </h2>
              </div>
              <ul className="mt-3 space-y-2">
                {principles.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm leading-7 text-content-muted">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </FadeIn>

          <FadeIn delay={0.08}>
            <section className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-references">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-300">
                  <Library className="h-4 w-4" aria-hidden />
                </span>
                <h2 id="methodology-references" className="text-base font-extrabold">
                  المصادر والمراجع
                </h2>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {references.map((reference) => (
                  <article key={reference.title} className="rounded-2xl border border-line bg-surface-2 p-3.5">
                    <p className="flex items-center gap-1.5 text-sm font-extrabold">
                      <BookMarked className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
                      {reference.title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold text-gold-700 dark:text-gold-300">{reference.author}</p>
                    <p className="mt-1.5 text-[11px] leading-6 text-content-muted">{reference.scope}</p>
                    <p className="mt-1.5 rounded-lg bg-surface-3/60 px-2 py-1 text-[10px] leading-5 text-content-muted">
                      {reference.note}
                    </p>
                  </article>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-5 text-content-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                أسماء المتون وأصحابها مذكورة للتوثيق العلمي، ولا يعني ذكرها أن التطبيق نسخة معتمدة من هذه الكتب.
              </p>
            </section>
          </FadeIn>

          <FadeIn delay={0.12}>
            <section className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-review">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden />
                </span>
                <h2 id="methodology-review" className="text-base font-extrabold">
                  حالة المراجعة العلمية
                </h2>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[34rem] border-collapse text-right text-[11px]">
                  <caption className="sr-only">حالة مراجعة محتوى التطبيق</caption>
                  <thead>
                    <tr className="border-b border-line text-content-muted">
                      <th scope="col" className="px-2 py-2 font-bold">المحتوى</th>
                      <th scope="col" className="px-2 py-2 font-bold">الحالة</th>
                      <th scope="col" className="px-2 py-2 font-bold">التفصيل</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewRows.map((row) => (
                      <tr key={row.area} className="border-b border-line/70 last:border-0">
                        <td className="px-2 py-2.5 font-bold">{row.area}</td>
                        <td className="px-2 py-2.5">
                          <span
                            className={
                              row.status.startsWith('مراجعة')
                                ? 'inline-block rounded-full bg-emerald-600/10 px-2 py-0.5 font-bold text-emerald-700 dark:text-emerald-300'
                                : 'inline-block rounded-full bg-gold-400/15 px-2 py-0.5 font-bold text-gold-700 dark:text-gold-300'
                            }
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 leading-6 text-content-muted">{row.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </FadeIn>

          <FadeIn delay={0.16}>
            <section className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-updates">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-400/15 text-gold-700 dark:text-gold-300">
                  <History className="h-4 w-4" aria-hidden />
                </span>
                <h2 id="methodology-updates" className="text-base font-extrabold">
                  سجل التحديثات
                </h2>
              </div>
              <ol className="mt-3 space-y-2.5">
                <li className="rounded-2xl border border-line bg-surface-2 p-3.5">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
                    الإصدار {arNumber(1.1)}
                    <span className="rounded-full bg-emerald-600/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      المرحلة ٠
                    </span>
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] leading-6 text-content-muted">
                    <li>• إضافة قواعد: الوقف والابتداء، وهمزة الوصل، واللام الشمسية والقمرية، والغنة، ومدود البدل والعوض والصلة والحرف.</li>
                    <li>• صفحة المنهج والمراجع الحالية.</li>
                    <li>• تصدير واستيراد التقدم والإعدادات بصيغة JSON.</li>
                    <li>• توسيع بنك الأسئلة وسحب عشرة أسئلة عشوائية في كل محاولة.</li>
                    <li>• علامات تجويد لا تعتمد على اللون فقط.</li>
                  </ul>
                </li>
                <li className="rounded-2xl border border-line bg-surface-2 p-3.5">
                  <p className="text-sm font-extrabold">الإصدار {arNumber(1)}</p>
                  <p className="mt-1 text-[11px] leading-6 text-content-muted">
                    الإصدار الأول: المسار التعليمي، والمخارج، والصفات، والأحكام، والتطبيق القرآني، والاختبارات، والتلعيب، والشهادة، والعمل دون اتصال.
                  </p>
                </li>
              </ol>
            </section>
          </FadeIn>
        </div>

        <div className="space-y-4">
          <FadeIn delay={0.06}>
            <aside className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-how">
              <h2 id="methodology-how" className="flex items-center gap-2 text-sm font-extrabold">
                <Sparkles className="h-4 w-4 text-gold-600 dark:text-gold-400" aria-hidden />
                كيف تتحقق بنفسك؟
              </h2>
              <ol className="mt-2.5 space-y-2 text-[11px] leading-6 text-content-muted">
                <li>١. قارن تعريف الحكم وحروفه بمتن تحفة الأطفال أو الجزرية.</li>
                <li>٢. استمع إلى المثال من قارئ متقن، ثم كرّره مع تسجيلك.</li>
                <li>٣. اعرض ما تعلمته على معلم مجاز؛ المشافهة لا يُغني عنها التطبيق.</li>
                <li>٤. إذا وجدت خطأً، أبلغ عنه عبر قناة التواصل الخاصة بناشر التطبيق مع صورة الموضع.</li>
              </ol>
            </aside>
          </FadeIn>

          <FadeIn delay={0.1}>
            <aside className="card-surface rounded-3xl p-4 sm:p-5" aria-labelledby="methodology-recitation">
              <h2 id="methodology-recitation" className="flex items-center gap-2 text-sm font-extrabold">
                <Mic2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
                النص والتلاوة
              </h2>
              <p className="mt-2 text-[11px] leading-6 text-content-muted">
                التلاوات من تسجيل الشيخ مشاري العفاسي، ويجب التحقق من ترخيص إعادة النشر قبل أي استخدام تجاري.
                النص القرآني معروض بالرسم العثماني، وتظل مطابقته النهائية بمصحف معتمد شرطًا قبل الاعتماد التعليمي.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['رسم عثماني', 'تلاوة محفوظة محليًا', 'بدون تتبع'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-emerald-500/25 bg-emerald-600/[0.07] px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </aside>
          </FadeIn>

          <FadeIn delay={0.14}>
            <aside className="rounded-3xl border border-purple-500/25 bg-purple-500/[0.06] p-4 sm:p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold">
                <FileText className="h-4 w-4 text-purple-700 dark:text-purple-300" aria-hidden />
                هل تريد مراجعة المحتوى؟
              </h2>
              <p className="mt-2 text-[11px] leading-6 text-content-muted">
                نرحّب بمراجعة من المقرئين المجازين والمختصين. المراجعة العلمية المستقلة هي الخطوة الأهم قبل
                نشر التطبيق بوصفه مرجعًا تعليميًا معتمدًا.
              </p>
              <Link
                href="/settings"
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 text-[11px] font-bold text-purple-700 hover:bg-purple-500/15 dark:text-purple-300"
              >
                العودة إلى الإعدادات
              </Link>
            </aside>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
