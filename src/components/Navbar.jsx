import { Backpack, Compass, Grid3X3, LogIn, LogOut, Paintbrush, User } from 'lucide-react'

export default function Navbar({
  route,
  navigate,
  user,
  profile,
  onSignIn,
  onSignOut,
  authLoading,
}) {
  const navItems = [
    { label: '探索畫廊', path: '/', icon: Compass },
    { label: '像素畫室', path: '/studio', icon: Paintbrush },
    { label: '我的畫稿', path: '/backpack', icon: Backpack },
  ]

  if (profile?.gallery_slug) {
    navItems.push({
      label: '我的畫廊牆',
      path: `/gallery/${profile.gallery_slug}`,
      icon: User,
    })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 text-left transition hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-amber-500/20">
            <Grid3X3 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-white">像素畫廊</div>
            <div className="text-[11px] text-slate-400">16×16 像素繪圖與交換牆</div>
          </div>
        </button>

        <nav className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.path === '/'
                ? route === '/'
                : route.startsWith(item.path)
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 py-1 pl-1.5 pr-3">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-700 text-xs font-bold">
                  {(profile?.display_name || 'U')[0]}
                </div>
              )}
              <span className="max-w-[110px] truncate text-xs font-medium text-slate-200">
                {profile?.display_name || '創作者'}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="登出"
                className="ml-1 rounded-full p-1 text-slate-400 transition hover:bg-slate-800 hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="flex items-center gap-2 rounded-lg bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-900 shadow transition hover:bg-slate-100 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              <span>{authLoading ? '連線中...' : 'Google 登入'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
