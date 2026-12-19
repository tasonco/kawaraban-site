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
  caption.replaceChildren(
    label,
    'の欄に「',
    code,
    '」と入力してください。'
  );
});
