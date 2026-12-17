import { ChevronRight } from 'lucide-react'

export default function RulesGuide() {
  const sectionClass = 'group rounded-xl border border-slate-700 bg-slate-900/95'
  const titleClass = 'flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-bold marker:content-none [&::-webkit-details-marker]:hidden'
  const bodyClass = 'grid gap-3 border-t border-slate-700 px-4 py-3 text-sm leading-relaxed text-slate-200'
  const indicatorClass = 'h-4 w-4 shrink-0 text-amber-300 group-open:rotate-90'

  return (
    <section className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="mb-4 w-fit rounded-xl bg-slate-900/90 px-4 py-2 text-xl font-bold">規則指南</h1>

      <details className={sectionClass}>
        <summary className={titleClass}>
          <ChevronRight className={indicatorClass} aria-hidden="true" />網站規範
        </summary>
        <ul className={bodyClass}>
          <li>請分享自己創作或有權使用的作品。</li>
          <li>留言請尊重他人，避免人身攻擊或公開他人的個人資料。</li>
        </ul>
      </details>

      <details className={sectionClass}>
        <summary className={titleClass}>
          <ChevronRight className={indicatorClass} aria-hidden="true" />遊玩方式
        </summary>
        <ol className={bodyClass + " list-decimal pl-8"}>
          <li>在「像素畫室」畫圖，完成後存進「畫稿背包」。</li>
          <li>到「探索畫廊」找朋友，進入對方的畫廊。</li>
          <li>點「掛上我的像素畫」，從背包選一張作品送出。原稿會留在你的背包。</li>
        </ol>
      </details>

      <details className={sectionClass}>
        <summary className={titleClass}>
          <ChevronRight className={indicatorClass} aria-hidden="true" />FAQ
        </summary>
        <dl className={bodyClass}>
          <div>
            <dt className="font-bold text-white">怎麼找朋友的畫廊？</dt>
            <dd>在「探索畫廊」輸入對方的完整 ID，有沒有 # 都可以。</dd>
          </div>
          <div>
            <dt className="font-bold text-white">可以把自己的作品掛在自己的畫廊嗎？</dt>
            <dd>自己的畫廊用來展示朋友送來的作品。自己的原稿可以在「畫稿背包」查看。</dd>
          </div>
          <div>
            <dt className="font-bold text-white">怎麼把自己的 ID 分享給朋友？</dt>
            <dd>在「個人設定」的「我的畫廊 ID」旁，點「複製」。</dd>
          </div>
        </dl>
      </details>
    </section>
  )
}
