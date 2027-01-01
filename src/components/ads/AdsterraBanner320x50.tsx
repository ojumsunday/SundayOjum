import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSTERRA_UNITS, isPrivateRoute } from './adsterraConfig';

interface AdsterraBanner320x50Props {
  className?: string;
}

/**
 * Renders Adsterra's standard atOptions + 320x50 banner script inside an unrestricted
 * same-origin blank iframe via document.write(). This preserves Adsterra's standard
 * execution environment (no restrictive sandbox blocking referrer/cookies/tracking),
 * isolates global window.atOptions per slot, prevents document.write from wiping React,
 * and avoids horizontal overflow on mobile viewports.
 */
export function AdsterraBanner320x50({ className = '' }: AdsterraBanner320x50Props) {
  const { pathname } = useLocation();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [hasAd, setHasAd] = useState(false);

  const isPrivate = isPrivateRoute(pathname);
  const { key, src, format, width, height } = ADSTERRA_UNITS.banner320x50;

  useEffect(() => {
    if (isPrivate) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    setHasAd(false);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    const bannerHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: ${height}px;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      iframe, img {
        max-width: 100%;
        border: 0;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${key}',
        'format' : '${format}',
        'height' : ${height},
        'width' : ${width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${src}"></script>
  </body>
</html>`;

    try {
      doc.open();
      doc.write(bannerHtml);
      doc.close();
    } catch {
      return;
    }

    const checkFilled = () => {
      try {
        const body = iframe.contentDocument?.body;
        if (!body) return false;
        return Boolean(body.querySelector('iframe, img, ins, a, object, embed'));
      } catch {
        return false;
      }
    };

    const observer = new MutationObserver(() => {
      if (checkFilled()) {
        setHasAd(true);
      }
    });

    try {
      if (doc.body) {
        observer.observe(doc.body, { childList: true, subtree: true });
      }
    } catch {
      // Ignore observation errors if document context changes.
    }

    const checks = [1000, 3000, 7000, 14000, 22000];
    const timers = checks.map((delay) =>
      window.setTimeout(() => {
        if (checkFilled()) {
          setHasAd(true);
        }
      }, delay)
    );

    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isPrivate, pathname, key, src, format, width, height]);

  if (isPrivate) return null;

  return (
    <aside
      aria-label="Advertisement"
      data-ad-unit="adsterra-banner-320x50"
      className={`w-full max-w-full overflow-hidden flex flex-col items-center ${
        hasAd ? `py-2 ${className}` : 'h-0 overflow-hidden'
      }`}
    >
      {hasAd && (
        <span className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#70706B] mb-1.5">
          Advertisement
        </span>
      )}
      <div className="w-full max-w-[320px] flex justify-center overflow-hidden">
        <iframe
          ref={iframeRef}
          title="Advertisement Banner"
          width={width}
          height={height}
          scrolling="no"
          frameBorder={0}
          className="border-0 bg-transparent max-w-full block"
          style={{ width: `${width}px`, maxWidth: '100%', height: `${height}px` }}
        />
      </div>
    </aside>
  );
}
