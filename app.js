(() => {
  const elN = document.getElementById('n');
  const leftBox = document.getElementById('leftBox');
  const rightBox = document.getElementById('rightBox');
  const choices = document.getElementById('choices');
  const mark = document.getElementById('mark');

  const MARK_MS = 1000; // 結果表示は1秒

  const tensValues = [10,20,30,40,50,60,70,80,90];
  let bag = [];
  let lastTens = null;

  let current = null;
  let locked = false;

  function shuffle(arr){
    for (let i = arr.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function refillBag(){ bag = shuffle([...tensValues]); }

  function nextTens(){
    if (bag.length === 0) refillBag();
    let t = bag.pop();

    if (lastTens !== null && t === lastTens && bag.length > 0){
      const idx = bag.findIndex(x => x !== lastTens);
      if (idx >= 0){
        const alt = bag[idx];
        bag[idx] = t;
        t = alt;
      }
    }

    lastTens = t;
    return t;
  }

  function makeQuestion(){
    const tens = nextTens();
    const ones = Math.floor(Math.random() * 10);
    const N = tens + ones;
    return { N, ones, A: tens, B: tens / 10 };
  }

  function setButtonsDisabled(disabled){
    const btns = choices.querySelectorAll('button.btn');
    btns.forEach(b => {
      if (disabled) b.classList.add('disabled');
      else b.classList.remove('disabled');
    });
  }

  function showMark(symbol){
    mark.textContent = symbol;
    mark.classList.add('show');
    setTimeout(() => mark.classList.remove('show'), MARK_MS);
  }

  function renderQuestion(q){
    current = q;
    locked = false;

    elN.textContent = String(q.N);
    rightBox.textContent = String(q.ones);
    leftBox.textContent = '?';

    const opts = shuffle([
      { value: q.A, correct: true },
      { value: q.B, correct: false },
    ]);

    choices.innerHTML = '';
    for (const opt of opts){
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.type = 'button';
      btn.textContent = String(opt.value);
      btn.addEventListener('click', () => onPick(btn, opt));
      choices.appendChild(btn);
    }
  }

  function onPick(btn, opt){
    if (locked) return;
    locked = true;
    setButtonsDisabled(true);

    if (opt.correct){
      btn.classList.add('correct');
      leftBox.textContent = String(current.A);
      showMark('○');
      setTimeout(() => renderQuestion(makeQuestion()), MARK_MS);
    } else {
      btn.classList.add('wrong');
      showMark('×');
      setTimeout(() => renderQuestion(current), MARK_MS);
    }
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try { await navigator.serviceWorker.register('./service-worker.js', { scope: './' }); }
      catch (e) {}
    });
  }

  renderQuestion(makeQuestion());
})();
