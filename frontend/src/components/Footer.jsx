import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { openCookiePreferences } from '../utils/cookieConsent.js';
import { APP_STORE_LINKS } from '../config/appStoreLinks.js';

const TikTokIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.32 6.32 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.42a8.16 8.16 0 004.77 1.52V7.48a4.85 4.85 0 01-1-.79z"/>
  </svg>
);

const LinkedInIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
);

const FacebookIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const XIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const YouTubeIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const PinterestIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.017 0C5.396 0 0 5.396 0 12.017c0 5.086 3.163 9.417 7.62 11.174-.105-.949-.2-2.406.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.03-.656 2.567-.994 3.99-.283 1.192.597 2.164 1.771 2.164 2.126 0 3.756-2.24 3.756-5.471 0-2.861-2.056-4.86-4.994-4.86-3.4 0-5.396 2.548-5.396 5.184 0 1.027.395 2.129.888 2.727a.36.36 0 01.083.343c-.09.375-.293 1.192-.332 1.357-.052.218-.173.264-.4.159-1.492-.694-2.424-2.874-2.424-4.625 0-3.767 2.738-7.225 7.892-7.225 4.144 0 7.365 2.953 7.365 6.897 0 4.116-2.596 7.428-6.199 7.428-1.211 0-2.348-.629-2.738-1.373 0 0-.599 2.281-.744 2.84-.269 1.033-.996 2.329-1.482 3.119C9.53 23.812 10.75 24 12.017 24c6.62 0 12.017-5.396 12.017-12.017C24.034 5.396 18.637 0 12.017 0z"/>
  </svg>
);

const BlueskyIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.912 0 3.083 0 3.812c0 .729.396 5.97.652 6.848.855 2.951 3.899 3.951 6.7 3.629-3.895.575-7.36 1.987-2.818 7.019 5.113 5.256 7.005-1.129 7.966-4.418.961 3.289 2.108 9.442 7.844 4.418 4.253-4.418 1.156-6.444-2.739-7.019 2.801.322 5.845-.678 6.7-3.63.256-.877.652-6.118.652-6.847 0-.729-.139-1.9-.902-2.247-.659-.299-1.664-.62-4.3 1.24C16.046 4.747 13.087 8.686 12 10.8z"/>
  </svg>
);

const TwitchIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/>
  </svg>
);

const RedditIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
  </svg>
);

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleHashClick = (e, href) => {
    const hash = href.replace('/#', '');
    e.preventDefault();
    if (location.pathname === '/') {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollTo: hash } });
    }
  };

  const links = {
    Product: [
      { label: 'Features', href: '/#features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'FAQs', href: '/faqs' },
      { label: 'Docs & Help', href: '/docs' },
      { label: 'Developers & API', href: '/developers' },
      { label: 'Service Status', href: '/status' },
    ],
    Company: [
      { label: 'Parent Company', href: 'https://flacronenterprises.com/', external: true },
      { label: 'About', href: '/about' },
      { label: 'Contact & Support', href: '/contact' },
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Cookies Policy', href: '/cookies-policy' },
      { label: 'Terms of Service', href: '/terms-of-service' },
      { label: 'End User License Agreement', href: '/eula' },
      { label: 'Acceptable Use Policy', href: '/acceptable-use-policy' },
      { label: 'Refund & Cancellation Policy', href: '/refund-policy' },
      { label: 'Data Processing Agreement', href: '/data-processing-agreement' },
      { label: 'Subprocessors', href: '/subprocessors' },
      { label: 'Security', href: '/security' },
      { label: 'Manage Cookie Preferences', action: 'cookie-prefs' },
    ],
  };

  const socials = [
    { label: 'Instagram', icon: InstagramIcon, href: 'https://www.instagram.com/flacronenterprisesllc/' },
    { label: 'LinkedIn',  icon: LinkedInIcon,  href: 'https://www.linkedin.com/company/109062090' },
    { label: 'Facebook',  icon: FacebookIcon,  href: 'https://www.facebook.com/profile.php?id=61579538447653' },
    { label: 'TikTok',    icon: TikTokIcon,    href: 'https://www.tiktok.com/@flacronenterprises' },
    { label: 'X',         icon: XIcon,         href: 'https://x.com/flacron14958' },
    { label: 'YouTube',   icon: YouTubeIcon,   href: 'https://www.youtube.com/@FlacronEnterprises' },
    { label: 'Pinterest', icon: PinterestIcon, href: 'https://www.pinterest.com/rodrigue0435' },
    { label: 'Bluesky',   icon: BlueskyIcon,   href: 'https://bsky.app/profile/flacronenterprises.com' },
    { label: 'Twitch',    icon: TwitchIcon,    href: 'https://www.twitch.tv/flacronenterprises' },
    { label: 'Reddit',    icon: RedditIcon,    href: 'https://www.reddit.com/user/flacronenterprises/' },
  ];

  return (
    <footer className="bg-navy-800 border-t border-navy-900/40 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <span className="flex items-center justify-center h-9 rounded-md bg-white px-1.5 py-1">
                <img src="/new-logo.png" alt="FlacronAI logo" className="h-full w-auto object-contain" />
              </span>
            </Link>
            <p className="text-white/80 text-sm leading-relaxed mb-5 max-w-xs">
              Automated insurance documentation. Build structured drafts from submitted claim information, then review and approve them before final use.
            </p>
            {/* Powered by badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-white/70 font-medium">Powered by</span>
              <span className="text-xs bg-white/15 text-white border border-white/30 px-2 py-0.5 rounded font-semibold">FLACRON ENGINE</span>
            </div>
            {APP_STORE_LINKS.length > 0 && (
              <div className="mt-6">
                <h4 className="text-white font-semibold text-sm mb-3">Get the app</h4>
                <ul className="flex flex-wrap items-center gap-3">
                  {APP_STORE_LINKS.map(store => (
                    <li key={store.id}>
                      <a href={store.href} target="_blank" rel="noopener noreferrer"
                        className="inline-block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                        <img src={store.badgeSrc} alt={store.label} width={store.width} height={store.height}
                          loading="lazy" decoding="async" style={{ height: store.displayHeight }} className="block w-auto" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Product & Company links */}
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <h4 className="text-white font-semibold text-sm mb-4">{section}</h4>
              <ul className="space-y-2.5">
                {items.map(item => (
                  <li key={item.label}>
                    {item.action === 'cookie-prefs' ? (
                      <button
                        type="button"
                        onClick={openCookiePreferences}
                        className="text-white/80 hover:text-white text-sm transition-colors text-left"
                      >
                        {item.label}
                      </button>
                    ) : item.external ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer"
                        className="text-white/80 hover:text-white text-sm transition-colors">
                        {item.label}
                      </a>
                    ) : item.href.startsWith('/#') ? (
                      <a href={item.href} onClick={(e) => handleHashClick(e, item.href)}
                        className="text-white/80 hover:text-white text-sm transition-colors cursor-pointer">
                        {item.label}
                      </a>
                    ) : (
                      <Link to={item.href} className="text-white/80 hover:text-white text-sm transition-colors">
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Connect */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Connect</h4>
            <div className="flex flex-col gap-2.5">
              {socials.map(({ label, icon: Icon, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white/80 hover:text-white transition-colors group">
                  <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/15 group-hover:bg-white/25 transition-colors">
                    <Icon />
                  </div>
                  <span className="text-sm">{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/80 text-sm">© 2026 Flacron Enterprises LLC. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
