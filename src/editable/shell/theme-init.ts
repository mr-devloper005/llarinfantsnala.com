export const THEME_KEY = 'site-theme'

/*
  The choice lives in <meta name="color-scheme"> in <head>, which the theme CSS
  selects on. Runs before first paint so a dark-mode visitor never sees a flash.
*/
export const themeInitScript = `(function(){try{var m=document.querySelector('meta[name="color-scheme"]');if(!m){m=document.createElement('meta');m.name='color-scheme';document.head.appendChild(m)}m.content=localStorage.getItem('${THEME_KEY}')==='dark'?'dark':'light'}catch(e){}})()`
