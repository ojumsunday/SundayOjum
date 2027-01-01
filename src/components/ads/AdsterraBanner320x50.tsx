import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADSTERRA_UNITS, isPrivateRoute } from './adsterraConfig';

interface AdsterraBanner320x50Props {
  className?: string;
}

const FILL_MESSAGE_TYPE = 'adsterra-320x50-filled';

/**
 * Renders Adsterra's 320x50 banner inside an opaque-origin sandboxed srcDoc iframe.
 * Omitting `allow-same-origin` prevents third-party ad scripts from reading or mutating
 * the parent DOM, cookies, localStorage (including Supabase Auth sessions), or React state.
 * Creative arrival is reported via a scoped postMessage validated against event.source,
 * event.origin === 'null', and a per-instance slot ID.
 */
export function AdsterraBanner320x50({ className = '' }: AdsterraBanner320x50Props) {
  const { pathname } = useLocation();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const slotId = useId();
  const [hasAd, setHasAd] = useState(false);

  const isPrivate = isPrivateRoute(pathname);
  const { key, src, format, width, height } = ADSTERRA_UNITS.banner320x50;

  const safeSlotId = JSON.stringify(slotId);
  const safeMsgType = JSON.stringify(FILL_MESSAGE_TYPE);

  const srcDoc = useMemo(
    () => `<!doctype html>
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
      (function () {
        var reported = false;
        var slotId = ${safeSlotId};
        var msgType = ${safeMsgType};
        var timers = [];
        var observer = null;

        function hasVisibleAd() {
          var nodes = document.body ? document.body.querySelectorAll('iframe, img, ins, a, object, embed') : [];
          for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            var rect = el.getBoundingClientRect();
            var attrW = parseFloat(el.getAttribute('width') || '0');
            var attrH = parseFloat(el.getAttribute('height') || '0');
            var w = Math.max(rect.width, isNaN(attrW) ? 0 : attrW);
            var h = Math.max(rect.height, isNaN(attrH) ? 0 : attrH);
            if (w > 10 && h > 10) {
              return true;
            }
          }
          return false;
        }

        function cleanup() {
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          for (var i = 0; i < timers.length; i++) {
            window.clearTimeout(timers[i]);
          }
          timers = [];
        }

        function notifyIfFilled() {
          if (reported || !hasVisibleAd()) return;
          reported = true;
          try {
            window.parent.postMessage({ type: msgType, slotId: slotId }, '*');
          } catch (e) {
            // Ignore messaging errors if frame is being torn down.
          }
          cleanup();
        }

        if (typeof MutationObserver !== 'undefined' && document.body) {
          observer = new MutationObserver(notifyIfFilled);
          observer.observe(document.body, { childList: true, subtree: true, attributes: true });
        }

        var delays = [1000, 3000, 7000, 14000, 22000];
        for (var j = 0; j < delays.length; j++) {
          timers.push(window.setTimeout(notifyIfFilled, delays[j]));
        }

        window.addEventListener('pagehide', cleanup);
        window.addEventListener('beforeunload', cleanup);
      })();
    </script>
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
</html>`,
    [format, height, key, safeMsgType, safeSlotId, src, width]
  );

  useEffect(() => {
    if (isPrivate) return;
    setHasAd(false);

    const handleMessage = (event: MessageEvent) => {
      const iframe = iframeRef.current;
      if (!iframe || event.source !== iframe.contentWindow) return;
      if (event.origin !== 'null') return;

      const data = event.data as { type?: unknown; slotId?: unknown } | null;
      if (
        data &&
        typeof data === 'object' &&
        data.type === FILL_MESSAGE_TYPE &&
        data.slotId === slotId
      ) {
        setHasAd(true);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [isPrivate, slotId]);

  if (isPrivate) return null;

  return (
    <aside
      aria-label="Advertisement"
      aria-hidden={!hasAd}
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
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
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
