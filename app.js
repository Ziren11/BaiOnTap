const allData = { b20, b21, b22, b23, b24 };
const state = {};

function initLesson(key, data, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  state[key] = { answered: {}, score: 0, total: data.questions.length, filter: 'all' };
  renderLesson(key, data, container);
}

function renderLesson(key, data, container) {
  const s = state[key];
  const filter = s.filter;
  const qs = filter === 'all' ? data.questions : data.questions.filter(q => q.level === filter);

  let html = `
    <div class="quiz-controls">
      <button class="btn btn-success" onclick="checkAll('${key}')">✅ Kiểm tra tất cả</button>
      <button class="btn btn-warning" onclick="showAllAnswers('${key}')">💡 Xem đáp án</button>
      <button class="btn btn-danger" onclick="resetLesson('${key}')">🔄 Làm lại</button>
      <span class="score-display" id="score-${key}">Điểm: 0/${s.total}</span>
    </div>
    <div class="filter-bar">
      <span style="font-size:0.85rem;color:#6b7280;align-self:center">Lọc:</span>
      <button class="filter-btn ${filter==='all'?'active':''}" onclick="setFilter('${key}','all')">Tất cả (${data.questions.length})</button>
      <button class="filter-btn ${filter==='NB'?'active':''}" onclick="setFilter('${key}','NB')">Nhận biết</button>
      <button class="filter-btn ${filter==='Hiểu'?'active':''}" onclick="setFilter('${key}','Hiểu')">Thông hiểu</button>
      <button class="filter-btn ${filter==='VD'?'active':''}" onclick="setFilter('${key}','VD')">Vận dụng</button>
    </div>
    <div class="progress-bar"><div class="progress-fill" id="prog-${key}" style="width:0%"></div></div>
    <div id="result-${key}" class="result-summary"></div>
  `;

  qs.forEach((q, idx) => {
    const levelBadge = q.level === 'NB' ? 'badge-nb' : q.level === 'Hiểu' ? 'badge-hieu' : 'badge-vd';
    const levelText = q.level === 'NB' ? 'Nhận biết' : q.level === 'Hiểu' ? 'Thông hiểu' : 'Vận dụng';
    const answered = s.answered[q.id];
    let cardClass = '';
    if (answered !== undefined) {
      cardClass = answered === q.ans ? 'correct' : 'wrong';
    }
    html += `<div class="question-card ${cardClass}" id="card-${key}-${q.id}">
      <div class="question-num">Câu ${idx + 1} <span class="badge ${levelBadge}">${levelText}</span></div>
      <div class="question-text">${q.q}</div>
      <div class="options">`;
    q.opts.forEach((opt, oi) => {
      let cls = '';
      if (answered !== undefined) {
        if (oi === q.ans) cls = 'correct-ans';
        else if (oi === answered && answered !== q.ans) cls = 'wrong-ans';
      } else if (answered === oi) {
        cls = 'selected';
      }
      const labels = ['A','B','C','D'];
      html += `<div class="option ${cls}" id="opt-${key}-${q.id}-${oi}" onclick="selectOption('${key}',${q.id},${oi},${q.ans})">
        <span class="option-label">${labels[oi]}.</span><span>${opt}</span>
      </div>`;
    });
    html += `</div>`;
    if (q.explain) {
      const showClass = answered !== undefined ? 'show' : '';
      html += `<div class="explanation ${showClass}" id="exp-${key}-${q.id}">💡 ${q.explain}</div>`;
    }
    html += `</div>`;
  });

  container.innerHTML = html;
  updateScore(key);
}

function selectOption(key, qid, chosen, correct) {
  const s = state[key];
  if (s.answered[qid] !== undefined) return;
  s.answered[qid] = chosen;

  const card = document.getElementById(`card-${key}-${qid}`);
  const labels = ['A','B','C','D'];
  for (let i = 0; i < 4; i++) {
    const el = document.getElementById(`opt-${key}-${qid}-${i}`);
    if (!el) continue;
    if (i === correct) el.classList.add('correct-ans');
    else if (i === chosen && chosen !== correct) el.classList.add('wrong-ans');
  }
  if (chosen === correct) {
    card.classList.add('correct');
    s.score++;
  } else {
    card.classList.add('wrong');
  }
  const exp = document.getElementById(`exp-${key}-${qid}`);
  if (exp) exp.classList.add('show');
  updateScore(key);
}

