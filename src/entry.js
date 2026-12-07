(function () {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const loading = byId('loading');
  const fallback = byId('simple-room');
  const switches = byId('station-switches');
  const title = loading.querySelector('.glow-title');
  document.title = CONTENT.cafe;
  title.textContent = 'Merry Christmas';
  fallback.querySelector('h1').textContent = CONTENT.cafe;
  if (document.fonts) {
    document.fonts.load('42px "Princess Sofia"', title.textContent).then(revealTitle, revealTitle);
    setTimeout(revealTitle, 2500);
  } else revealTitle();
  function revealTitle() {
    title.style.visibility = 'visible';
  }

  function grainURL(size = 140) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d'),
      d = g.createImageData(size, size);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 40;
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL();
  }

  byId('grain').style.backgroundImage = 'url(' + grainURL() + ')';

  const root = document.documentElement;
  const visible = window.visualViewport;
  function sizePanels() {
    // Keep only the station contents scrollable when the keyboard opens.
    const height = visible ? visible.height : window.innerHeight;
    root.style.setProperty('--visible-height', Math.round(height) + 'px');
    root.style.setProperty('--visible-top', Math.round(visible ? visible.offsetTop : 0) + 'px');
  }
  sizePanels();
  if (visible) {
    visible.addEventListener('resize', sizePanels);
    visible.addEventListener('scroll', sizePanels);
  }
  window.addEventListener('resize', sizePanels);
  async function showStationMenu() {
    if (!fallback.hidden) return;
    document.body.classList.add('flat-mode');
    loading.classList.add('hide');
    fallback.hidden = false;
    const data = window.CafeGuestData;
    await Promise.all([Photos.load(), data.ready]);
    const gallery = document.createElement('div');
    gallery.className = 'guest-prints';
    gallery.setAttribute('aria-label', '挂好的拍立得');
    fallback.appendChild(gallery);
    const renderPrints = () => {
      gallery.textContent = '';
      for (const url of data.getPhotos()) {
        const print = document.createElement('img');
        print.src = url;
        print.alt = '你的拍立得';
        gallery.appendChild(print);
      }
    };
    renderPrints();
    const hangPrint = (canvas) => {
      const print = document.createElement('canvas');
      print.width = 300;
      print.height = 365;
      print.getContext('2d').drawImage(canvas, 0, 0, 300, 365);
      data.setPhotos([print.toDataURL('image/jpeg', 0.85), ...data.getPhotos()].slice(0, 6));
      renderPrints();
    };
    for (const station of Stations.LIST) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tag show';
      const label = document.createElement('small');
      label.textContent = station.zh;
      button.textContent = station.en;
      button.appendChild(label);
      switches.appendChild(button);
      button.addEventListener('click', () => {
        if (window.cafeSound) window.cafeSound.start();
        Stations.open(station.id, {
          onPhoto: hangPrint,
          onDone() {
            button.classList.add('done');
            if (station.id === 'love') {
              fallback.querySelector('p').textContent = CONTENT.finale;
              fallback.classList.add('lit');
            }
          },
          onClose() {
            button.focus();
          },
        });
      });
    }
  }
  window.addEventListener('cafe-no-webgl', showStationMenu);
  const roomScript = document.querySelector('script[data-room]');
  if (roomScript) roomScript.addEventListener('error', showStationMenu);
})();
