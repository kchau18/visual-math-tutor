/* Upload: read a textbook / homework PDF in the browser, find its word problems,
   and match them to scenes Unfold can build. Prototype: the sample workbook is
   fully supported; other files get best-effort detection with the keyword parser. */
window.Upload = (() => {
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
  const WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';

  async function readPdf(file, onProgress) {
    const lib = await import(PDFJS);
    lib.GlobalWorkerOptions.workerSrc = WORKER;
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      pages.push(tc.items.map(it => it.str + (it.hasEOL ? '\n' : ' ')).join(''));
      if (onProgress) onProgress(i, doc.numPages);
    }
    return pages;
  }

  const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

  // Find word problems: a question sentence ("How many…", "How much…") plus the sentences before it.
  function findProblems(pages) {
    const out = [], seen = new Set();
    pages.forEach((txt, pi) => {
      const flat = txt.replace(/\s+/g, ' ');
      const printed = (flat.match(/Bridges in Mathematics (\d{1,3})|(\d{1,3}) Bridges in Mathematics/) || []).slice(1).find(Boolean);
      const sentences = flat.split(/(?<=[.?!])\s+/);
      sentences.forEach((s, si) => {
        if (!/^(how (many|much))\b/i.test(s.trim()) || !/\?$/.test(s.trim())) return;
        let body = [];
        for (let j = si - 1; j >= Math.max(0, si - 3); j--) {
          const prev = sentences[j].trim();
          if (/[?]$/.test(prev) || /^(name|date|ex|example)\b/i.test(prev) || prev.length > 220) break;
          body.unshift(prev.replace(/^(?:[a-d]|\d{1,2})\s+(?=[A-Z])/, ''));
          if (/\d/.test(prev) && body.join(' ').match(/\d+/g)?.length >= 2) break;
        }
        const text = (body.join(' ') + ' ' + s.trim()).replace(/^\W+/, '').trim();
        if (text.length < 25 || !/\d/.test(text)) return;
        const key = norm(text).slice(0, 90);
        if (seen.has(key)) return; seen.add(key);
        out.push({ text, pdfPage: pi + 1, page: printed ? +printed : null });
      });
    });
    return out;
  }

  // Many textbooks print a skill index ("Pages Grouped by Skill"). Read it into sections.
  function parseSkills(pages) {
    const sections = [];
    let cur = null;
    for (const txt of pages) {
      if (!/grouped by skill/i.test(txt)) continue;
      for (let line of txt.split('\n')) {
        line = line.replace(/\s+/g, ' ').trim();
        if (!line || /page title|grouped by skill|math learning center|^practice book$/i.test(line)) continue;
        const letters = line.replace(/[^A-Za-z]/g, '');
        if (letters.length >= 6 && line === line.toUpperCase() && !/\d/.test(line)) {
          cur = { name: line.toLowerCase().replace(/(^|[\s(&-])([a-z])/g, (m, s, c) => s + c.toUpperCase()).replace(/\s+,/g, ',').replace(/ (The|And|Of|To|By) /g, m => m.toLowerCase()), pages: [] };
          sections.push(cur); continue;
        }
        const m = line.match(/^(.+?)\s+(\d{1,3})(?:\s+(?:Anytime|Use)\b.*)?$/);
        if (cur && m && !/^\d/.test(m[1])) cur.pages.push({ title: m[1].replace(/\s*\((challenge[^)]*)\)/i, ' ($1)'), page: +m[2] });
      }
    }
    return sections.filter(s => s.pages.length);
  }

  function analyze(pages) {
    const head = norm(pages.slice(0, 6).join(' '));
    const isSample = head.includes('bridges in mathematics') && head.includes('practice book') && /grade 3/.test(head);
    const all = norm(pages.join(' '));
    const ready = Word.LIB.filter(x => all.includes(norm(x.text).slice(0, 60)));
    const readyKeys = ready.map(x => norm(x.text).slice(0, 40));
    const found = findProblems(pages)
      .filter(p => !readyKeys.some(k => norm(p.text).includes(k.slice(0, 30))) && !ready.some(x => norm(x.text).includes(norm(p.text).slice(0, 40))))
      .map(p => ({ ...p, parsed: Word.parse(p.text) }));
    return { isSample, numPages: pages.length, ready, found, sections: parseSkills(pages) };
  }

  return { readPdf, findProblems, analyze, parseSkills };
})();
