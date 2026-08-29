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
