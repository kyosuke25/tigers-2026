export function jersey(player) {
  return `<svg class="jersey" viewBox="0 0 400 360" aria-hidden="true">
  <defs>
    <pattern id="pinstripes" width="16" height="320" patternUnits="userSpaceOnUse">
      <path stroke="#292a29" stroke-width="1.9" d="M8 0V320"/>
    </pattern>
    <linearGradient id="fabric" x2="0.95" y2="0.35">
      <stop stop-color="#b2b0a5"/>
      <stop offset=".15" stop-color="#fefdf5"/>
      <stop offset=".54" stop-color="#eeeee9"/>
      <stop offset=".8" stop-color="#fffef8"/>
      <stop offset="1" stop-color="#9f9f98"/>
    </linearGradient>
    <linearGradient id="folds" x2="1" y2=".03">
      <stop stop-color="#040e1b" stop-opacity=".38"/>
      <stop offset=".185" stop-color="#192533" stop-opacity="0"/>
      <stop offset=".26" stop-color="#182137" stop-opacity=".15"/>
      <stop offset=".36" stop-color="#ffffff" stop-opacity=".22"/>
      <stop offset=".72" stop-color="#13161e" stop-opacity="0"/>
      <stop offset=".94" stop-color="#292c30" stop-opacity=".38"/>
      <stop offset="1" stop-color="#1d1917" stop-opacity="0"/>
    </linearGradient>
    <path id="shirt" d="M148 25Q200 43 252 25L303 46Q324 56 333 68L314 141 306 158 304 214 315 310Q274 341 200 343 122 340 85 310L95 217 94 159 84 131 67 68Q78 54 99 46Z"/>
    <g id="sleeve">
      <path fill="url(#fabric)" stroke="#c5c5bb" stroke-width="3" d="M101 52Q64 57 49 90L12 160 80 193 111 132Z"/>
      <path fill="none" stroke="#222425" stroke-width="2" d="m25 160 46-85m-31 95 49-107m-33 112 44-98M71 186l36-82"/>
      <path fill="#151619" d="M23 140 11 162 79 195 92 172Z"/>
      <path stroke="#ffcd0b" stroke-width="8" d="M18 151 86 184"/>
      <path fill="#151619" fill-opacity=".24" d="M54 168 92 79 107 121 82 182Z"/>
    </g>
  </defs>
  <use href="#sleeve"/><use href="#sleeve" transform="translate(400) scale(-1 1)"/>
  <use href="#shirt" fill="url(#fabric)"/>
  <use href="#shirt" fill="url(#pinstripes)" opacity=".75"/>
  <use href="#shirt" fill="url(#folds)" opacity=".8"/>
  <path d="M147 25Q199 37 253 25Q249 46 201 48 155 47 147 25" fill="#17191b"/>
  <path d="M151 28Q197 54 249 28" fill="none" stroke="#ffcf13" stroke-width="5"/>
  <path fill="#404445" opacity=".21" d="M90 112 99 172 109 111 98 216 91 282 115 206 105 307 91 298 85 310 95 212ZM310 102 285 141 305 126 281 210 301 162 297 239 313 299 304 185Z"/>
  <path fill="none" stroke="#242522" stroke-width="1.4" opacity=".42" d="M86 299Q201 359 312 299M105 157Q99 58 79 59M295 157Q301 58 321 59"/>
  <text x="200" y="102" text-anchor="middle" style="font:700 40px 'Barlow Condensed',sans-serif;letter-spacing:3px" fill="#101113" stroke="#f5f5f1" stroke-width="5" paint-order="stroke">${player.roman.split(' ')[1]}</text>
  <text x="200" y="271" text-anchor="middle" style="font:400 174px Anton,sans-serif;letter-spacing:3px" fill="#101113" stroke="#eeb807" stroke-width="6" paint-order="stroke">${player.no}</text>
</svg>`
}