function updateScore(key) {
  const s = state[key];
  const answered = Object.keys(s.answered).length;
  const el = document.getElementById(`score-${key}`);
  if (el) el.textContent = `Điểm: ${s.score}/${answered} đã làm`;
  const prog = document.getElementById(`prog-${key}`);
  if (prog) prog.style.width = (answered / s.total * 100) + '%';
}

function checkAll(key) {
  const data = allData[key];
  if (!data) return;
  const s = state[key];
  let correct = 0, total = 0;
  data.questions.forEach(q => {
    if (s.answered[q.id] !== undefined) {
      total++;
      if (s.answered[q.id] === q.ans) correct++;
    }
  });
  const resultEl = document.getElementById(`result-${key}`);
  if (resultEl) {
    const pct = total > 0 ? Math.round(correct/total*100) : 0;
    const msg = pct >= 80 ? '🎉 Xuất sắc!' : pct >= 60 ? '👍 Khá tốt!' : '📚 Cần ôn thêm!';
    resultEl.innerHTML = `<div class="result-score">${correct}/${total}</div><div class="result-msg">${pct}% đúng — ${msg}</div>`;
    resultEl.classList.add('show');
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function showAllAnswers(key) {
  const data = allData[key];
  if (!data) return;
  data.questions.forEach(q => {
    if (state[key].answered[q.id] === undefined) {
      selectOption(key, q.id, q.ans, q.ans);
    }
  });
}

function resetLesson(key) {
  const data = allData[key];
  if (!data) return;
  state[key] = { answered: {}, score: 0, total: data.questions.length, filter: state[key].filter };
  renderLesson(key, data, document.getElementById(`${key}-content`));
}

function setFilter(key, filter) {
  const data = allData[key];
  if (!data) return;
  state[key].filter = filter;
  state[key].answered = {};
  state[key].score = 0;
  renderLesson(key, data, document.getElementById(`${key}-content`));
}

function showLesson(id, btn) {
  document.querySelectorAll('.lesson-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`section-${id}`).classList.add('active');
  if (btn) btn.classList.add('active');
}

// Build "all" combined dataset
const allQuestions = [];
Object.entries(allData).forEach(([key, data]) => {
  data.questions.forEach(q => {
    allQuestions.push({ ...q, id: `${key}-${q.id}`, _key: key, _origId: q.id });
  });
});
const allCombined = { title: 'Tất cả', questions: allQuestions };

// Init all lessons
window.addEventListener('DOMContentLoaded', () => {
  initLesson('b20', b20, 'b20-content');
  initLesson('b21', b21, 'b21-content');
  initLesson('b22', b22, 'b22-content');
  initLesson('b23', b23, 'b23-content');
  initLesson('b24', b24, 'b24-content');

  // All section: show summary cards
  const allContainer = document.getElementById('all-content');
  allContainer.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:24px">
      ${Object.entries(allData).map(([key, data]) => {
        const colors = {b20:'#1a56db',b21:'#7c3aed',b22:'#0891b2',b23:'#b45309',b24:'#be185d'};
        const tabMap = {b20:1,b21:2,b22:3,b23:4,b24:5};
        return `<div style="background:white;border-radius:12px;padding:20px;box-shadow:0 2px 8px rgba(0,0,0,0.06);border-top:4px solid ${colors[key]};cursor:pointer" onclick="document.querySelectorAll('.tab-btn')[${tabMap[key]}].click()">
          <div style="font-weight:700;font-size:1rem;margin-bottom:6px">${data.title}</div>
          <div style="font-size:0.85rem;color:#6b7280">${data.questions.length} câu hỏi</div>
          <div style="margin-top:12px;font-size:0.82rem;color:${colors[key]};font-weight:600">→ Bắt đầu ôn tập</div>
        </div>`;
      }).join('')}
    </div>
    <div style="background:white;border-radius:12px;padding:20px;box-shadow:0 2px 8px rgba(0,0,0,0.06)">
      <h3 style="margin-bottom:12px;font-size:1rem">📊 Tổng quan</h3>
      <p style="color:#4b5563;font-size:0.9rem">Tổng cộng <strong>${allQuestions.length} câu hỏi</strong> trắc nghiệm từ Bài 20 đến Bài 24, bao gồm các mức độ Nhận biết, Thông hiểu và Vận dụng.</p>
      <p style="color:#4b5563;font-size:0.9rem;margin-top:8px">Chọn từng bài ở thanh tab phía trên để bắt đầu ôn tập.</p>
    </div>
  `;
});
