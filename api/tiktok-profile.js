const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

const CRAWLER_HEADERS = {
  'User-Agent': 'WhatsApp/2.23.20.0 A',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

const RESERVED_SEGMENTS = new Set([
  't', 'v', 'h5', 'share', 'login', 'signup', 'explore', 'discover', 'music',
  'tag', 'foryou', 'following', 'friends', 'live', 'upload', 'messages',
  'notifications', 'settings', 'search', 'shop', 'business', 'embed',
  'oembed', 'api', 'feedback', 'legal', 'privacy', 'terms', 'en', 'user'
]);

function stripInvisibleChars(str) {
  return String(str || '').replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, '').trim();
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMetaContent(html, attrName, attrVal) {
  const esc = attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re1 = new RegExp(`<meta[^>]*${attrName}=["']${esc}["'][^>]*content=["']([^"']*)["'][^>]*>`, 'i');
  const re2 = new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${esc}["'][^>]*>`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtmlEntities(m[1]) : '';
}

function parseCompactCount(raw) {
  if (raw === undefined || raw === null) return 0;
  const str = String(raw).trim().replace(/,/g, '').toLowerCase();
  const match = str.match(/^([\d.]+)\s*([kmb])?$/);
  if (!match) return Number(str) || 0;
  const num = parseFloat(match[1]);
  const suffix = match[2];
  if (suffix === 'k') return Math.round(num * 1_000);
  if (suffix === 'm') return Math.round(num * 1_000_000);
  if (suffix === 'b') return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

/**
 * Extract a TikTok @username from any URL string, decoded query param, or canonical URL.
 */
function extractAtUsernameFromUrl(rawUrl) {
  const candidates = [String(rawUrl || '')];
  try {
    candidates.push(decodeURIComponent(candidates[0]));
  } catch {
    // ignore malformed URI sequences
  }
  for (const text of candidates) {
    const m = text.match(/tiktok\.com\/@([a-zA-Z0-9._-]{1,40})/i);
    if (m && m[1]) {
      const cleaned = m[1].replace(/\.+$/, '').toLowerCase();
      if (cleaned && !RESERVED_SEGMENTS.has(cleaned)) return cleaned;
    }
  }
  return null;
}

/**
 * Extract the first tiktok.com URL embedded inside raw text (handles mobile share captions).
 */
function extractTikTokUrl(rawInput) {
  const text = stripInvisibleChars(rawInput);
  const match = text.match(/(?:https?:\/\/)?(?:[a-z0-9-]+\.)?tiktok\.com\/[^\s<>"']+/i);
  if (!match) return null;
  let url = match[0].replace(/[,;"')\]>]+$/, '');
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url;
}

/**
 * Walk redirects hop-by-hop and inspect HTML/oEmbed to resolve mobile/short TikTok links.
 */
async function followUrlForUsername(startUrl) {
  for (const headers of [CRAWLER_HEADERS, BROWSER_HEADERS]) {
    let current = startUrl;
    for (let hop = 0; hop < 6; hop++) {
      const direct = extractAtUsernameFromUrl(current);
      if (direct) return direct;

      try {
        const resp = await fetch(current, {
          method: 'GET',
          redirect: 'manual',
          headers,
          signal: AbortSignal.timeout(5500)
        });

        const loc = resp.headers.get('location');
        if (loc) {
          const nextUrl = new URL(loc, current).toString();
          const fromLoc = extractAtUsernameFromUrl(nextUrl);
          if (fromLoc) return fromLoc;
          current = nextUrl;
          continue;
        }

        if (resp.url) {
          const fromFinal = extractAtUsernameFromUrl(resp.url);
          if (fromFinal) return fromFinal;
        }

        if (resp.ok) {
          const finalPath = new URL(resp.url || current).pathname.toLowerCase();
          const isFeedOrHome =
            finalPath === '/' ||
            finalPath.startsWith('/explore') ||
            finalPath.startsWith('/foryou') ||
            finalPath.startsWith('/discover') ||
            finalPath.startsWith('/login');

          if (!isFeedOrHome) {
            const html = await resp.text();
            const ogUrl = extractMetaContent(html, 'property', 'og:url');
            const alWebUrl = extractMetaContent(html, 'property', 'al:web:url');
            const canonMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
            for (const candidate of [ogUrl, alWebUrl, canonMatch?.[1] || '']) {
              const found = extractAtUsernameFromUrl(candidate);
              if (found) return found;
            }

            const desc = extractMetaContent(html, 'property', 'og:description');
            const descAt = desc.match(/^@([a-zA-Z0-9._-]{1,40})\s+[\d.,]+[kmb]?\s+Followers?/i);
            if (descAt && descAt[1]) return descAt[1].toLowerCase();
          }
        }
        break;
      } catch {
        break;
      }
    }
  }

  // Try official TikTok oEmbed API directly on the original link (works for video & share URLs)
  try {
    const resp = await fetch(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(startUrl)}`,
      { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(5000) }
    );
    if (resp.ok) {
      const data = await resp.json();
      if (data?.author_unique_id) return String(data.author_unique_id).toLowerCase();
      const fromAuthorUrl = extractAtUsernameFromUrl(data?.author_url || '');
      if (fromAuthorUrl) return fromAuthorUrl;
    }
  } catch {
    // ignore oEmbed failure
  }

  return null;
}

async function resolveTikTokUsername(rawInput) {
  const input = stripInvisibleChars(rawInput);
  if (!input) return null;

  const directUrlUser = extractAtUsernameFromUrl(input);
  if (directUrlUser) return directUrlUser;

  const embeddedUrl = extractTikTokUrl(input);
  if (embeddedUrl) {
    return await followUrlForUsername(embeddedUrl);
  }

  // Plain @username or username (without URL)
  const plain = input
    .split(/[?#/\s]/)[0]
    .replace(/^@/, '')
    .trim();

  if (!plain || !/^[a-zA-Z0-9._-]{1,40}$/.test(plain)) {
    return null;
  }

  return plain.toLowerCase();
}

async function fetchTikTokProfile(username) {
  const profileUrl = `https://www.tiktok.com/@${encodeURIComponent(username)}`;
  const embedUrl = `https://www.tiktok.com/embed/@${encodeURIComponent(username)}`;

  const ssrPromise = (async () => {
    try {
      const resp = await fetch(profileUrl, {
        headers: CRAWLER_HEADERS,
        signal: AbortSignal.timeout(7000)
      });
      if (!resp.ok) return null;
      const html = await resp.text();

      const rawTitle =
        extractMetaContent(html, 'property', 'og:title') ||
        extractMetaContent(html, 'name', 'lark:url:video_title');
      const rawDesc = extractMetaContent(html, 'property', 'og:description');
      const rawImg =
        extractMetaContent(html, 'property', 'og:image') ||
        extractMetaContent(html, 'name', 'lark:url:video_cover_image_url');

      if (/Visit TikTok to discover profiles/i.test(rawTitle)) {
        return { notFound: true };
      }

      const statsMatch = rawDesc.match(
        /([\d.,]+[kmb]?)\s+Followers?,\s+[\d.,]+[kmb]?\s+Following,\s+([\d.,]+[kmb]?)\s+Likes?/i
      );

      if (!rawTitle && !statsMatch) return null;

      return {
        notFound: false,
        display_name: rawTitle.replace(/\s+on\s+TikTok\s*$/i, '').trim() || username,
        avatar_url: rawImg || null,
        followers: statsMatch ? parseCompactCount(statsMatch[1]) : null,
        likes: statsMatch ? parseCompactCount(statsMatch[2]) : null
      };
    } catch {
      return null;
    }
  })();

  const embedPromise = (async () => {
    try {
      const resp = await fetch(embedUrl, {
        headers: BROWSER_HEADERS,
        signal: AbortSignal.timeout(7000)
      });
      if (!resp.ok) return null;
      const html = await resp.text();
      const frontMatch = html.match(
        /<script[^>]*id="__FRONTITY_CONNECT_STATE__"[^>]*>([\s\S]*?)<\/script>/i
      );
      if (!frontMatch || !frontMatch[1]) return null;
      const parsed = JSON.parse(frontMatch[1]);
      const dataValues = Object.values(parsed?.source?.data || {});
      const userInfo = dataValues.find((d) => d && d.userInfo)?.userInfo;
      if (!userInfo || userInfo.code !== 200 || !userInfo.uniqueId) {
        return null;
      }

      return {
        notFound: false,
        username: userInfo.uniqueId || username,
        display_name: userInfo.nickname || userInfo.uniqueId || username,
        avatar_url: userInfo.avatarThumbUrl || null,
        followers: typeof userInfo.followerCount === 'number' ? userInfo.followerCount : null,
        likes:
          typeof userInfo.heartCount === 'number' && userInfo.heartCount >= 0
            ? userInfo.heartCount
            : null,
        verified: Boolean(userInfo.verified)
      };
    } catch {
      return null;
    }
  })();

  const [ssr, embed] = await Promise.all([ssrPromise, embedPromise]);

  if ((ssr && !ssr.notFound) || (embed && !embed.notFound)) {
    const finalUsername = embed?.username || username;
    const finalDisplay = embed?.display_name || ssr?.display_name || finalUsername;
    const finalFollowers =
      typeof embed?.followers === 'number'
        ? embed.followers
        : typeof ssr?.followers === 'number'
          ? ssr.followers
          : 0;
    const finalLikes =
      typeof embed?.likes === 'number'
        ? embed.likes
        : typeof ssr?.likes === 'number'
          ? ssr.likes
          : 0;

    return {
      username: finalUsername,
      display_name: finalDisplay,
      avatar_url: ssr?.avatar_url || embed?.avatar_url || null,
      followers: finalFollowers,
      likes: finalLikes,
      verified: Boolean(embed?.verified),
      source: 'live_tiktok'
    };
  }

  // Secondary oEmbed check before concluding non-existent
  try {
    const resp = await fetch(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(profileUrl)}`,
      { headers: { 'User-Agent': BROWSER_HEADERS['User-Agent'] }, signal: AbortSignal.timeout(5000) }
    );
    if (resp.ok) {
      const data = await resp.json();
      if (data && (data.author_name || data.author_unique_id)) {
        return {
          username: data.author_unique_id || username,
          display_name: data.author_name || username,
          avatar_url: data.thumbnail_url || null,
          followers: null,
          likes: null,
          verified: false,
          source: 'tiktok_oembed'
        };
      }
    }
  } catch {
    // ignore
  }

  if (ssr?.notFound) {
    return { notFound: true, username };
  }

  return null;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const rawInput = (req.query && req.query.input) || reqUrl.searchParams.get('input');

  if (!rawInput || !String(rawInput).trim()) {
    res.statusCode = 400;
    return res.end(
      JSON.stringify({ success: false, error: 'Please enter a TikTok profile link or @username.' })
    );
  }

  const username = await resolveTikTokUsername(rawInput);
  if (!username) {
    res.statusCode = 400;
    return res.end(
      JSON.stringify({
        success: false,
        error: 'Could not extract @username from that link. Try a https://www.tiktok.com/@username link or enter @username directly.'
      })
    );
  }

  const profile = await fetchTikTokProfile(username);
  if (profile?.notFound) {
    res.statusCode = 404;
    return res.end(
      JSON.stringify({
        success: false,
        error: `TikTok account @${username} was not found. Please check the link or username.`
      })
    );
  }

  if (!profile) {
    res.statusCode = 502;
    return res.end(
      JSON.stringify({
        success: false,
        error: 'Live TikTok stats temporarily unavailable; try again or proceed manually.'
      })
    );
  }

  res.statusCode = 200;
  return res.end(JSON.stringify({ success: true, profile }));
};
