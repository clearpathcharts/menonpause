export function searchEverywhere(query: string) {
  const encoded = encodeURIComponent(query);

  const urls = [
    `https://www.google.com/search?q=${encoded}`,
    `https://www.tiktok.com/search?q=${encoded}`,
    `https://www.instagram.com/explore/tags/${encoded}`,
    `https://www.facebook.com/search/top?q=${encoded}`,
    `https://www.blogger.com/search?q=${encoded}`,
    `https://vk.com/search?c[q]=${encoded}`,
    `https://www.lemon8-app.com/search?q=${encoded}`
  ];

  urls.forEach(url => window.open(url, "_blank"));
}
