
// The Idea Vault now lives inside Writing. Old URLs keep working through a small redirect page.
export function redirectPage(site, to) {
  const url = `${site.siteUrl}${to}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved · ${site.name}</title>
<meta name="description" content="This page has moved to ${url}.">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${to}">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><p>This page has moved. <a href="${to}">Continue to the new page</a>.</p></body></html>`;
}
