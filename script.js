// スクロールで画面に入ってきた要素をスライドイン表示する（見る/投稿する/聞くのiPhone画像）
// 動かす対象そのもの([data-reveal])はtransformで画面外にずらしているため、
// それ自身を監視すると「見た目上まだ画面外」と判定され続けて発火しないことがある。
// そのため、動かない親コンテナ(.feature__inner)を監視し、それが画面に入ったら
// 中の[data-reveal]要素にis-visibleを付ける。
document.addEventListener('DOMContentLoaded', () => {
  const wrappers = document.querySelectorAll('.feature__inner');
  if (!wrappers.length) return;

  const revealOf = (wrapper) => wrapper.querySelector('[data-reveal]');

  if (!('IntersectionObserver' in window)) {
    wrappers.forEach((wrapper) => {
      const reveal = revealOf(wrapper);
      if (reveal) reveal.classList.add('is-visible');
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const reveal = revealOf(entry.target);
          if (reveal) reveal.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  wrappers.forEach((wrapper) => observer.observe(wrapper));
});

// ?towncode=xxxxxxxx（8文字の英数字）付きで開かれたら、登録手順の説明に
// その登録コードを埋め込む。形式に合わない値や指定なしのときは元の文言のまま。
// URLの値をそのまま innerHTML に入れるとスクリプトを仕込まれるので、textContent で組み立てる。
document.addEventListener('DOMContentLoaded', () => {
  const caption = document.getElementById('towncode-caption');
  if (!caption) return;

  const towncode = new URLSearchParams(window.location.search).get('towncode');
  if (!towncode || !/^[A-Za-z0-9]{8}$/.test(towncode)) return;

  const label = document.createElement('b');
  label.textContent = '登録コード';
  const code = document.createElement('span');
  code.className = 'onboarding__towncode';
  code.textContent = towncode;
  // 説明文の下に「登録コードをコピー」ボタンを置く（アプリの入力欄に貼り付けられるように）
  const copyButton = document.createElement('button');
  copyButton.type = 'button';
  copyButton.className = 'button onboarding__copy';
  copyButton.textContent = '登録コードをコピー';
  let resetTimer;
  copyButton.addEventListener('click', async () => {
    const ok = await copyText(towncode);
    copyButton.textContent = ok ? 'コピーしました' : 'コピーできませんでした';
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyButton.textContent = '登録コードをコピー';
    }, 2000);
  });

  caption.replaceChildren(
    label,
    'の欄に「',
    code,
    '」と入力してください。',
    copyButton
  );
});

// URLの末尾に #install（「インストールする」セクションのid）が付いていたら、そこへ移動する。
// ブラウザ任せ・読み込み完了時に1回合わせるだけだと、移動するときとしないときがあった。
// 原因: 上の画像（サイズ未指定）や Google Fonts の日本語フォント（小分けのファイルで、
// load の後に届くこともある）が後から反映されるとページの高さが変わり、着地点がずれる。
// しかも html の scroll-behavior: smooth のせいで合わせ直しがアニメーションになり、途中でずれる。
// そこで、フォントと画像が出そろって少し経つまでの間は、ページの高さが変わるたびに
// アニメーションなしで合わせ直し続ける。利用者が触ったりスクロールしたりしたら、その時点でやめる。
(() => {
  if (!window.location.hash) return;
  let target = null;
  try {
    target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  } catch (_) {
    return;
  }
  if (!target) return;

  // 再読み込み時に、ブラウザが前回のスクロール位置を後から復元して上書きするのを防ぐ
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const root = document.documentElement;
  const originalBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  let active = true;
  let observer = null;
  const pin = () => {
    if (active) target.scrollIntoView({ block: 'start' });
  };
  const stop = () => {
    if (!active) return;
    active = false;
    if (observer) observer.disconnect();
    root.style.scrollBehavior = originalBehavior;
  };

  ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach((type) =>
    window.addEventListener(type, stop, { once: true, passive: true })
  );

  if ('ResizeObserver' in window) {
    observer = new ResizeObserver(pin);
    observer.observe(document.body);
  }
  pin();

  window.addEventListener('load', () => {
    pin();
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => {
      pin();
      setTimeout(stop, 1500);
    });
  });
})();

// クリップボードにコピーする。Clipboard API が使えない古いブラウザでは
// 一時的な textarea を選択して execCommand('copy') で代用する。
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // 下の代替手段を試す
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {
    ok = false;
  }
  textarea.remove();
  return ok;
}
