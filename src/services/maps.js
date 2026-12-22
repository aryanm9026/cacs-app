import { colors as c } from "../theme/tokens.js";

const origins = ["https://mapsnit.co.in", "https://www.mapsnit.co.in"];
export const mapURL = origins[1] + "/";
export const layerNames = ["Event Venues", "Main Stage & Gates", "Live Shuttles", "Food Stalls", "Water", "Washrooms", "First Aid"];
export const allowedMapURL = (url) => typeof url === "string" &&
  origins.some((origin) => url === origin || url.startsWith(origin + "/"));

export function focusVenue(venue) {
  return { action: "FOCUS_VENUE", venueId: venue.id, venueName: venue.name, autoRoute: true };
}

export function readMapMessage({ url, data }) {
  if (!allowedMapURL(url) || typeof data !== "string" || data.length > 4096) return null;
  try {
    const message = JSON.parse(data);
    const action = message.action ?? message.type;
    if (!["MAP_READY", "PIN_SELECTED", "MAP_ERROR"].includes(action)) return null;
    return { ...message, action };
  } catch {
    return null;
  }
}

export const mapTheme = `
(function(){
  if (!${JSON.stringify(origins)}.includes(location.origin) || document.getElementById('blitz-theme')) return;
  const style = document.createElement('style');
  style.id = 'blitz-theme';
  style.textContent = 'html,body,#root,.app,.splash,.leaflet-container,.panel,.floating {background-color:${c.surface}!important;color:${c.textPrimary}!important} .pin.bus .pin-icon,.current-dot {background:${c.accentSecondary}!important} .leaflet-overlay-pane path[stroke-width="6"],.trip .primary {stroke:${c.accentPrimary}!important} .blitz-hidden{display:none!important}';
  (document.head || document.documentElement)?.appendChild(style);
})();true;`;

// MapsNIT currently exposes a Leaflet UI. Translate native messages to the site's public controls.
export const mapBridge = mapTheme + `
(function(){
  if(!${JSON.stringify(origins)}.includes(location.origin) || window.__blitzMap) return;
  window.__blitzMap = true;
  const send = (action, extra={}) => window.ReactNativeWebView.postMessage(JSON.stringify({action,...extra}));
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const normalize = text => (text || '').trim().toLowerCase();
  let enabled = null, pending = null, lastPin = '', ready = false;
  function layers(){
    if(!enabled) return;
    const rules = [/vltc|lecture theatre|prabha|oat|open air|lawn|event/i, /gate|stage|central lawn/i, /shuttle|bus/i, /food|canteen|cafe|juice|spice square|restaurant/i, /water/i, /toilet|washroom|restroom/i, /health|medical|first aid|dispensary/i];
    const names = ${JSON.stringify(layerNames)};
    for(const pin of all('.pin')){
      const label = pin.classList.contains('bus') ? 'bus' : pin.textContent;
      const groups = names.filter((name,i) => rules[i].test(label));
      pin.classList.toggle('blitz-hidden', groups.length > 0 && !groups.some(name => enabled.includes(name)));
    }
  }
  function sync(){
    if(!ready && one('.leaflet-container') && one('.app')){
      ready = true;
      one('.theme[aria-label="Dark mode"]')?.click();
      send('MAP_READY');
    }
    const name = one('.place-head h2')?.textContent?.trim();
    if(name && name !== lastPin && !pending) send('PIN_SELECTED',{venueName:name});
    lastPin = name || '';
    layers();
  }
  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  sync();
  function focus(message){
    clearInterval(pending);
    const name = normalize(message.venueName);
    let attempts = 0;
    pending = setInterval(() => {
      if(++attempts > 28){
        clearInterval(pending); pending = null;
        send('MAP_ERROR',{venueId:message.venueId}); return;
      }
      const title = normalize(one('.place-head h2')?.textContent);
      const matches = text => text === name || (name === 'oat' && text === 'open air theatre') || (name === 'vltc' && text === 'vivekananda lecture theatre complex');
      if(matches(title)){
        const button = all('.details button').find(b => normalize(b.textContent) === 'directions');
        if(message.autoRoute && !button) return;
        clearInterval(pending); pending = null; lastPin = one('.place-head h2').textContent.trim();
        if(message.autoRoute) button.click();
        return;
      }
      if(!one('.search input') && one('.icon-btn.back')) {one('.icon-btn.back').click();return;}
      if(one('.floating.reopen')) {one('.floating.reopen').click();return;}
      const result = all('.place-select').find(b => matches(normalize(b.querySelector('strong')?.textContent)));
      if(result) { result.click(); return; }
      const input = one('.search input');
      if(input && normalize(input.value) !== name){
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,message.venueName);
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }
    },160);
  }
  function receive(event){
    if(event.source && event.source !== window) return;
    let message;
    try {message = JSON.parse(event.data)} catch {return}
    if(message?.action === 'FOCUS_VENUE') focus(message);
    if(message?.action === 'SET_LAYERS' && Array.isArray(message.layers)){enabled = message.layers; layers();}
    if(message?.action === 'LOCATE_USER'){
      all('.map-controls button').find(b => /locate|my location|current location/i.test(b.getAttribute('aria-label')))?.click();
    }
  }
  document.addEventListener('message', receive);
  window.addEventListener('message', receive);
})();true;`;
