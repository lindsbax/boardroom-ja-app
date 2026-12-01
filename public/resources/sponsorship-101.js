const stages = [
  {weeks:16, key:"readiness", label:"Readiness check", desc:"Nail down your Who / What / When / Where / Why before contacting anyone. This is the foundation every sponsor conversation stands on."},
  {weeks:14, key:"target", label:"Target market", desc:"Define 2–3 sponsorship categories and the specific reason each one would want access to your room."},
  {weeks:13, key:"decision", label:"Decision maker", desc:"Identify the named person — usually a Marketing or Partnerships Manager — at each target company. Check your network for a warm intro first."},
  {weeks:12, key:"outreach", label:"Send proposal", desc:"Send your proposal by email, text, or LinkedIn. Keep the message short — let the proposal do the selling."},
  {weeks:8,  key:"follow1", label:"Follow-up #1", desc:"No reply yet? This is the week to send a polite, brief follow-up. Don't let a good opportunity go cold."},
  {weeks:6,  key:"follow2", label:"Follow-up #2", desc:"Final follow-up push. If there's genuine interest, this is when it usually surfaces — be ready to move to confirmation."},
  {weeks:4,  key:"confirm", label:"Confirm & invoice", desc:"Lock in confirmed sponsors: send contracts/invoices and collect any assets (logos, banners) you need from them."},
  {weeks:1,  key:"final", label:"Final logistics", desc:"Confirm on-site logistics with each sponsor — signage, setup time, who's attending — so event day runs without surprises."}
];

const dateInput = document.getElementById('eventDate');
const readout = document.getElementById('readout');
const stagesEl = document.getElementById('timelineStages');
const fillEl = document.getElementById('timelineFill');
const nowTitle = document.getElementById('nowTitle');
const nowDesc = document.getElementById('nowDesc');

function weeksBetween(a,b){ return (b - a) / (1000*60*60*24*7); }

function render(){
  const val = dateInput.value;
  stagesEl.innerHTML = '';
  if(!val){
    readout.textContent = '';
    fillEl.style.width = '0%';
    nowTitle.textContent = 'Enter your event date above';
    nowDesc.textContent = 'Your personalised action plan will appear here.';
    stages.forEach(s=>{
      const btn = document.createElement('button');
      btn.className = 'stage';
      btn.innerHTML = `<span class="tick"></span><span class="wk">${s.weeks}wk</span><span class="lbl">${s.label}</span>`;
      stagesEl.appendChild(btn);
    });
    return;
  }

  const event = new Date(val + 'T00:00:00');
  const today = new Date();
  today.setHours(0,0,0,0);
  const weeksOut = weeksBetween(today, event);

  readout.textContent = weeksOut >= 0
    ? `${Math.round(weeksOut)} weeks to go`
    : `Event date has passed`;

  const maxW = 16;
  const pct = Math.min(100, Math.max(0, ((maxW - weeksOut) / maxW) * 100));
  fillEl.style.width = pct + '%';

  let current = stages[0];
  stages.forEach(s=>{ if(weeksOut <= s.weeks) current = s; });
  // find the stage that is currently "active" (closest upcoming/at)
  let activeIndex = 0;
  for(let i=0;i<stages.length;i++){
    if(weeksOut <= stages[i].weeks) activeIndex = i;
  }
  if(weeksOut > stages[0].weeks) activeIndex = -1; // more than 16 weeks out — not started

  stages.forEach((s,i)=>{
    const btn = document.createElement('button');
    let cls = 'stage';
    if(activeIndex === -1){
      // too early
    } else if(i < activeIndex){
      cls += ' done';
    } else if(i === activeIndex){
      cls += ' current';
    }
    btn.className = cls;
    btn.innerHTML = `<span class="tick"></span><span class="wk">${s.weeks}wk</span><span class="lbl">${s.label}</span>`;
    btn.addEventListener('click', ()=> setNow(s));
    stagesEl.appendChild(btn);
  });

  if(activeIndex === -1){
    nowTitle.textContent = `You're ${Math.round(weeksOut)} weeks out — plenty of runway`;
    nowDesc.textContent = `Sponsorship prep formally kicks off at 16 weeks out. Use this time to firm up your event concept — then come back.`;
  } else if(weeksOut < 0){
    nowTitle.textContent = `Event day has passed`;
    nowDesc.textContent = `Reflect on what worked and revisit this planner for your next event.`;
  } else {
    setNow(stages[activeIndex]);
  }
}

function setNow(s){
  nowTitle.textContent = `${s.weeks} weeks out — ${s.label}`;
  nowDesc.textContent = s.desc;
}

dateInput.addEventListener('change', render);
render();

