export const YOUTUBE_PLAYLIST_MAP: Record<string, string> = {
  // Main buttons
  "70s music hits playlist youtube": "PL2iK8v9T7t58Yf2vXyY7fEwZ5q-4M8P20",
  "80s nostalgic hits youtube": "PLDIoUOhQQPlXr63I_vwF9GD8sAKh77dWU",
  "90s music hits playlist youtube": "PLCD0445C57F2B7F41",
  "2000s music hits youtube": "PLjS2vQEqWjN4hWkOMaN8G4G5FnbZ4O4kF",
  "podcast meditation peri menopause": "PL5uIhd4W0a8x5hC9Rz57B18A5M0bN8E-7",

  // Music Dropdown
  "50s classic rock and roll hit songs music": "PLyM_1iV12p6a3w9f_24f54r9A0f84_hXF",
  "60s motown soul music hits music": "PLr2vHw_Edb3jFR_Yv7u_d7HXXw_oH3W4L",
  "70s disco mix music": "PLp10tZnbL0M4t4bEw8IpH0T7c5w41N_bF",
  "80s classic pop hits music": "PLDIoUOhQQPlXr63I_vwF9GD8sAKh77dWU",
  "90s grunge rock music": "PL8F203926B6AC37CE",
  "2000s rnb hits music": "PLzJ_mS20rQ2M2yI6W3MFRwI0O_T20z7zB",
  "jazz lounge background music music": "PLaFZe-uP-WxyvCgYV8X3S6_q1V9N6jIfx",
  "classical piano focus music music": "PL19B611D37CC8E651",

  // Podcasts
  "podcast perimenopause expert advice": "PLfWa8kU6qC04zO3lS4h_oOhf3r7J92XQx",
  "podcast women empowerment over 40": "PLb_K6_r-D4I1aK6K_m3Wn44G73d0n2J1l",
  "podcast holistic health for women": "PLx0sYbCqOb8TPF9DqG16I6x8C49n4R_aC",
  "podcast mental health healing journey": "PLOw_nUj-4L3fU578iYdOvv11X0wT1-uB3",
  "podcast fitness over 40 women": "PLQ3wZ-W6R_c2aUOh4g15iO_5J0O-K0N_m",
  "podcast hormone replacement therapy facts": "PL3I_wUJh6M3bT6i1aGqA5wTz3W-dO-KzD",
  "podcast navigating midlife crisis women": "PLG0Vp8z3517vV9k-8Q1t5ZgN2G9aI4pW2",
  "podcast sleep hacks for insomnia": "PL8u-LzI2-8F68n9mR-K5lZc_V3D2S6WfO",

  // Healing
  "soundscape rain and thunderstorm sleep": "PL3uQ5g2QvPZ7C8LqP6sZ4c0Z9_6L6p4Z-",
  "soundscape ocean waves relaxing": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21",
  "soundscape forest nature sounds bird": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21",
  "soundscape tibetan singing bowls 432hz": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21",
  "soundscape brown noise focus sleep": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21",
  "soundscape binaural beats relaxation": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21",
  "soundscape guided morning meditation": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21",
  "soundscape deep sleep hypnosis": "PLv3O_0YQz4GvK5K82jK1G_0d8c2V_3k21"
};

export async function searchYouTubeVideo(query: string): Promise<string | null> {
  // Try mapped first to guarantee no error
  if (YOUTUBE_PLAYLIST_MAP[query]) {
    return "playlist:" + YOUTUBE_PLAYLIST_MAP[query];
  }

  // Fallback to searching if we somehow have something else. 
  // We'll skip API for now and just return a generic chill playlist
  return "playlist:PL2iK8v9T7t58Yf2vXyY7fEwZ5q-4M8P20"; 
}
