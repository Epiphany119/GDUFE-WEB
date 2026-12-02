(function () {
  const data = window.JPZX_DATA;
  const app = document.getElementById('app');
  if (!data || !app) return;

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (child) {
        if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
      });
    }
    return node;
  }

  // 全站统一当前页面跳转
  function extLink(url, className, children, title) {
    const attrs = { href: url, target: '_self' };
    if (className) attrs.className = className;
    if (title) attrs.title = title;
    return el('a', attrs, children);
  }

  function buildSubMenu(items) {
    return el('ul', { className: 'sub-menu' }, items.map(function (item) {
      const hasSub = item.children && item.children.length > 0;
      const linkChildren = [el('span', { text: item.title })];
      if (hasSub) linkChildren.push(el('span', { text: '▸' }));
      const liChildren = [extLink(item.url, 'sub-link', linkChildren)];
      if (hasSub) liChildren.push(buildSubMenu(item.children));
      return el('li', { className: 'sub-item' }, liChildren);
    }));
  }

  // 1. Header
  const dateArea = el('div', { className: 'top-date', id: 'date-area' });
  const now = new Date();
  const weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const pad = function (n) { return String(n).padStart(2, '0'); };
  dateArea.textContent = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + weeks[now.getDay()];

  const headTop = el('div', { className: 'headTop' }, [
    el('div', { className: 'inner headTop-inner' }, [
      el('div', { className: 'site-rale' }, [
        el('ul', null, data.topLinks.map(function (l) {
          return el('li', null, [extLink(l.url, '', l.text)]);
        }))
      ]),
      dateArea
    ])
  ]);

  const logoImg = el('img', { id: 'headerLogoImg', src: data.site.logo, alt: '广东财经大学校徽' });
  const logoFallback = el('div', { id: 'headerLogoFallback', className: 'logo-fallback', text: '广财' });
  logoImg.addEventListener('error', function () {
    logoImg.style.display = 'none';
    logoFallback.style.display = 'flex';
  });

  const searchInput = el('input', {
    type: 'text',
    id: 'searchInput',
    className: 'search-title',
    placeholder: '站内搜索',
    autocomplete: 'off'
  });
  const searchDropdown = el('div', { className: 'search-results-dropdown', id: 'searchDropdown' });
  const searchForm = el('form', { className: 'wp-search', id: 'siteSearchForm' }, [
    searchInput,
    el('button', { type: 'submit', className: 'search-submit', text: '搜索' })
  ]);

  const mobileMenuBtn = el('button', {
    className: 'navi-aside-toggle',
    id: 'mobileMenuBtn',
    type: 'button',
    'aria-label': '打开导航菜单',
    text: '☰'
  });

  const quickChildren = [];
  data.quickLinks.forEach(function (q, idx) {
    if (idx > 0) quickChildren.push(el('span', { className: 'site-quick-sep', text: '/' }));
    quickChildren.push(extLink(q.url, '', q.text));
  });

  const headerMid = el('div', { className: 'header' }, [
    el('div', { className: 'inner header-inner' }, [
      el('div', { className: 'sitelogo' }, [
        extLink(data.baseUrl + '/main.htm', '', [
          el('div', { className: 'logo-img-wrap' }, [logoImg, logoFallback]),
          el('div', { className: 'sitetitle' }, [
            el('p', { className: 'cn', text: data.site.cnTitle }),
            el('p', { className: 'en', text: data.site.enTitle })
          ])
        ], '返回教学质量监控与评估中心首页')
      ]),
      mobileMenuBtn,
      el('div', { className: 'head-right' }, [
        el('div', { className: 'searchbox' }, [searchForm, searchDropdown]),
        el('div', { className: 'site-quick' }, quickChildren)
      ])
    ])
  ]);

  const navBar = el('nav', { className: 'nav wp-navi', id: 'nav' }, [
    el('div', { className: 'inner' }, [
      el('ul', { className: 'wp-menu' }, data.nav.map(function (item) {
        const hasSub = item.children && item.children.length > 0;
        const linkChildren = [document.createTextNode(item.title)];
        if (hasSub) linkChildren.push(el('span', { className: 'nav-caret', text: ' ▾' }));
        const liChildren = [extLink(item.url, 'menu-link', linkChildren)];
        if (hasSub) liChildren.push(buildSubMenu(item.children));
        return el('li', { className: 'menu-item' + (item.active ? ' active' : '') }, liChildren);
      }))
    ])
  ]);

  const headerAll = el('header', { className: 'headAll' }, [headTop, headerMid]);

  // Mobile Drawer
  const mobileMask = el('div', { className: 'mobile-drawer-mask', id: 'mobileDrawerMask' });
  const mobileCloseBtn = el('button', { className: 'mobile-drawer-close', type: 'button', text: '×' });
  const mobileNavList = el('ul', { className: 'mobile-nav-list' }, data.nav.map(function (item) {
    const flatSubs = [];
    if (item.children) {
      item.children.forEach(function (c) {
        flatSubs.push(c);
        if (c.children) c.children.forEach(function (gc) { flatSubs.push(gc); });
      });
    }
    const rowChildren = [extLink(item.url, '', item.title)];
    const liChildren = [];
    if (flatSubs.length > 0) {
      const toggle = el('button', { className: 'mobile-sub-toggle', type: 'button', text: '+' });
      const subWrap = el('div', { className: 'mobile-sub-list' }, flatSubs.map(function (s) {
        return extLink(s.url, '', s.title);
      }));
      toggle.addEventListener('click', function () {
        const opened = subWrap.classList.toggle('open');
        toggle.textContent = opened ? '−' : '+';
      });
      rowChildren.push(toggle);
      liChildren.push(el('div', { className: 'mobile-nav-row' }, rowChildren));
      liChildren.push(subWrap);
    } else {
      liChildren.push(el('div', { className: 'mobile-nav-row' }, rowChildren));
    }
    return el('li', null, liChildren);
  }));

  const mobileDrawer = el('aside', { className: 'mobile-drawer', id: 'mobileDrawer' }, [
    el('div', { className: 'mobile-drawer-head' }, [el('span', { text: '导航菜单' }), mobileCloseBtn]),
    mobileNavList
  ]);

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    mobileMask.classList.remove('open');
  }
  mobileMenuBtn.addEventListener('click', function () {
    mobileDrawer.classList.add('open');
    mobileMask.classList.add('open');
  });
  mobileCloseBtn.addEventListener('click', closeDrawer);
  mobileMask.addEventListener('click', closeDrawer);

  // 2. 全屏轮播大图 (无遮挡标题框，干净充满整个首屏)
  const bannerSlides = data.banners.map(function (b, idx) {
    const img = el('img', { src: b.img, alt: b.title });
    img.addEventListener('error', function () { img.style.opacity = '0'; });
    return el('div', { className: 'banner-slide' + (idx === 0 ? ' active' : '') }, [
      extLink(b.url, '', [img], b.title)
    ]);
  });

  const dotsWrap = el('div', { className: 'banner-dots' });
  const prevBtn = el('button', { className: 'banner-btn banner-prev', type: 'button', text: '‹' });
  const nextBtn = el('button', { className: 'banner-btn banner-next', type: 'button', text: '›' });
  const bannerSection = el('section', { className: 'mbanner', id: 'top' }, [
    el('div', { className: 'banner-track' }, bannerSlides),
    prevBtn,
    nextBtn,
    dotsWrap
  ]);

  let currentSlide = 0;
  let slideTimer = null;
  const dots = bannerSlides.map(function (_, idx) {
    const d = el('button', { className: 'banner-dot' + (idx === 0 ? ' active' : ''), type: 'button' });
    d.addEventListener('click', function () { goToSlide(idx); startAuto(); });
    dotsWrap.appendChild(d);
    return d;
  });

  function goToSlide(index) {
    bannerSlides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    currentSlide = (index + bannerSlides.length) % bannerSlides.length;
    bannerSlides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  }
  function startAuto() {
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = setInterval(function () { goToSlide(currentSlide + 1); }, 5000);
  }
  prevBtn.addEventListener('click', function () { goToSlide(currentSlide - 1); startAuto(); });
  nextBtn.addEventListener('click', function () { goToSlide(currentSlide + 1); startAuto(); });
  bannerSection.addEventListener('mouseenter', function () { if (slideTimer) clearInterval(slideTimer); });
  bannerSection.addEventListener('mouseleave', startAuto);
  startAuto();

  function buildSectionHead(cn, en, moreText, moreUrl) {
    return el('div', { className: 'section-tt' }, [
      el('h2', { className: 'section-tit' }, [
        el('span', { className: 'title', text: cn }),
        el('span', { className: 'entit', text: en })
      ]),
      extLink(moreUrl, 'more-link', moreText)
    ]);
  }

  // 3. 区块一：教评动态（完全参考 gucm 三列并排：左1大定图 + 中2小定图 + 右6条双色日期列表）
  const bigCard = extLink(data.newsFeaturedMain.url, 'news-big-card', [
    el('img', { src: data.newsFeaturedMain.img, alt: data.newsFeaturedMain.title }),
    el('div', { className: 'news-card-overlay' }, [
      el('div', { className: 'overlay-date', text: data.newsFeaturedMain.date }),
      el('div', { className: 'overlay-title', text: data.newsFeaturedMain.title })
    ])
  ]);

  const midCol = el('div', { className: 'news-mid-col' }, data.newsFeaturedSub.slice(0, 2).map(function (item) {
    return extLink(item.url, 'news-mid-card', [
      el('img', { src: item.img, alt: item.title }),
      el('div', { className: 'news-card-overlay' }, [
        el('div', { className: 'overlay-date', text: item.date }),
        el('div', { className: 'overlay-title', text: item.title })
      ])
    ]);
  }));

  const newsListCol = el('ul', { className: 'news-list-col' }, data.newsList.map(function (item) {
    return el('li', null, [
      extLink(item.url, 'date-news-link', [
        el('div', { className: 'date-badge' }, [
          el('span', { className: 'md', text: item.md }),
          el('span', { className: 'yy', text: item.yy })
        ]),
        el('div', { className: 'date-news-title', text: item.title })
      ])
    ]);
  }));

  const main1 = el('section', { className: 'section-block', id: 'main1' }, [
    el('div', { className: 'inner' }, [
      buildSectionHead('教评动态', '-NEWS', '更多+', 'https://jpzx.gdufe.edu.cn/12339/list.htm'),
      el('div', { className: 'main1-grid' }, [
        el('div', { className: 'news-photo-stack' }, [bigCard, midCol]),
        newsListCol
      ])
    ])
  ]);

  // 4. 区块二：通知公告 + 三张宽敞圆角白卡（通知公告 / 教学督导 / 规章制度，完全对齐 gucm 视觉节奏）
  const main2 = el('section', { className: 'section-block bg-white', id: 'main2' }, [
    el('div', { className: 'inner' }, [
      buildSectionHead('通知公告', '-NOTICE', '更多+', 'https://jpzx.gdufe.edu.cn/12340/list.htm'),
      el('div', { className: 'main2-grid' }, data.columns.map(function (col) {
        const listItems = col.items.map(function (it, idx) {
          const li = el('li', { className: 'gucm-news-item' + (idx === 0 ? ' featured-row' : '') }, [
            extLink(it.url, '', [
              el('div', { className: 'gucm-news-date', text: it.date }),
              el('div', { className: 'gucm-news-title', text: '· ' + it.title })
            ])
          ]);
          return li;
        });

        // 悬停其他条目时动态切换高亮条（类似 gucm 交互）
        listItems.forEach(function (li) {
          li.addEventListener('mouseenter', function () {
            listItems.forEach(function (other) { other.classList.remove('featured-row'); });
            li.classList.add('featured-row');
          });
        });

        return el('div', { className: 'gucm-card' }, [
          el('div', { className: 'gucm-card-tt' }, [
            el('h3', { className: 'gucm-card-tit' }, [
              el('span', { className: 'entit', text: col.enTitle }),
              el('span', { className: 'title', text: col.title })
            ]),
            extLink(col.moreUrl, 'gucm-card-more', '更多+')
          ]),
          el('ul', { className: 'gucm-news-list' }, listItems)
        ]);
      }))
    ])
  ]);

  // 5. 区块三：培训平台（保留原站 8 大平台与下载专区，宽敞四列布局）
  const platformsSection = el('section', { className: 'section-block', id: 'platforms' }, [
    el('div', { className: 'inner' }, [
      buildSectionHead('培训平台', '-PLATFORMS', '下载专区+', 'https://jpzx.gdufe.edu.cn/12343/list.htm'),
      el('div', { className: 'platform-grid' }, data.platforms.map(function (p) {
        return extLink(p.url, 'platform-card', [
          el('div', { className: 'platform-icon', text: p.num }),
          el('div', { className: 'platform-info' }, [
            el('h4', { text: p.name }),
            el('p', { text: p.desc })
          ])
        ]);
      }))
    ])
  ]);

  // 6. Footer (参考 gucm 四列深色页脚 + 方形 TOP 按钮)
  const linkWraps = data.footerLinks.map(function (group) {
    const btn = el('button', { type: 'button', className: 'links-arrow' }, [
      el('span', { text: group.label }),
      el('span', { text: '>' })
    ]);
    const list = el('div', { className: 'link-items' }, group.items.map(function (it) {
      return extLink(it.url, '', it.text);
    }));
    const wrap = el('div', { className: 'links-wrap' }, [btn, list]);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const isOpen = wrap.classList.contains('open');
      linkWraps.forEach(function (w) { w.classList.remove('open'); });
      if (!isOpen) wrap.classList.add('open');
    });
    return wrap;
  });

  document.addEventListener('click', function () {
    linkWraps.forEach(function (w) { w.classList.remove('open'); });
  });

  const goTopBtn = el('button', { className: 'goTop', type: 'button' }, [
    el('span', { text: '∧' }),
    el('span', { text: 'TOP' })
  ]);
  goTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const footLogo = el('img', { className: 'foot-logo-img', src: data.site.logo, alt: '广东财经大学' });
  footLogo.addEventListener('error', function () { footLogo.style.display = 'none'; });

  const footer = el('footer', { className: 'footer', id: 'footer' }, [
    el('div', { className: 'footTop' }, [
      el('div', { className: 'inner footTop-grid' }, [
        el('div', null, [
          footLogo,
          el('div', { className: 'foot-brand-title', text: data.site.cnTitle }),
          el('div', { className: 'foot-brand-en', text: data.site.enTitle })
        ]),
        el('div', { className: 'foot-contact' }, [
          el('div', { className: 'foot-col-title', text: '联系我们' }),
          el('p', { text: '地址：' + data.site.address }),
          el('p', { text: '邮编：' + data.site.postcode }),
          el('p', { text: '电话：' + data.site.phone }),
          el('p', { text: '官网：' + data.site.domain })
        ]),
        el('div', null, [
          el('div', { className: 'botlinks' }, linkWraps)
        ]),
        el('div', { className: 'foot-qr' }, [
          el('div', { className: 'foot-qr-box' }, [
            el('img', { src: data.site.qrCode, alt: '学校微信二维码' })
          ]),
          el('div', { className: 'foot-qr-label', text: '学校微信' })
        ])
      ])
    ]),
    el('div', { className: 'footBott' }, [
      el('div', { className: 'inner footBott-inner' }, [
        el('p', { text: data.site.copyright }),
        goTopBtn
      ])
    ])
  ]);

  // Assemble Page
  app.appendChild(headerAll);
  app.appendChild(navBar);
  app.appendChild(mobileMask);
  app.appendChild(mobileDrawer);
  app.appendChild(bannerSection);
  app.appendChild(main1);
  app.appendChild(main2);
  app.appendChild(platformsSection);
  app.appendChild(footer);

  // Instant Search
  const searchableItems = [].concat(
    data.newsList.map(function (n) { return { title: n.title, url: n.url, date: n.yy + '-' + n.md }; }),
    data.columns.reduce(function (acc, c) {
      return acc.concat(c.items.map(function (i) { return { title: i.title, url: i.url, date: i.date }; }));
    }, [])
  );

  function renderSearch(query) {
    const q = query.trim().toLowerCase();
    while (searchDropdown.firstChild) searchDropdown.removeChild(searchDropdown.firstChild);
    if (!q) {
      searchDropdown.classList.remove('active');
      return;
    }
    const matched = searchableItems.filter(function (it) {
      return it.title.toLowerCase().indexOf(q) !== -1;
    });
    searchDropdown.appendChild(el('div', {
      className: 'search-result-header',
      text: matched.length === 0 ? '未找到包含“' + query + '”的条目' : '找到 ' + matched.length + ' 条相关内容'
    }));
    matched.slice(0, 8).forEach(function (it) {
      const link = extLink(it.url, 'search-result-item', [
        el('div', { text: it.title }),
        it.date ? el('div', { className: 'search-result-meta', text: it.date }) : null
      ]);
      searchDropdown.appendChild(link);
    });
    searchDropdown.classList.add('active');
  }

  searchInput.addEventListener('input', function (e) { renderSearch(e.target.value); });
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    renderSearch(searchInput.value);
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.searchbox')) searchDropdown.classList.remove('active');
  });
})();
