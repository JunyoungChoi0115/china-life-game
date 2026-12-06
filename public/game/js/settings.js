/* ═══ settings.js · 설정 모달 (Hybrid UI Redesign) ═══ */
(function () {
  const modal = document.getElementById('modal');
  const optBtn = document.getElementById('optbtn');
  if (!modal || !optBtn) return;

  function closeModal() {
    modal.hidden = true;
    modal.innerHTML = '';
  }

  function openSettings() {
    const curLang = (document.getElementById('kobtn')?.dataset.m) || 'bi';
    const curStyle = (typeof STYLE !== 'undefined') ? STYLE : (new URLSearchParams(location.search).get('style') || 'real');
    const hasSave = !!localStorage.getItem(typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'cnlife_save');
    const endsCount = (() => {
      try {
        const E = JSON.parse(localStorage.getItem('cnlife_ends') || '{}');
        return Object.values(E).flat().length;
      } catch (e) { return 0; }
    })();

    modal.hidden = false;
    modal.innerHTML = `
      <div class="mbox" role="dialog" aria-modal="true" aria-labelledby="opt-title" style="max-width:560px;width:92vw;margin:6vh auto;padding:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--ui-line);">
          <div>
            <h3 id="opt-title" style="margin:0;font-size:19px;">设置 · 게임 설정</h3>
            <small style="color:var(--ui-mute);">화면 화풍, 언어 표기 및 저장 데이터를 관리합니다.</small>
          </div>
          <button type="button" id="opt-close" class="btn ghost" style="padding:6px 12px;">✕ 닫기</button>
        </div>

        <div class="opt-grid">
          <div class="opt-card">
            <div>
              <b style="display:block;font-size:14.5px;">画风 · 캐릭터 일러스트 화풍</b>
              <small style="color:var(--ui-mute);">실사풍과 2D 일러스트 버전을 전환합니다.</small>
            </div>
            <div class="opt-seg">
              <a href="?style=real" class="${curStyle === 'real' ? 'on' : ''}">实拍版 · 실사판</a>
              <a href="?style=2d" class="${curStyle === '2d' ? 'on' : ''}">插画版 · 2D판</a>
            </div>
          </div>

          <div class="opt-card">
            <div>
              <b style="display:block;font-size:14.5px;">语言 · 언어 표시 모드</b>
              <small style="color:var(--ui-mute);">중·한 병기, 한국어 전용, 중국어 원문 전환</small>
            </div>
            <div class="opt-seg" id="opt-lang">
              <button type="button" data-m="bi" class="${curLang === 'bi' ? 'on' : ''}">中韩 · 병기</button>
              <button type="button" data-m="ko" class="${curLang === 'ko' ? 'on' : ''}">한국어</button>
              <button type="button" data-m="zh" class="${curLang === 'zh' ? 'on' : ''}">中文</button>
            </div>
          </div>

          <div class="opt-card">
            <div>
              <b style="display:block;font-size:14.5px;">当前存档 · 진행 중인 저장 데이터</b>
              <small style="color:var(--ui-mute);">${hasSave ? '현재 이어하기 가능한 저장 데이터가 있습니다.' : '저장된 진행 데이터가 없습니다.'}</small>
            </div>
            <button type="button" id="opt-clear-save" class="btn ghost" style="padding:6px 12px;font-size:12.5px;" ${hasSave ? '' : 'disabled'}>이어하기 삭제</button>
          </div>

          <div class="opt-card danger">
            <div>
              <b style="display:block;font-size:14.5px;color:#dc2626;">重置图鉴 · 도감 및 해금 기록 초기화</b>
              <small style="color:var(--ui-mute);">수집한 엔딩(${endsCount}개) 및 선택지 해금 기록을 초기화합니다.</small>
            </div>
            <button type="button" id="opt-reset-all" class="btn ghost" style="padding:6px 12px;font-size:12.5px;color:#dc2626;border-color:#dc2626;">기록 초기화</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('opt-close').onclick = closeModal;
    modal.onclick = (e) => { if (e.target === modal) closeModal(); };

    modal.querySelectorAll('#opt-lang button').forEach(btn => {
      btn.onclick = () => {
        if (typeof setLang === 'function') setLang(btn.dataset.m);
        modal.querySelectorAll('#opt-lang button').forEach(b => b.classList.toggle('on', b === btn));
      };
    });

    const clearSaveBtn = document.getElementById('opt-clear-save');
    if (clearSaveBtn) {
      clearSaveBtn.onclick = () => {
        if (!confirm('현재 진행 중인 이어하기 저장 데이터를 삭제할까요?')) return;
        if (typeof clearSave === 'function') clearSave();
        else localStorage.removeItem('cnlife_save');
        openSettings();
        if (typeof S === 'undefined' || !S) if (typeof pick === 'function') pick();
      };
    }

    document.getElementById('opt-reset-all').onclick = () => {
      if (!confirm('수집한 엔딩 도감과 선택지 해금 기록이 모두 삭제됩니다. 계속할까요?')) return;
      localStorage.removeItem('cnlife_ends');
      localStorage.removeItem('cnlife_seen');
      if (typeof SEEN !== 'undefined') Object.keys(SEEN).forEach(k => delete SEEN[k]);
      openSettings();
      if (typeof S === 'undefined' || !S) if (typeof pick === 'function') pick();
    };
  }

  optBtn.onclick = openSettings;
  window.openSettings = openSettings;
})();
