/* Photo viewer for post images, built on PhotoSwipe 5 (js/photoswipe/, MIT).
 *
 * - Costs nothing until it is used: the PhotoSwipe module and its CSS are
 *   loaded on the first click (and warmed up when the pointer first moves
 *   over a photo).
 * - The gallery is the photos of the language being shown; the hidden zh/en
 *   copy of the post is skipped. Images inside links keep the link.
 * - Captions come from the photo's <figcaption>, or its alt text.
 * - Sizes come from numeric width/height attributes, otherwise from the
 *   loaded image itself.
 *
 * This file only registers listeners, so it can load early (right after
 * the header) and the photos are clickable before slow scripts finish.
 */
(function () {
  var BASE = '/js/photoswipe/';
  var SELECTOR = '.post-content img';
  var modulePromise = null;

  function loadPhotoSwipe() {
    if (!modulePromise) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = BASE + 'photoswipe.css';
      document.head.appendChild(link);
      modulePromise = import(BASE + 'photoswipe.esm.min.js').then(function (m) { return m.default; });
    }
    return modulePromise;
  }

  function isGalleryImage(img) {
    return img && img.matches && img.matches(SELECTOR) && !img.closest('a');
  }

  function galleryImages() {
    return Array.prototype.filter.call(document.querySelectorAll(SELECTOR), function (img) {
      return isGalleryImage(img) && img.offsetParent !== null; // visible language only
    });
  }

  function sizeOf(img) {
    var w = img.getAttribute('width'), h = img.getAttribute('height');
    if (/^\d+$/.test(w) && /^\d+$/.test(h)) return [+w, +h]; // ignore width="100%"
    if (img.naturalWidth) return [img.naturalWidth, img.naturalHeight];
    return [1600, 1200];
  }

  function fillCaption(el, img) {
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    if (cap) el.innerHTML = cap.innerHTML;            // authored markup, e.g. <em>
    else el.textContent = img.getAttribute('alt') || '';
    el.hidden = !el.textContent.trim();
  }

  function labels() {
    var en = (document.documentElement.lang || '').indexOf('en') === 0;
    return en
      ? { closeTitle: 'Close (Esc)', zoomTitle: 'Zoom', arrowPrevTitle: 'Previous', arrowNextTitle: 'Next', errorMsg: 'The image could not be loaded.' }
      : { closeTitle: '关闭（Esc）', zoomTitle: '缩放', arrowPrevTitle: '上一张', arrowNextTitle: '下一张', errorMsg: '图片加载失败' };
  }

  function open(img) {
    var imgs = galleryImages();
    var index = imgs.indexOf(img);
    if (index < 0) return;
    var dataSource = imgs.map(function (el) {
      var s = sizeOf(el);
      var src = el.currentSrc || el.src;
      return { src: src, msrc: src, width: s[0], height: s[1], alt: el.getAttribute('alt') || '', element: el };
    });
    loadPhotoSwipe().then(function (PhotoSwipe) {
      var options = labels();
      options.dataSource = dataSource;
      options.index = index;
      options.bgOpacity = 1;
      options.showHideAnimationType = 'zoom';   // grows out of the photo in the page
      options.wheelToZoom = false;
      options.closeOnVerticalDrag = true;      // swipe down to close on phones
      // leave room for the caption on wide screens; use the whole screen on phones
      options.paddingFn = function (viewport) {
        return viewport.x < 600 ? { top: 0, bottom: 0, left: 0, right: 0 }
                                : { top: 36, bottom: 76, left: 64, right: 64 };
      };
      var pswp = new PhotoSwipe(options);
      pswp.on('uiRegister', function () {
        pswp.ui.registerElement({
          name: 'custom-caption',
          order: 9,
          isButton: false,
          appendTo: 'root',
          onInit: function (el) {
            pswp.on('change', function () { fillCaption(el, pswp.currSlide.data.element); });
          }
        });
      });
      pswp.init();
    });
  }

  document.addEventListener('click', function (e) {
    var img = e.target;
    if (!isGalleryImage(img) || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(img);
  });

  // keyboard: photos are focusable and open with Enter / Space
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && isGalleryImage(e.target)) {
      e.preventDefault();
      open(e.target);
    }
  });

  // warm up the module the first time a pointer reaches a photo
  document.addEventListener('pointerover', function warm(e) {
    if (isGalleryImage(e.target)) {
      loadPhotoSwipe();
      document.removeEventListener('pointerover', warm);
    }
  });

  function markFocusable() {
    Array.prototype.forEach.call(document.querySelectorAll(SELECTOR), function (img) {
      if (!isGalleryImage(img)) return;
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markFocusable);
  else markFocusable();
})();
