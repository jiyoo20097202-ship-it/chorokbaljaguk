const actions = [
  { id: "lamp", category: "daily", icon: "💡", title: "사용하지 않는 조명 끄기", carbon: 0.6 },
  { id: "standby", category: "daily", icon: "🔌", title: "대기전력 차단하기", carbon: 0.8 },
  { id: "recycle", category: "daily", icon: "♻️", title: "올바르게 분리배출하기", carbon: 1.2 },
  { id: "tumbler", category: "consume", icon: "🥤", title: "텀블러·다회용컵 사용하기", carbon: 0.5 },
  { id: "bag", category: "consume", icon: "🛍️", title: "장바구니 사용하기", carbon: 0.4 },
  { id: "reuse", category: "consume", icon: "🔄", title: "중고물품 다시 사용하기", carbon: 2.5 },
  { id: "transit", category: "move", icon: "🚌", title: "대중교통 이용하기", carbon: 3.2 },
  { id: "walk", category: "move", icon: "🚶", title: "가까운 거리는 걷기", carbon: 1.8 },
  { id: "bike", category: "move", icon: "🚲", title: "자전거 이용하기", carbon: 2.0 },
  { id: "veggie", category: "food", icon: "🥗", title: "채식 한 끼 실천하기", carbon: 2.1 },
  { id: "leftover", category: "food", icon: "🍚", title: "음식 남기지 않기", carbon: 1.5 },
  { id: "policy", category: "daily", icon: "🏛️", title: "탄소중립 지원제도 알아보기", carbon: 4.0 }
];

const policies = [
  { icon: "⚡", label: "전기요금 절감", name: "한전 에너지캐시백", desc: "직전 2개년 같은 달보다 전기 사용량을 3% 이상 줄이면 절감량에 따라 요금에서 캐시백을 차감해요.", benefit: "kWh당 30~100원 차감", who: "주택용 전기 사용자", url: "https://en-ter.co.kr/ec/main/main.do", link: "에너지캐시백 공식 사이트" },
  { icon: "💧", label: "전기 · 수도 · 가스", name: "탄소중립포인트 에너지", desc: "가정과 상업시설의 전기·수도·도시가스 사용량을 줄이면 감축률에 따라 포인트를 적립해요.", benefit: "연 최대 10만 원", who: "세대주 · 상업시설 실사용자", url: "https://cpoint.or.kr/", link: "탄소중립포인트 누리집" },
  { icon: "🥤", label: "일상 속 친환경 소비", name: "탄소중립포인트 녹색생활", desc: "전자영수증, 텀블러, 다회용컵, 리필스테이션 등 친환경 활동마다 포인트를 받아요.", benefit: "연 최대 7만 원", who: "대한민국 국민 누구나", url: "https://www.cpoint.or.kr/netzero/", link: "녹색생활 실천 누리집" },
  { icon: "🚍", label: "대중교통 이용", name: "K-패스", desc: "대중교통을 월 15회 이상 이용하면 이용 금액의 일정 비율을 환급받을 수 있어요.", benefit: "일반 20% · 청년 30% · 저소득 53%", who: "만 19세 이상 대중교통 이용자", url: "https://korea-pass.kr/", link: "K-패스 공식 사이트" }
];
const groups = [
  { key: "daily", name: "일상 · 에너지" }, { key: "consume", name: "분리배출 · 소비" },
  { key: "move", name: "이동" }, { key: "food", name: "식생활" }
];
const $ = selector => document.querySelector(selector);
const appContent = $("#appContent");
let selected = safeRead("chorok-actions", []);
let posts = safeRead("chorok-posts", []);
let filter = "all";
let newestFirst = true;
let toastTimer;

