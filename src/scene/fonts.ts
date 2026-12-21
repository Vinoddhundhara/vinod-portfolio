/** Canvas text needs the page's fonts loaded first, or it falls back to system fonts. */
export const fonts = { version: 0 }
export const fontsReady: Promise<void> = Promise.all([
  document.fonts.load('600 40px "Unbounded Variable"'),
  document.fonts.load('800 40px "Unbounded Variable"'),
  document.fonts.load('500 40px "Figtree Variable"'),
  document.fonts.load('700 40px "Figtree Variable"'),
  document.fonts.load('500 40px "JetBrains Mono Variable"'),
]).then(
  () => { fonts.version++ },
  () => { fonts.version++ },
)
