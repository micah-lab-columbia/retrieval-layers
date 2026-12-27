const el = id => document.getElementById(id);
const modal = el('viewer');
document.querySelectorAll('.zoom').forEach(btn => btn.onclick = () => {
    const img = btn.querySelector('img'), big = modal.querySelector('img');
    big.src = img.src;
    big.alt = img.alt;
    modal.showModal();
    modal.scrollLeft = 0;
});
modal.onclick = () => modal.close();
el('copy').onclick = async function () { try {
    await navigator.clipboard.writeText(el('bib').innerText);
    this.textContent = 'Copied ✓';
}
catch {
    const r = document.createRange();
    r.selectNodeContents(el('bib'));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    this.textContent = 'Press Ctrl/Cmd + C';
} setTimeout(() => this.textContent = 'Copy BibTeX', 2300); };
document.querySelectorAll('.switches').forEach(group => {
    const buttons = group.querySelectorAll('button');
    buttons.forEach(b => b.onclick = () => buttons.forEach(x => {
        x.setAttribute('aria-pressed', x === b);
        document.getElementById(x.getAttribute('aria-controls')).hidden = x !== b;
    }));
});
