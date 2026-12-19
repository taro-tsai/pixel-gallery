import { ChevronRight } from 'lucide-react'

export default function RulesGuide() {
  const sectionClass = 'group rounded-xl border border-slate-700 bg-slate-900/95'
  const titleClass = 'flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-bold marker:content-none [&::-webkit-details-marker]:hidden'
  const bodyClass = 'grid gap-3 border-t border-slate-700 px-4 py-3 text-sm leading-relaxed text-slate-200 [&>ol]:pl-8'
  const indicatorClass = 'h-4 w-4 shrink-0 text-amber-300 group-open:rotate-90'
  return (
    <section className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="mb-4 w-fit rounded-xl bg-slate-900/90 px-3 py-2 font-bold">規則指南</h1>
      <details className={sectionClass}><summary className={titleClass}><ChevronRight className={indicatorClass} aria-hidden="true" />網站規範</summary><div className={bodyClass}><p>像素畫廊是一個以像素創作及節慶活動為主題的交流平台。每個人都可以創作作品，並將作品裱框掛在別人的畫廊。</p><ol className="list-decimal space-y-2 pl-5"><li>請尊重每一位玩家及其創作成果。</li><li>請勿進行騷擾、辱罵、威脅、歧視、惡意攻擊或其他不當行為。</li><li>請勿冒用他人身分、詐騙、惡意宣傳或干擾網站正常運作。</li><li>請妥善保管個人帳號及相關資訊，不得擅自使用他人帳號。</li></ol></div></details>
      <details className={sectionClass}><summary className={titleClass}><ChevronRight className={indicatorClass} aria-hidden="true" />作品創作規則</summary><div className={bodyClass}><p>允許上傳自行創作、經原作者明確授權，或符合公眾領域及授權條款的作品。</p><p>嚴禁盜用、描圖或仿作冒充原創、未經授權修改他人作品、盜用網路圖片、冒充原作者，以及未經授權使用第三方角色或素材。請勿侵害著作權、商標權、肖像權或其他受法律保護的權利。</p></div></details>
      <details className={sectionClass}><summary className={titleClass}><ChevronRight className={indicatorClass} aria-hidden="true" />作品交換與保存</summary><div className={bodyClass}><ol className="list-decimal space-y-2 pl-5"><li>可以將自己創作且符合規範的作品贈送並掛到其他玩家的畫廊。</li><li>朋友贈送的作品會顯示在個人畫廊，供收藏及展示。</li><li>作品送出後，原稿仍會保留在自己的畫稿背包中。</li><li>交換僅限網站內的創作分享與贈送，不得將他人作品用於金錢交易或商業用途。</li><li>請勿強迫、騷擾或要求其他玩家贈送作品。</li><li>作品原則上會持續保存，但重要作品仍建議自行備份。</li></ol></div></details>
      <details className={sectionClass}><summary className={titleClass}><ChevronRight className={indicatorClass} aria-hidden="true" />著作聲明與違規處理</summary><div className={bodyClass}><p>使用者上傳的原創作品，其著作權仍歸原創作者所有。作品被贈送、收藏或展示，不代表著作權、所有權或其他智慧財產權移轉。</p><p>網站只在提供服務必要的範圍內處理作品，包括上傳、儲存、展示、交換及必要的圖片處理。若發生違規，管理者得警告、隱藏或移除作品、限制功能、暫停或停用帳號。</p></div></details>
      <details className={sectionClass}><summary className={titleClass}><ChevronRight className={indicatorClass} aria-hidden="true" />常見問題 FAQ</summary><dl className={bodyClass}>{[['Q1. 這是一個什麼樣的網站？','這是一個像素創作與作品交換平台，你可以創作、收藏朋友送來的作品，也可以將自己的作品送給其他玩家。'],['Q2. 使用網站需要付費嗎？','目前以非營利創作交流為目的，使用者可以免費參與活動及作品交換。'],['Q3. 可以匯入圖片嗎？','可以，但圖片必須是自行創作，或已取得合法使用及上傳授權的作品。'],['Q4. 可以參考網路圖片創作嗎？','可以獲得靈感，但請勿直接描摹完整作品或僅修改細節後宣稱原創。'],['Q5. 送給朋友的作品還會留在背包嗎？','會，原稿會保留在自己的畫稿背包中。'],['Q6. 收到朋友的作品可以修改嗎？','不可以擅自修改、再發布或商業使用他人的創作。'],['Q7. 可以把收到的作品再送給其他朋友嗎？','不可以，收到的作品僅供網站內個人畫廊展示及收藏。'],['Q8. 網站會一直保存作品嗎？','目前原則上持續保存，重要作品仍建議自行保留備份。'],['Q9. 刪除帳號後作品會消失嗎？','帳號及作品資料會依網站刪除機制及資料處理政策辦理。'],['Q10. 可以下載、轉貼或販售收到的作品嗎？','不可以擅自重新發布、轉售、商業利用或進行其他未經授權的行為。'],['Q11. 如果有人盜用我的作品怎麼辦？','請透過意見反饋管道聯絡管理者，並提供原始作品、連結、截圖及其他資料。'],['Q12. 如果網站停止經營，我的作品怎麼辦？','作品資料將依當時技術及營運狀況處理；如有可能，管理者會提前公告。'],['Q13. 有其他建議或問題可以聯絡誰？','歡迎透過意見反饋表單反映操作問題、功能建議、作品檢舉或其他想法。']].map(([q,a]) => <div key={q}><dt className="font-bold text-white">{q}</dt><dd>{a}</dd></div>)}</dl></details>
    </section>
  )
}
