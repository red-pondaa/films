export default {
  async fetch(request) {
    const postURL = 'https://api.boosty.to/v1/blog/ponda/post/5c25608c-d673-4f12-b3cb-282a803fa5e0';
    if (new URL(request.url).pathname !== '/boosty' || request.method !== 'GET') return new Response(null,{status:404});
    const result = await fetch(postURL);
    if (!result.ok) return new Response(null,{status:502});
    const post = await result.json();
    if (!post.hasAccess || post.price !== 0 || post.isBlocked) return new Response(null,{status:403});
    const video = post.data.find(v=>v.type==='ok_video');
    const url = ['high','full_hd','medium','low'].map(q=>video?.playerUrls.find(v=>v.type===q)?.url).find(Boolean);
    if (!url || !/^https:\/\/[\w.-]+\.okcdn\.ru\//.test(url)) return new Response(null,{status:404});
    const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('Range') || 'bytes=0-');
    if (!match) return new Response(null,{status:416});
    const first = Number(match[1]);
    const last = Math.min(first + 2097151, Number(match[2] || Infinity));
    const res = await fetch(url,{headers:{Range:`bytes=${first}-${last}`}});
    if (res.status !== 206) return new Response(null,{status:502});
    const headers = new Headers({'Cache-Control':'no-store','Accept-Ranges':'bytes','Content-Type':'video/mp4'});
    for (const key of ['Content-Range','Content-Length'])
      if (res.headers.has(key)) headers.set(key,res.headers.get(key));
    return new Response(res.body,{status:206,headers});
  }
};