// ---------- Accordion (Readiness detail) ----------
const readinessItems = [
  {
    title: "WHO — your target attendee",
    body: `<p>Get as specific as you can. You don't need every field — but the more detail, the sharper your sponsor pitch.</p>
    <ul>
      <li>Age range</li>
      <li>Gender</li>
      <li>Profession / industry</li>
      <li>Income bracket</li>
      <li>Interests & lifestyle</li>
      <li>Skills / seniority level (where relevant)</li>
    </ul>`
  },
  {
    title: "WHAT — the event & its objective",
    body: `<p>Is this topic-based, or built around a specific outcome? A hackathon exists to produce something concrete; a panel discussion exists to spark thinking. Neither is better — but sponsors need to know which one they're funding.</p>
    <p class="note">Write one sentence: "This event exists to ___."</p>`
  },
  {
    title: "WHEN — date and time",
    body: `<p>Lock this in early — sponsor budgets and calendars fill up fast, especially 3+ months out.</p>`
  },
  {
    title: "WHERE — the venue",
    body: `<p>Confirm the venue before outreach. Sponsors will ask, and a firm answer builds credibility.</p>`
  },
  {
    title: "WHY — the case for this room, this topic, now",
    body: `<p>Why you, why this audience, why this topic, why now? This is the paragraph that turns a generic ask into a compelling one.</p>`
  }
];

const accEl = document.getElementById('accordion');
readinessItems.forEach((item, i)=>{
  const div = document.createElement('div');
  div.className = 'accordion-item' + (i===0 ? ' open' : '');
  div.innerHTML = `
    <button class="accordion-head" aria-expanded="${i===0}">
      <h3>${item.title}</h3>
      <span class="plus">+</span>
    </button>
    <div class="accordion-body"><div class="accordion-body-inner">${item.body}</div></div>
  `;
  const head = div.querySelector('.accordion-head');
  head.addEventListener('click', ()=>{
    const isOpen = div.classList.toggle('open');
    head.setAttribute('aria-expanded', isOpen);
  });
  accEl.appendChild(div);
});

// ---------- Capture form → Supabase ----------
const SUPABASE_URL = 'https://czytcrcxfdmdmxqhybfi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eXRjcmN4ZmRtZG14cWh5YmZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2OTQxMDcsImV4cCI6MjA5OTI3MDEwN30.1JPSMYugZp6QWXoy3WEYbPNYaZhzV1yAhKLyYMiZOPE';

function getFormData(){
  return {
    member_name: document.getElementById('f_name').value.trim(),
    member_email: document.getElementById('f_email').value.trim(),
    event_name: document.getElementById('f_event').value.trim(),
    event_date: dateInput.value || null,
    audience_notes: document.getElementById('f_audience').value.trim(),
    category_1_name: document.getElementById('f_cat1_name').value.trim(),
    category_1_why: document.getElementById('f_cat1_why').value.trim(),
    category_2_name: document.getElementById('f_cat2_name').value.trim(),
    category_2_why: document.getElementById('f_cat2_why').value.trim(),
    category_3_name: document.getElementById('f_cat3_name').value.trim(),
    category_3_why: document.getElementById('f_cat3_why').value.trim(),
    decision_maker_notes: document.getElementById('f_decision').value.trim()
  };
}

async function saveSubmission(requestedUpsell){
  const payload = Object.assign({}, getFormData(), { requested_upsell: requestedUpsell || null });
  try{
    const res = await fetch(`${SUPABASE_URL}/rest/v1/sponsorship_101_submissions`, {
      method: 'POST',
      headers:{
        'Content-Type':'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer':'return=minimal'
      },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch(err){
    console.error('Save failed', err);
    return false;
  }
}

const saveBtn = document.getElementById('saveBtn');
const saveStatus = document.getElementById('saveStatus');
saveBtn.addEventListener('click', async ()=>{
  saveBtn.disabled = true;
  saveStatus.textContent = 'Saving…';
  saveStatus.className = 'save-status';
  const ok = await saveSubmission(null);
  saveBtn.disabled = false;
  saveStatus.textContent = ok
    ? 'Saved. Come back anytime — order a paid asset below and these answers go with it.'
    : 'Could not save right now — you can still order below, your answers will be included in the email.';
  saveStatus.className = ok ? 'save-status' : 'save-status error';
});

function buildMailtoBody(){
  const f = getFormData();
  const lines = [
    `Hi Lindsay, I'd like to order this asset.`,
    ``,
    `Name: ${f.member_name || '—'}`,
    `Email: ${f.member_email || '—'}`,
    `Event: ${f.event_name || '—'}`,
    `Event date: ${f.event_date || '—'}`,
    `Target audience: ${f.audience_notes || '—'}`,
    `Category 1: ${f.category_1_name || '—'} — ${f.category_1_why || '—'}`,
    `Category 2: ${f.category_2_name || '—'} — ${f.category_2_why || '—'}`,
    `Category 3: ${f.category_3_name || '—'} — ${f.category_3_why || '—'}`,
    `Decision makers: ${f.decision_maker_notes || '—'}`
  ];
  return lines.join('\n');
}

document.querySelectorAll('.upsell-card .cta-btn').forEach(btn=>{
  btn.addEventListener('click', function(e){
    e.preventDefault();
    const upsellName = this.dataset.upsell;
    const subject = this.dataset.subject;
    // fire-and-forget save, regardless of email client success
    saveSubmission(upsellName);
    const body = buildMailtoBody();
    const mailto = `mailto:lindsay@baxteradvisory.co.uk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  });
});
