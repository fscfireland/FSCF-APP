// Photo taking (owner, 18 Dec 2026): "the camera always opened facing me … I wanted to be able to take multiple
// photographs at a time". Two ways, whichever the phone allows:
// 1. The app's own camera (top-level page, i.e. the web address): opens on the BACK camera (facingMode environment),
//    take as many photos as you like, Done saves them all.
// 2. Inside the Claude app the page can't run the camera itself, so the phone's camera app opens (capture="environment"
//    asks it for the back camera; some phones remember the last camera used). After each photo a "Take another" button
//    opens it again straight away.
import { toastAction } from './ui.js';

const liveOk = () => !!navigator.mediaDevices?.getUserMedia && window.top === window.self;

// Full-screen camera. Resolves with the photos taken (File[]), or null when the camera could not start.
export function snapPhotos({ title = 'Photos' } = {}) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'cam-wrap';
    wrap.innerHTML = `<video class="cam-video" playsinline muted autoplay></video>
      <div class="cam-top"><b>${title}</b><span class="cam-n">0 taken</span></div>
      <div class="cam-bar">
        <button type="button" class="btn cam-cancel">Cancel</button>
        <button type="button" class="cam-shoot" aria-label="Take photo"><span></span></button>
        <button type="button" class="btn primary cam-done">Done</button>
      </div>
      <div class="cam-thumbs"></div>`;
    document.body.append(wrap);
    const video = wrap.querySelector('video');
    const shots = [];
    let stream = null;
    const urls = [];
    // stop the camera, free the thumbnails (v0.135.3: the web address crashed with "Aw, Snap" on the owner's phone)
    const finish = (val) => { stream?.getTracks().forEach((t) => t.stop()); video.srcObject = null; urls.forEach((u) => URL.revokeObjectURL(u)); wrap.remove(); resolve(val); };
    wrap.querySelector('.cam-cancel').onclick = () => finish([]);
    wrap.querySelector('.cam-done').onclick = () => finish(shots);
    wrap.querySelector('.cam-shoot').onclick = () => {
      if (!video.videoWidth) return;
      const c = document.createElement('canvas');
      c.width = video.videoWidth; c.height = video.videoHeight;
      c.getContext('2d').drawImage(video, 0, 0);
      wrap.classList.add('cam-flash'); setTimeout(() => wrap.classList.remove('cam-flash'), 120);
      c.toBlob((b) => {
        c.width = 0; c.height = 0; // free the full-size canvas straight away
        if (!b) return;
        const f = new File([b], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        shots.push(f);
        wrap.querySelector('.cam-n').textContent = `${shots.length} taken`;
        const im = document.createElement('img');
        im.src = URL.createObjectURL(b); urls.push(im.src); im.alt = `Photo ${shots.length}`;
        wrap.querySelector('.cam-thumbs').prepend(im);
      }, 'image/jpeg', 0.9);
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
      .then((s) => { stream = s; video.srcObject = s; return video.play(); })
      .catch(() => finish(null));
  });
}

// Wire a "Photo" button (a <label> holding <input type=file capture>) so it opens the back camera and allows
// several photos. onFiles(files) gets the photos either way.
export function wireCamera(input, onFiles, { title } = {}) {
  if (!input) return;
  const label = input.closest('label');
  const fallback = (files) => {
    onFiles(files);
    toastAction(`Photo added`, 'Take another', () => input.click());
  };
  input.onchange = (e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) fallback(files); };
  const live = () => snapPhotos({ title }).then((files) => {
    if (files === null) { toastAction('The camera could not start here', 'Use the camera app', () => input.click()); return; }
    if (files.length) onFiles(files);
  });
  if (!label) { input._live = liveOk() ? live : null; return; }
  label.addEventListener('click', (e) => {
    if (e.target === input || !liveOk()) return; // phone's camera app (inside the Claude app)
    e.preventDefault();
    live();
  });
}
