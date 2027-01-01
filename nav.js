// Shared sidebar nav. To add a lesson, add one line to NAV: zh = Chinese title (shown first), title = English (href is relative to the repo root).
const NAV = [
  { zh: "首页", title: "Home", href: "index.html" },
  { zh: "学习计划", title: "Learning plan", href: "plan.html" },
  { zh: "常用词：数字、钱、单位、时间", title: "Common words: numbers, money, units, time", href: "reference/common-words.html" },
  { zh: "词汇表：课程里的所有词", title: "Vocabulary: every word from the lessons", href: "reference/vocabulary.html" },
  { zh: "第 1 课：六个声调和问候", title: "Lesson 1: The 6 tones & greetings", href: "lessons/lesson-1.html" },
  { zh: "第 2 课：元音", title: "Lesson 2: Vowels", href: "lessons/lesson-2.html" },
  { zh: "第 3 课：辅音", title: "Lesson 3: Consonants", href: "lessons/lesson-3.html" },
  { zh: "第 4 课：人称代词", title: "Lesson 4: Pronouns", href: "lessons/lesson-4.html" },
  { zh: "第 5 课：复习（声调、元音、辅音、代词）", title: "Lesson 5: Review (tones, vowels, consonants, pronouns)", href: "lessons/lesson-5.html" },
  { zh: "第 6 课：数字 0–10", title: "Lesson 6: Numbers 0–10", href: "lessons/lesson-6.html" },
  { zh: "第 7 课：数到一百万", title: "Lesson 7: Numbers to a million", href: "lessons/lesson-7.html" },
  { zh: "第 8 课：là 和 có", title: "Lesson 8: là and có", href: "lessons/lesson-8.html" },
  { zh: "第 9 课：提问", title: "Lesson 9: Asking questions", href: "lessons/lesson-9.html" },
  { zh: "第 10 课：复习（基础）", title: "Lesson 10: Review (Foundations)", href: "lessons/lesson-10.html" },
  { zh: "第 11 课：自我介绍", title: "Lesson 11: Self-introduction", href: "lessons/lesson-11.html" },
  { zh: "第 12 课：闲聊", title: "Lesson 12: Small talk", href: "lessons/lesson-12.html" },
  { zh: "第 13 课：点咖啡", title: "Lesson 13: Ordering coffee", href: "lessons/lesson-13.html" },
  { zh: "第 14 课：吃饭和下馆子", title: "Lesson 14: Food & eating out", href: "lessons/lesson-14.html" },
  { zh: "第 15 课：复习（自我介绍、闲聊、咖啡、吃饭）", title: "Lesson 15: Review (intro, small talk, coffee, food)", href: "lessons/lesson-15.html" },
  { zh: "第 16 课：付钱", title: "Lesson 16: Paying", href: "lessons/lesson-16.html" },
  { zh: "第 17 课：说时间", title: "Lesson 17: Telling the time", href: "lessons/lesson-17.html" },
  { zh: "第 18 课：星期和日期", title: "Lesson 18: Days & dates", href: "lessons/lesson-18.html" },
  { zh: "周五复习：付钱、时间、星期和日期（第 16–18 课）", title: "Friday review: paying, time, days & dates (lessons 16–18)", href: "lessons/review-week-4.html" },
  { zh: "第 19 课：喜欢和想要", title: "Lesson 19: Likes & wants", href: "lessons/lesson-19.html" },
  { zh: "第 20 课：复习（日常生活）", title: "Lesson 20: Review (Everyday life)", href: "lessons/lesson-20.html" },
  { zh: "第 21 课：问路", title: "Lesson 21: Asking directions", href: "lessons/lesson-21.html" },
  { zh: "第 22 课：叫车和坐 Grab", title: "Lesson 22: Booking & riding a Grab", href: "lessons/lesson-22.html" },
  { zh: "周五复习：问路和坐 Grab（第 21–22 课）", title: "Friday review: directions & Grab rides (lessons 21–22)", href: "lessons/review-week-6.html" },
  { zh: "第 23 课：在机场", title: "Lesson 23: At the airport", href: "lessons/lesson-23.html" },
  { zh: "周五复习：机场和出行（第 23 课）", title: "Friday review: airport + travel mix (lesson 23)", href: "lessons/review-week-7.html" },
  { zh: "第 24 课：在酒店", title: "Lesson 24: At the hotel", href: "lessons/lesson-24.html" },
  { zh: "第 25 课：复习（问路、Grab、机场、酒店）", title: "Lesson 25: Review (directions, Grab, airport, hotel)", href: "lessons/lesson-25.html" },
  { zh: "第 26 课：购物", title: "Lesson 26: Shopping", href: "lessons/lesson-26.html" },
  { zh: "周五复习：购物和酒店（第 26 课）", title: "Friday review: shopping + hotel mix (lesson 26)", href: "lessons/review-week-8.html" },
  { zh: "第 27 课：颜色和尺码", title: "Lesson 27: Colours & sizes", href: "lessons/lesson-27.html" },
  { zh: "第 28 课：遇到问题和求助", title: "Lesson 28: Problems & asking for help", href: "lessons/lesson-28.html" },
  { zh: "第 29 课：健康和药店", title: "Lesson 29: Health & the pharmacy", href: "lessons/lesson-29.html" },
  { zh: "第 30 课：复习（旅行）", title: "Lesson 30: Review (Travel)", href: "lessons/lesson-30.html" },
  { zh: "第 31 课：你的工作", title: "Lesson 31: Your job", href: "lessons/lesson-31.html" },
  { zh: "第 32 课：你的服务", title: "Lesson 32: Your services", href: "lessons/lesson-32.html" },
  { zh: "第 33 课：启动项目", title: "Lesson 33: Starting a project", href: "lessons/lesson-33.html" },
  { zh: "周五复习：工作、服务和启动项目（第 31–33 课）", title: "Friday review: jobs, services & starting a project (lessons 31–33)", href: "lessons/review-week-10.html" },
];
(function () {
  const base = new URL(".", document.currentScript.src); // repo root, wherever it's hosted
  const here = location.href.split(/[?#]/)[0].replace(/\/$/, "/index.html");
  const css = `
#jnav{position:fixed;top:0;left:0;bottom:0;width:240px;background:#fff;box-shadow:2px 0 12px #0001;padding:24px 14px;box-sizing:border-box;overflow-y:auto;z-index:20;font-family:system-ui,-apple-system,"Segoe UI","PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif;transition:transform .25s}
#jnav .brand{font-weight:700;font-size:17px;margin:0 8px 16px;color:#222}
#jnav a{display:block;padding:10px 12px;margin-bottom:4px;border-radius:10px;color:#222;text-decoration:none;font-size:15px;line-height:1.3}
#jnav a .ne{display:block;font-size:12px;color:#888;margin-top:2px}#jnav a.cur .ne{color:#ccc}
#jnav a:hover{background:#f1ede4}#jnav a.cur{background:#222;color:#fff}
#jnavbtn{display:none;position:fixed;top:12px;left:12px;z-index:30;border:0;border-radius:999px;width:44px;height:44px;margin:0;padding:0;font-size:22px;background:#222;color:#fff;cursor:pointer;box-shadow:0 2px 10px #0003}
#jnavbg{display:none;position:fixed;inset:0;background:#0004;z-index:15}
@media(min-width:900px){body{padding-left:260px!important;max-width:1020px!important}}
@media(max-width:899px){#jnav{transform:translateX(-100%)}body.navopen #jnav{transform:none}body.navopen #jnavbg{display:block}#jnavbtn{display:block}body{padding-top:68px!important}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const nav = document.createElement("nav"); nav.id = "jnav";
  nav.innerHTML = '<div class="brand">🇻🇳 每日越南语 <span style="font-weight:400;font-size:13px;color:#888">Daily Vietnamese</span></div>' + NAV.map(n => {
    const u = new URL(n.href, base).href;
    return `<a href="${u}"${u === here ? ' class="cur" aria-current="page"' : ""}>${n.zh ? `${n.zh}<span class="ne">${n.title}</span>` : n.title}</a>`;
  }).join("");
  const btn = document.createElement("button"); btn.id = "jnavbtn"; btn.textContent = "☰"; btn.setAttribute("aria-label", "菜单 Menu");
  const bg = document.createElement("div"); bg.id = "jnavbg";
  const toggle = o => document.body.classList.toggle("navopen", o);
  btn.onclick = () => toggle(!document.body.classList.contains("navopen")); bg.onclick = () => toggle(false);
  document.body.prepend(bg, nav, btn);
})();