function safeRead(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
}
function updateWidget() {
  const now = new Date();
  $("#widgetMonth").textContent = `${now.getMonth() + 1}월`;
  $("#widgetDay").textContent = String(now.getDate());
  $("#widgetPhrase").innerHTML = selected.length
    ? `오늘 ${selected.length}가지<br>초록 실천 완료 🌿`
    : "작은 실천이<br>지구를 바꿔요 🌱";
}
function setLockState(locked) {
  $("#lockScreen").classList.toggle("unlocking", !locked);
  $("#homeScreen").classList.toggle("hidden", locked);
  $("#appView").classList.add("hidden");
}
function openApp(name) {
  $("#appView").classList.remove("hidden");
  $("#appTitle").textContent = ({ policies: "정부 지원 제도", action: "기후행동 실천", community: "함께 나눔", about: "초록발자국" })[name] || "초록발자국";
  if (name === "policies") renderPolicies();
  else if (name === "action") renderActions();
  else if (name === "community") renderCommunity();
  else renderAbout();
  appContent.scrollTop = 0;
}
function renderFooter() {
  return '<div class="app-footer">© 2026 초록발자국 · 탄소 절감량은 평균을 바탕으로 한 참고용 수치입니다.</div>';
}
function renderPolicies() {
  appContent.innerHTML = `
    <section class="phone-section hero-phone">
      <span class="phone-kicker">KOREA CLIMATE POLICIES</span>
      <h2>혜택은 챙기고<br>지구는 지키고 🌏</h2>
      <p>생활 속 탄소를 줄이면 포인트와 혜택으로 돌아와요. 나에게 맞는 제도를 찾아보세요.</p>
      <div class="hero-links"><a href="#policy-cards">제도 둘러보기 ↓</a><a href="#action-entry">오늘 실천하기 ↗</a></div>
    </section>
    <section class="phone-section" id="policy-cards">
      <span class="phone-kicker">GREEN BENEFITS</span><h2>초록 실천, 혜택으로</h2>
      <p>각 제도를 눌러 공식 안내 페이지를 확인하세요.</p>
      <div class="policy-list">${policies.map(policy => `
        <article class="policy-card">
          <div class="policy-top"><span class="policy-icon">${policy.icon}</span><div><small>${policy.label}</small><h3>${policy.name}</h3></div></div>
          <p>${policy.desc}</p>
          <div class="policy-meta"><strong>${policy.benefit}</strong><span>${policy.who}</span></div>
          <a href="${policy.url}" target="_blank" rel="noopener noreferrer">${policy.link}<span>↗</span></a>
        </article>`).join("")}</div>
    </section>${renderFooter()}`;
}
function progressMarkup() {
  const count = selected.length;
  const carbon = actions.filter(action => selected.includes(action.id)).reduce((sum, action) => sum + action.carbon, 0);
  const rank = count >= 10 ? "지구 지킴이 🌳" : count >= 6 ? "푸른 숲 실천가 🌲" : count >= 3 ? "초록 새싹 실천가 🌿" : "새싹 실천가 🌱";
  return `<div class="meter-card"><div class="meter-head"><span>나의 실천 게이지</span><strong>${count} / 12 완료</strong></div>
    <div class="meter-bar"><span style="width:${Math.round(count / actions.length * 100)}%"></span></div>
    <div class="meter-number">${carbon.toFixed(1)}<small>kg CO₂</small><span class="rank-tag">${rank}</span></div>
    <div class="meter-sub">월간 예상 탄소 절감량 · 소나무 약 ${(carbon / 12).toFixed(1)}그루 효과</div></div>`;
}
function renderActions() {
  appContent.innerHTML = `
    <section class="phone-section hero-phone"><span class="phone-kicker">DAILY CLIMATE ACTION</span>
      <h2>오늘의 실천이<br>내일의 지구를 만들어요</h2><p>직접 한 일을 체크해 보세요. 실천 현황은 이 기기에 저장돼요.</p></section>
    <section class="phone-section"><div id="meter">${progressMarkup()}</div>
      <div class="filter-row" role="tablist">${[{ key:"all", name:"전체" }, ...groups].map(group => `<button class="filter-chip ${filter === group.key ? "active" : ""}" data-filter="${group.key}" role="tab">${group.name}</button>`).join("")}</div>
      <div class="action-list" id="actionList">${actionListMarkup()}</div></section>${renderFooter()}`;
  appContent.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
    filter = button.dataset.filter;
    renderActions();
  }));
  appContent.querySelectorAll("[data-action] input").forEach(checkbox => checkbox.addEventListener("change", () => {
    const row = checkbox.closest("[data-action]");
    const checked = checkbox.checked;
    selected = checked ? [...selected, row.dataset.action] : selected.filter(id => id !== row.dataset.action);
    row.classList.toggle("checked", checked);
    localStorage.setItem("chorok-actions", JSON.stringify(selected));
    $("#meter").innerHTML = progressMarkup();
    updateWidget();
  }));
}
function actionListMarkup() {
  const visible = filter === "all" ? actions : actions.filter(action => action.category === filter);
  return visible.map(action => `<label class="action-row ${selected.includes(action.id) ? "checked" : ""}" data-action="${action.id}">
    <input type="checkbox" ${selected.includes(action.id) ? "checked" : ""} aria-label="${action.title}">
    <span class="action-check">✓</span><span class="action-emoji">${action.icon}</span>
    <span class="action-name">${action.title}</span><span class="action-value">${action.carbon.toFixed(1)}kg</span></label>`).join("");
}
function renderCommunity() {
  const ordered = newestFirst ? [...posts].reverse() : posts;
  appContent.innerHTML = `
    <section class="phone-section hero-phone"><span class="phone-kicker">OUR GREEN STORIES</span><h2>작은 다짐을 나누면<br>큰 변화가 돼요 💚</h2><p>오늘의 실천과 내일의 약속을 이웃과 함께 나눠요.</p></section>
    <section class="phone-section"><span class="phone-kicker">COMMUNITY BOARD</span><h2>함께하는 다짐 <span class="post-count">${posts.length}</span></h2>
      <button class="sort-button" id="sortPosts">${newestFirst ? "최신순" : "등록순"}⌄</button>
      <div id="postList">${ordered.length ? ordered.map(post => `<article class="post-card"><span class="post-avatar">${escapeHtml(post.nickname.charAt(0))}</span><div><strong>${escapeHtml(post.nickname)}</strong><time>${escapeHtml(post.time)}</time><span class="post-category">${escapeHtml(post.category)}</span><p>${escapeHtml(post.message)}</p></div></article>`).join("") : '<div class="empty-posts">🌿<br>아직 등록된 다짐이 없어요.<br>첫 번째 초록 다짐을 남겨주세요.</div>'}</div>
    </section>
    <section class="phone-section"><span class="phone-kicker">MAKE A PROMISE</span><h2>나의 다짐 남기기</h2>
      <form class="form-card" id="promiseForm">
        <label for="nickname">닉네임</label><input id="nickname" name="nickname" maxlength="20" placeholder="닉네임을 입력하세요" required>
        <label for="category">실천 분야</label><select id="category" name="category"><option>일상 · 에너지</option><option>소비</option><option>이동</option><option>식생활</option><option>정부 제도 참여 후기</option></select>
        <label for="message">나의 다짐 / 참여 후기</label><textarea id="message" name="message" maxlength="300" placeholder="지구를 위해 오늘 실천한 일을 적어주세요." required></textarea>
        <button class="submit-button" type="submit">다짐 등록하기　→</button>
      </form>
    </section>${renderFooter()}`;
  $("#sortPosts").addEventListener("click", () => {
    newestFirst = !newestFirst;
    renderCommunity();
  });
  $("#promiseForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nickname = String(data.get("nickname")).trim();
    const message = String(data.get("message")).trim();
    if (!nickname || !message) return;
    posts.push({ nickname, category: data.get("category"), message, time: new Date().toLocaleString("ko-KR", { month:"numeric", day:"numeric", hour:"2-digit", minute:"2-digit" }) });
    localStorage.setItem("chorok-posts", JSON.stringify(posts));
    renderCommunity();
    notify("다짐이 이 기기에 저장되었어요.");
  });
}
function renderAbout() {
  appContent.innerHTML = `
    <section class="info-hero"><div class="earth-icon">🌱</div><span class="phone-kicker">ONE STEP FOR EARTH</span><h2>초록발자국</h2><p>작은 실천이 지구의 내일을 바꿉니다.<br>탄소중립 제도와 생활 속 기후행동을<br>한곳에서 확인해 보세요.</p></section>
    <div class="about-stat"><div><strong>12</strong><small>실천 체크리스트</small></div><div><strong>4</strong><small>정부 지원 제도</small></div><div><strong>1</strong><small>우리의 지구</small></div></div>
    <section class="phone-section"><span class="phone-kicker">HOW TO START</span><h2>오늘, 한 걸음부터</h2><p>정부 지원 제도를 확인하고 일상 속 실천을 체크해 보세요. 탄소 절감량은 생활 속 실천의 평균치를 바탕으로 한 참고 수치입니다.</p>
      <div class="hero-links" style="margin-top:16px"><a href="#" data-go="policies">제도 둘러보기 ↗</a><a href="#" data-go="action">실천 체크하기 ↗</a></div></section>${renderFooter()}`;
  appContent.querySelectorAll("[data-go]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    openApp(link.dataset.go);
  }));
}

