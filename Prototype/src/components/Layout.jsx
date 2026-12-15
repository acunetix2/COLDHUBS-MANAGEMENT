import { useApp } from '../App';
import { Icon } from '../icons';
import { FACILITY_TEL } from '../data';
import { LangSwitch } from './ui';

function Brand() {
  return (
    <div className="brand">
      <span className="logo">
        <Icon.snowflake size={28} strokeWidth={2.2} />
      </span>
      <div>
        <strong>Cold Storage</strong>
        <span>MANAGEMENT SYSTEM</span>
      </div>
    </div>
  );
}

function DemoControls() {
  const { t, online, setOnline, conflict, setConflict, resetAll } = useApp();
  return (
    <details className="demo">
      <summary>
        <Icon.sliders size={18} /> {t('Prototype controls')}
      </summary>
      <div className="demo-body">
        <p className="demo-note">{t('Test accounts for customers and staff are on the sign-in page.')}</p>
        <label className="demo-toggle">
          <input type="checkbox" checked={!online} onChange={(e) => setOnline(!e.target.checked)} />
          <span>{t('Simulate no connection')}</span>
        </label>
        <label className="demo-toggle">
          <input type="checkbox" checked={conflict} onChange={(e) => setConflict(e.target.checked)} />
          <span>{t('Another customer takes space while booking')}</span>
        </label>
        <button type="button" className="demo-btn" onClick={resetAll}>{t('Reset prototype')}</button>
      </div>
    </details>
  );
}

export default function Layout({ children }) {
  const { t, role, route, go, startRequest, user, signOut, drawer, setDrawer, online, toast, request, textSize, contrast } = useApp();

  const nav =
    role === 'customer'
      ? [
          { id: 'home', label: t('Home'), icon: 'home', onClick: () => go('home'), match: ['home', 'availability'] },
          { id: 'request', label: t('New Request'), icon: 'filePlus', onClick: startRequest, match: ['request'] },
          { id: 'bookings', label: t('My Bookings'), icon: 'list', onClick: () => go('bookings'), match: ['bookings', 'booking'] },
          { id: 'scan', label: t('AI Produce Check'), icon: 'scan', onClick: () => go('scan'), match: ['scan'] },
          { id: 'help', label: t('Help'), icon: 'help', onClick: () => go('help'), match: ['help'] },
        ]
      : [
          { id: 'staff-intake', label: t('Intake & inspection'), icon: 'clipboard', onClick: () => go('staff-intake'), match: ['staff-intake'] },
          { id: 'staff-allocation', label: t('Allocation & release'), icon: 'grid', onClick: () => go('staff-allocation'), match: ['staff-allocation'] },
          { id: 'staff-pickups', label: t('Farm pickups'), icon: 'truck', onClick: () => go('staff-pickups'), match: ['staff-pickups'] },
          { id: 'help', label: t('Help'), icon: 'help', onClick: () => go('help'), match: ['help'] },
        ];

  const mobileTitle =
    route.name === 'request' && !request?.bookingRef ? t('New request') : role === 'staff' ? t('Staff workspace') : 'Cold Storage';
  const shownUser = user ? { name: user.name, role: role === 'staff' ? t('Facility staff') : t('Customer') } : null;
  // Phones get a bottom tab bar (thumb-reachable). It is hidden during the request steps, which have their own action bar.
  const tabs = role === 'customer'
    ? [nav[0], nav[1], nav[2], user ? { id: 'account', label: t('Account'), icon: 'user', onClick: () => go('account'), match: ['account'] } : { id: 'login', label: t('Sign in'), icon: 'login', onClick: () => go('login'), match: [] }]
    : [...nav.slice(0, 3), { id: 'account', label: t('Account'), icon: 'user', onClick: () => go('account'), match: ['account'] }];
  const showTabs = !(route.name === 'request' && request && !request.bookingRef);

  return (
    <div className="app" data-text={textSize} data-contrast={contrast}>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          // With hash routing, "#main" would change the route, so move focus directly.
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        {t('Skip to content')}
      </a>

      <header className="mob-header">
        <span className="logo logo-sm">
          <Icon.snowflake size={24} strokeWidth={2.2} />
        </span>
        <strong className="mob-title">{mobileTitle}</strong>
        <LangSwitch compact />
        <button type="button" className="icon-btn" aria-label={t('Open menu')} aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <Icon.menu size={24} />
        </button>
      </header>

      {drawer && <div className="scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}

      <aside className={`sidebar ${drawer ? 'open' : ''}`} aria-label={t('Main menu')}>
        <div className="side-top">
          <Brand />
          <button type="button" className="icon-btn drawer-close" aria-label={t('Close menu')} onClick={() => setDrawer(false)}>
            <Icon.x size={24} />
          </button>
        </div>
        <nav className="side-nav">
          {nav.map((n) => {
            const I = Icon[n.icon];
            const active = n.match.includes(route.name);
            return (
              <button key={n.id} type="button" className={`side-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined} onClick={n.onClick}>
                <I size={24} />
                {n.label}
              </button>
            );
          })}
        </nav>

        <div className="side-bottom">
          {shownUser ? (
            <button
              type="button"
              className={`user-card user-card-btn ${route.name === 'account' ? 'active' : ''}`}
              onClick={() => go('account')}
              aria-current={route.name === 'account' ? 'page' : undefined}
            >
              <span className="avatar">{shownUser.name[0]}</span>
              <div>
                <strong>{shownUser.name}</strong>
                <span>{shownUser.role} · {t('My account')}</span>
              </div>
            </button>
          ) : (
            <button type="button" className="user-card user-card-btn" onClick={() => go('login')}>
              <span className="avatar avatar-guest"><Icon.user size={20} /></span>
              <div>
                <strong>{t('Guest')}</strong>
                <span>{t('Sign in or register')}</span>
              </div>
            </button>
          )}
          <a className="side-link side-link-sm" href={FACILITY_TEL}>
            <Icon.phone size={22} />
            {t('Call the facility')}
          </a>
          {user && (
            <button type="button" className="side-link side-link-sm" onClick={signOut}>
              <Icon.logout size={22} />
              {t('Sign Out')}
            </button>
          )}
          <a className="side-link side-link-sm" href="#/site">
            <Icon.globe size={22} />
            {t('PixelPath website')}
          </a>
          <DemoControls />
        </div>
      </aside>

      <main className="main" id="main" tabIndex={-1}>
        {!online && (
          <div className="offline-bar" role="status">
            <Icon.cloudOff size={20} />
            <span>
              <strong>{t('No connection.')}</strong> {t('Your work is kept on this device. Nothing will be sent until you are back online.')}
            </span>
          </div>
        )}
        {children}
      </main>

      {showTabs && (
        <nav className="tabbar" aria-label={t('Main menu')}>
          {tabs.map((n) => {
            const I = Icon[n.icon];
            const active = n.match.includes(route.name);
            return (
              <button key={n.id} type="button" className={active ? 'on' : ''} aria-current={active ? 'page' : undefined} onClick={n.onClick}>
                <I size={22} />
                <span>{n.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <div className="toast-region" aria-live="polite" role="status">
        {toast && (
          <div key={toast.id} className={`toast toast-${toast.kind}`}>
            {toast.kind === 'error' ? <Icon.alert size={20} /> : <Icon.check size={20} strokeWidth={2.4} />}
            <span>{toast.msg}</span>
          </div>
        )}
      </div>
    </div>
  );
}
