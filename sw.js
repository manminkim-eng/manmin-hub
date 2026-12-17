/* MANMIN 종합관리 허브 · Service Worker · VER-1.2
   전략: 정적 자산 프리캐시 + 네트워크 우선(문서), 캐시 우선(자산) */
/* §17-1 — 도구 고유 접두어. 종전 `k !== CACHE` 필터는 같은 origin 의 39종 캐시를 전부 지웠다 */
const PREFIX = 'manmin-hub-';
const CACHE = 'manmin-hub-v1.2.229';   /* 2026-12-18 · 도구 연계 2단계(설계검토 → 주차장법 → 편의시설 · 허가조서) · 매뉴얼 4종 · 홈피 v4.12 기록(§25-6-213) */   /* 2026-12-18 · 58 매뉴얼 롱폼 · AI 오디오 해설 · 홈피 v4.11 기록(§25-6-212) */   /* 2026-12-17 · 착공 전 의무 판정(58) 신규 · 건축 포털 v1.0.53 · 홈피 v4.10 · 설치안내 1.11 기록(§25-6-211) */   /* 2026-12-17 · 57 AI 오디오 해설 · 홈피 v4.09 기록(§25-6-210) */   /* 2026-12-17 · 57 매뉴얼 롱폼 · 홈피 v4.08 · 건축 포털 매뉴얼 기록(§25-6-209) */   /* 2026-12-17 · 인증 의무대상 판정(57) 신규 · 건축 포털 v1.0.52 · 홈피 v4.07 · 설치안내 1.10 기록(§25-6-208) */   /* 2026-12-17 · 개략공사비 v6.1.11 평당 함께 표시 · 홈피 v4.06 기록(§25-6-207) */   /* 2026-12-17 · 설치 안내 반복 정정 45종 · 홈피 v4.05 기록(§25-6-206) */   /* 2026-12-17 · 도구 연계 1단계(대지분석 → 국토이용 · 허가조서 · 설계검토) · 매뉴얼 4종 · 홈피 v4.04 기록(§25-6-205) */   /* 2026-12-17 · 성능지표 v6.1.16 · 홈피 v4.03 기록(§25-6-204) */   /* 2026-12-17 · 창 겹침 정정 8종 · 홈피 v4.02 기록(§25-6-203) */   /* 2026-12-16 · 위생배관 v6.1.15 오수량 · 정화조 · 홈피 v4.01 · 기계 포털 v1.0.27 기록(§25-6-202) */   /* 2026-12-16 · 제연설비 v6.1.16 부속실 제연 · 홈피 v4.00 · 소방포털 v5.2.21 기록(§25-6-201) */   /* 2026-12-15 · 개략공사비 v6.1.9 총사업비 · 홈피 v3.99 기록(§25-6-200) */   /* 2026-12-15 · 날짜 정정 13종 · 홈피 v3.98 기록(§25-6-199) */   /* 2026-12-15 · 홈피 v3.97 카드 그림 46장 갱신 기록(§25-6-198) */   /* 2026-12-15 · 매뉴얼 9종 PDF 빈 쪽 정리 기록(§25-6-197) */   /* 2026-12-15 · 업무대가 v6.1.14 · 매뉴얼 4종 그림 · 홈피 v3.96 기록(§25-6-196) */   /* 2026-12-15 · 매뉴얼 42종 표 · 판 표기 정정 기록(§25-6-195) */   /* 2026-12-14 · 매뉴얼 46종 PC 글자 크기 축소 기록(§25-6-194) */   /* 2026-12-14 · 부하계산 v6.1.12 · 겸용 v6.1.13 · 홈피 v3.95 기록(§25-6-193) */   /* 2026-12-14 · 입력창 통일 40종 · 홈피 v3.94 기록(§25-6-192) */   /* 2026-12-14 · 환기설비 v6.1.17 · 홈피 v3.93 기록(§25-6-189) */   /* 2026-12-14 · 인쇄 기호 정정 19종 · 홈피 v3.92 기록(§25-6-187) */   /* 2026-12-14 · JPG 저장 정정 4종 · 홈피 v3.91 기록(§25-6-186) */   /* 2026-12-13 · 인쇄 기호 복원 · 산출서 바닥글 삭제 · 공기산정 안내 창 9종 · 홈피 v3.89 기록(§25-6-184) (종전 v1.2.201) */
const ASSETS = [
  './', './index.html', './repo-audit.html', './wap-registry.html',
  './law-review.html', './404.html',
  './assets/fonts/NotoSansKR-var.woff2',
  './assets/manmin.css', './assets/manmin.js', './assets/data.js', './assets/manmin-logo.jpg', './assets/favicon.png',
  './assets/apple-touch-icon.png', './assets/icon-192.png', './assets/icon-512.png',
  './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS).catch(() => Promise.all(ASSETS.map(u => c.add(u).catch(() => null)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k.indexOf(PREFIX) === 0).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate') {            // 문서: 네트워크 우선 → 실패 시 캐시
    e.respondWith(
      fetch(req)
        .then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; })
        .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(                            // 자산: 캐시 우선
    caches.match(req).then(r => r || fetch(req).then(res => {
      const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); return res;
    }))
  );
});