$("#unlockButton").addEventListener("click", () => setLockState(false));
$("#lockScreen").addEventListener("click", event => {
  if (event.target.closest("button")) return;
  setLockState(false);
});
let touchStartY = null;
$("#lockScreen").addEventListener("touchstart", event => { touchStartY = event.touches[0].clientY; }, { passive:true });
$("#lockScreen").addEventListener("touchend", event => {
  if (touchStartY !== null && touchStartY - event.changedTouches[0].clientY > 35) setLockState(false);
  touchStartY = null;
}, { passive:true });
$("#flashButton").addEventListener("click", () => notify("작은 실천으로 지구를 밝혀요 💡"));
$("#cameraButton").addEventListener("click", () => openApp("action"));
document.querySelectorAll(".app-icon").forEach(button => button.addEventListener("click", () => openApp(button.dataset.app)));
$("#widgetOpen").addEventListener("click", () => openApp("action"));
$("#backButton").addEventListener("click", () => { $("#appView").classList.add("hidden"); });
$("#closeButton").addEventListener("click", () => { $("#appView").classList.add("hidden"); });
$("#homeIndicator").addEventListener("click", () => {
  $("#appView").classList.add("hidden");
  setLockState(false);
});
const now = new Date();
const timeString = now.toLocaleTimeString("ko-KR", { hour:"2-digit", minute:"2-digit", hour12:false });
$("#clock").textContent = timeString;
$("#lockTime").textContent = timeString;
$(".lock-date").textContent = now.toLocaleDateString("ko-KR", { weekday:"long", month:"long", day:"numeric" });
updateWidget();
