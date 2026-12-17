// A local replay of two checkout tests. Dropping the confirmation happens
// *after* the write. The second attempt uses the first payment's key.
;(() => {
  const featured = window.nrFeatured ||= {};
  featured.gostly = ({ el, poster, mountGhost }) => {
    el.innerHTML = `
      <div class="nrPayment">
        <div class="payHead">
          <strong>Checkout simulation</strong>
          <button class="payFault" type="button" role="switch" aria-checked="true">
            Drop first reply<i aria-hidden="true"></i>
          </button>
        </div>
        <div class="payFlow" aria-hidden="true">
          <div>
            <svg viewBox="0 0 48 48"><rect x="3" y="6" width="42" height="36" rx="4"/>
              <path d="M3 15h42M9 10.5h.3m4 0h.3M15 21h3l2 10h11l2-7H19m3 11h.3m7 0h.3"/>
            </svg>
            <span>Checkout</span><b></b>
          </div>
          <div>
            <svg viewBox="0 0 48 48"><image href="studio/gallery/gostly-mark.svg" x="3" y="2" width="42" height="44"/></svg>
            <span>Gostly</span><b></b>
          </div>
          <div>
            <svg viewBox="0 0 48 48">
              <rect x="3" y="9" width="42" height="30" rx="4"/>
              <path d="M3 18h42M10 31h12m5 0h3"/><path d="M8 23h5v3H8z" fill="currentColor"/>
            </svg>
            <span>Payments</span><b></b>
          </div>
          <i class="payWire"><i></i></i>
          <i class="payWire payRight"><i></i></i>
        </div>
        <div class="payBody">
          <div class="paySlip">
            <div><strong>0</strong><span>Attempts</span></div>
            <div><strong>0</strong><span>Charges</span></div>
            <div class="payStamp">Unpaid</div>
          </div>
          <div class="payActions">
            <button class="payGo" type="button"><span>Send test payment</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>
            </button>
            <button class="payReset" type="button">Reset</button>
          </div>
          <p class="payInfo" role="status" aria-atomic="true"></p>
        </div>
        <details class="payDetails">
          <summary><span>Inspect receipt</span><span class="payVerdict"></span></summary>
          <dl></dl>
        </details>
      </div>`;

    const root = el.firstElementChild;
    const find = q => root.querySelector(q);
    const action = find('.payGo'), reset = find('.payReset'), fault = find('.payFault');
    const stateLabels = root.querySelectorAll('.payFlow b');
    const checks = find('dl');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let phase, timer, drop = true, attempts = 0;
    // This ledger belongs to the example, never a live account.
    const ledger = new Set();
    const key = Symbol('one order');
    const phases = {
      ready: ['Ready', 'Watching', 'Unpaid'],
      sending: ['Sending', 'Forward', 'Pending'],
      committed: ['Waiting', 'Reply', 'Paid'],
      lost: ['No reply', 'Dropped', 'Paid'],
      confirmed: ['Confirmed', 'Delivered', 'Paid'],
      retrying: ['Retrying', 'Same key', 'Paid'],
      matched: ['Waiting', 'Reply', 'Matched'],
      done: ['Paid', 'Delivered', 'Paid']
    };

    function render(next) {
      phase = next;
      const ready = phase === 'ready';
      const first = phase === 'lost' || phase === 'confirmed';
      const done = phase === 'done';
      const busy = !(ready || first || done);
      const count = ledger.size;
      root.dataset.phase = phase;
      root.dataset.drop = String(drop);
      root.dataset.paid = String(count > 0);
      stateLabels.forEach((b, i) => b.textContent = phases[phase][i]);
      find('.paySlip div:first-child strong').textContent = attempts;
      find('.paySlip div:first-child span').textContent = attempts === 1 ? 'Attempt' : 'Attempts';
      find('.paySlip div:nth-child(2) strong').textContent = count;
      find('.paySlip div:nth-child(2) span').textContent = count === 1 ? 'Charge' : 'Charges';
      find('.payStamp').textContent = count ? 'Paid' : 'Unpaid';
      action.setAttribute('aria-disabled', String(busy));
      fault.setAttribute('aria-checked', String(drop));
      fault.setAttribute('aria-disabled', String(busy));
      reset.disabled = ready;
      find('.payGo span').textContent = ready ? 'Send test payment' :
        first ? 'Retry with same key' : done ? 'Run again' :
        attempts === 1 ? 'Sending payment…' : 'Checking key…';
      const info = {
        ready: drop ? 'Watch the charge reach the ledger before the confirmation disappears.' :
          'Control run. Let the first confirmation reach checkout, then try paying again.',
        lost: 'Checkout got an error. The service already charged the order. What happens if you retry?',
        confirmed: 'The confirmation arrived. Retry with the same key to check for a second charge.',
        done: drop ? 'Two attempts, one charge. The service recognized the key and refused the duplicate.' :
          'One charge, but the reply arrived. This run can’t verify recovery from a lost confirmation.'
      };
      // Announce settled results, without reading each animation frame.
      if (!busy) find('.payInfo').textContent = info[phase];
      find('.payVerdict').textContent = done ? (drop ? '4 of 4 passed' : 'Fault missing') :
        first ? 'Awaiting retry' : ready ? 'Ready' : 'In progress';
      const reply = first || attempts === 2;
      const evidence = [
        ['First reply', !reply ? 'Waiting' : drop ? 'Lost as planned' : 'Delivered'],
        ['Committed payments', count],
        ['Order status', count ? 'Paid' : 'Unpaid'],
        ['Same-key retry', done ? 'Refused · already applied' : attempts === 2 ? 'Checking' : 'Waiting']
      ];
      checks.innerHTML = evidence.map(([name, result]) => `<div><dt>${name}</dt><dd>${result}</dd></div>`).join('');
      // Dataset also carries the latest state if the 3D module loads mid-run.
      poster.dataset.payment = phase;
      poster.dispatchEvent(new Event('paymentchange'));
    }

    function restart() {
      clearTimeout(timer);
      attempts = 0;
      ledger.clear();
      render('ready');
    }
    function step(stage, callback) {
      if (motion.matches || document.documentElement.classList.contains('no-motion')) {
        callback();
      } else {
        render(stage);
        timer = setTimeout(callback, 440);
      }
    }
    action.onclick = () => {
      if (action.getAttribute('aria-disabled') === 'true') return;
      if (phase === 'done') restart();
      attempts++;
      step(attempts === 1 ? 'sending' : 'retrying', () => {
        const duplicate = ledger.has(key);
        if (!duplicate) ledger.add(key);
        step(duplicate ? 'matched' : 'committed', () => {
          render(duplicate ? 'done' : drop ? 'lost' : 'confirmed');
        });
      });
    };
    reset.onclick = () => {
      restart();
      action.focus({preventScroll:true});
    };
    fault.onclick = () => {
      if (fault.getAttribute('aria-disabled') === 'true') return;
      drop = !drop;
      restart();
    };

    restart();
    const disposeGhost = mountGhost(poster);
    return () => {
      clearTimeout(timer);
      disposeGhost?.();
      delete poster.dataset.payment;
    };
  };
})();
