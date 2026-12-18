function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Define the photos array
const photos = [
   "photo1.jpg", "photo2.jpg", "photo3.jpg",
   "photo4.jpg", "photo5.jpg", "photo6.jpg",
   "photo7.jpg", "photo10.jpg", "photo9.jpg",
   "photo11.jpg", "photo12.jpg", "photo13.jpg",
   "photo14.jpg", "photo15.jpg", "photo16.jpg",
   "photo17.jpg", "photo18.jpg", "photo19.jpg",
   "photo20.jpg", "photo21.jpg", "photo22.jpg",
   "photo23.jpg", "photo24.jpg", "photo25.jpg",
   "photo26.jpg", "photo27.jpg", "photo28.jpg",
   "photo29.jpg", "photo30.jpg", "photo31.jpg",
   "photo32.jpg", "photo33.jpg", "photo34.jpg",
   "photo35.jpg", "photo36.jpg", "photo37.jpg",
   "photo38.jpg", "photo39.jpg", "photo40.jpg",
   "photo41.jpg", "photo42.jpg", "photo43.jpg",
   "photo44.jpg", "photo45.jpg", "photo46.jpg",
   "photo47.jpg", "photo48.jpg", "photo49.jpg",
   "photo50.jpg", "photo51.jpg", "photo52.jpg",
   "photo53.jpg", "photo54.jpg", "photo55.jpg",
   "photo56.jpg", "photo57.jpg", "photo58.jpg",
   "photo59.jpg", "photo60.jpg", "photo61.jpg",
   "photo62.jpg", "photo63.jpg", "photo64.jpg",
   "photo65.jpg", "photo66.jpg", "photo67.jpg",
   "photo68.jpg", "photo69.jpg", "photo70.jpg",
   "photo71.jpg", "photo72.jpg", "photo73.jpg",
   "photo74.jpg", "photo75.jpg", "photo76.jpg",
   "photo77.jpg", "photo78.jpg", "photo79.jpg"
];


// Shuffle the photos before rendering
shuffleArray(photos);

const byId = id => document.getElementById(id);
const strip = byId('strip');
let current = 1;
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer;

function draw() {
  const visible = [];
  for (let offset = -2; offset <= 2; offset++) {
    const n = (current + offset + photos.length) % photos.length;
    let frame = strip.querySelector('[data-n="' + n + '"]');
    if (!frame) {
      frame = document.createElement('div');
      frame.dataset.n = n;
      const image = new Image();
      image.src = 'images/image-box-photos/' + photos[n];
      image.alt = 'Photo ' + (n + 1);
      frame.append(image);
      strip.append(frame);
    }
    frame.style.setProperty('--offset', offset);
    frame.className = offset === 0 ? 'center' : 'side';
    frame.setAttribute('aria-hidden', Math.abs(offset) > 1);
    visible.push(frame);
  }
  for (const frame of [...strip.children]) if (!visible.includes(frame)) frame.remove();
  byId('count').textContent = (current + 1) + ' of ' + photos.length;
}
function schedule() {
  clearInterval(timer);
  if (running && !document.hidden) timer = setInterval(() => move(1), 3000);
  byId('motion').textContent = (running ? 'Pause' : 'Start') + ' slideshow';
}
function move(step) {
  current = (current + step + photos.length) % photos.length;
  draw();
  schedule();
}
byId('prev').onclick = () => move(-1);
byId('next').onclick = () => move(1);
byId('motion').onclick = () => { running = !running; schedule(); };
document.addEventListener('visibilitychange', schedule);
draw();
schedule();

const statusLine = byId('status');
const fallback = () => { statusLine.textContent = 'Open song above'; };
const loading = setTimeout(fallback, 12000);
window.onYouTubeIframeAPIReady = () => {
  let triedMuted = false;
  let manual = false;
  const play = byId('play');
  function mutedStart(target) {
    if (manual || triedMuted || target.getPlayerState() === 1) return;
    triedMuted = true;
    target.mute();
    target.playVideo();
    play.textContent = 'Sound on';
    statusLine.textContent = 'Muted';
  }
  new YT.Player('player', {
    videoId: 'ezoOnI95BpE',
    playerVars: { autoplay: 1, playsinline: 1, origin: location.origin, rel: 0 },
    events: {
      onReady({target}) {
        clearTimeout(loading);
        byId('play').disabled = byId('pause').disabled = false;
        play.onclick = () => {
          manual = true;
          target.unMute();
          target.playVideo();
          play.textContent = '▶ Play';
          statusLine.textContent = target.getPlayerState() === 1 ? 'Playing' : 'Loading…';
          setTimeout(() => {
            if (target.getPlayerState() !== 1 && statusLine.textContent === 'Loading…') fallback();
          }, 6000);
        };
        byId('pause').onclick = () => { manual = true; target.pauseVideo(); };
        statusLine.textContent = 'Press Play';
        target.playVideo();
        setTimeout(() => {
          if ([-1,5].includes(target.getPlayerState())) mutedStart(target);
        }, 3000);
      },
      onAutoplayBlocked({target}) {
        if (!manual && !triedMuted) mutedStart(target);
        else {
          play.textContent = '▶ Play';
          statusLine.textContent = 'Press Play';
        }
      },
      onError: fallback,
      onStateChange({data, target}) {
        if (data === 2 || data === 0) manual = true;
        if (data === 1 && target.isMuted()) {
          play.textContent = 'Sound on';
          statusLine.textContent = 'Muted';
          return;
        }
        if ([0,1,2].includes(data)) play.textContent = '▶ Play';
        statusLine.textContent = ({0:'Ended',1:'Playing',2:'Paused',3:'Loading…'})[data] || 'Press Play';
      }
    }
  });
};
const api = document.createElement('script');
api.src = 'https://www.youtube.com/iframe_api';
api.onerror = fallback;
document.head.append(api);
