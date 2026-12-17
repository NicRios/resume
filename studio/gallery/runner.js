;(() => {
  'use strict';
  const attempts = 128;
  const errorMs = 8;
  const minimum = 101;
  // Fixed synthetic pairs around 200 ms. Removing the last sample pairs
  // preserves the valid median, isolating the effect of mixing in errors.
  const sample = Array.from({length:attempts / 2}, (_, i) => {
    const offset = (i * 37 % (attempts / 2)) * 2;
    return [200 + offset, 200 - offset];
  }).flat();
  const rank = (count, fraction) => Math.ceil(fraction * count);

  (window.nrFeatured ||= {}).cpu = ({el}) => {
    el.innerHTML = `
      <div class="nrRunner">
        <div class="cpuPanel">
          <div class="cpuHead"><strong>Median latency</strong><span>Synthetic data</span></div>
          <div class="cpuCompare">
            <div><span>All ${attempts} attempts</span><strong data-mixed></strong> ms</div>
            <div><span data-valid></span><strong data-clean></strong> ms</div>
          </div>
          <div class="cpuPlot" aria-hidden="true">
            <div class="cpuScale"><span>300 ms</span><span>200</span><span>100</span><span>0</span></div>
            <div class="cpuTrace">
              <div class="cpuBars">${sample.map(() => '<i></i>').join('')}</div>
              <div class="cpuMark"></div><div class="cpuMark cpuValid"></div>
            </div>
          </div>
          <div class="cpuLegend" aria-hidden="true"><span>Errors</span><span>Valid answers</span><span>Fastest → slowest</span></div>
          <label class="cpuAdjust">
            <span>Fast errors · ${errorMs} ms each <b data-errors></b></span>
            <input type="range" min="0" max="80" value="24" aria-label="Number of fast errors">
          </label>
          <div class="cpuReport" role="status" aria-atomic="true">
            <p data-bias></p>
            <div class="cpuTail"><span>Diagnostic p99</span><strong data-tail></strong></div>
            <p data-rule></p>
          </div>
        </div>
      </div>`;
    const get = selector => el.querySelector(selector);
    const slider = get('input');
    const bars = el.querySelectorAll('.cpuBars i');
    const chart = get('.cpuTrace');
    const position = (marker, order, time) => {
      marker.style.left = (order - .5) / attempts * 100 + '%';
      marker.style.height = time / 3.5 + '%';
    };
    function render() {
      const errors = slider.valueAsNumber;
      const valid = sample.slice(0, attempts - errors).sort((a,b) => a - b);
      const all = [...Array(errors).fill(errorMs), ...valid];
      const n = valid.length;
      const middle = rank(n, .5);
      const mixed = all[rank(attempts, .5) - 1];
      const clean = valid[middle - 1];
      const p99 = rank(n, .99);
      const drop = Math.round(100 * (clean - mixed) / clean);
      slider.setAttribute('aria-valuetext', errors + ' errors in ' + attempts + ' attempts');
      get('[data-errors]').textContent = errors + ' / ' + attempts;
      get('[data-mixed]').textContent = mixed;
      get('[data-valid]').textContent = n + ' valid answers';
      get('[data-clean]').textContent = clean;
      bars.forEach((bar, i) => {
        bar.style.height = all[i] / 3.5 + '%';
        bar.classList.toggle('cpuError', i < errors);
      });
      chart.style.setProperty('--failed', errors / attempts * 100 + '%');
      chart.classList.toggle('cpuTied', clean === mixed);
      position(get('.cpuMark'), rank(attempts, .5), mixed);
      position(get('.cpuValid'), errors + middle, clean);
      get('[data-bias]').textContent = drop
        ? 'Fast errors pull the median down ' + drop + '% without speeding up a single answer.'
        : 'Both medians are ' + clean + ' ms. Add more fast errors to see them diverge.';
      get('[data-tail]').textContent = n >= minimum ? valid[p99 - 1] + ' ms' : 'Withheld';
      get('[data-rule]').textContent = n >= minimum
        ? 'Nearest rank ' + p99 + ' of ' + n + ' valid times. Requires ' + minimum + ' valid answers.'
        : n + ' of ' + minimum + ' valid answers. Reduce errors to ' + (attempts - minimum) + ' or fewer to see p99.';
    }
    slider.oninput = render;
    render();
  };
})();
