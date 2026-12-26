// Pages static redirects cannot read ?id=. Only legacy /level-* paths enter here.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.toLowerCase();
    const cooking = path === '/level-detail-cookingdom.html';
    if (!cooking && path !== '/level-detail.html') return env.ASSETS.fetch(request);

    const id = url.searchParams.get('id');
    const level = id && /^[0-9]+$/.test(id) ? '/level/' + id : '/levels';
    const target = (cooking ? '/cookingdom' : '') + level;
    return Response.redirect(new URL(target, url.origin), 301);
  },
};
