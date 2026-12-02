import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { setPicker } from "../src/picker.js";

test("readonly Arco panels select exact day across year boundary and time", async (t) => {
  const browser = await chromium.launch({
    channel: process.env.FANQIE_BROWSER_CHANNEL,
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(3000);
  await page.setContent(`<input id="dateInput" readonly value="2026-12-03"><input id="timeInput" readonly value="09:00">
    <div hidden id="calendar" class="arco-picker-container"><span class="arco-picker-header-value">2026年12月</span>
    ${["上一年", "上月", "下月", "下一年"].map((s) => '<button class="arco-picker-header-icon">' + s + "</button>").join("")}
    <div class="arco-picker-cell-in-view"><span>3</span></div><div class="arco-picker-cell-in-view"><span>17</span></div></div>
    <div hidden id="clock" class="arco-timepicker-container"><div class="arco-timepicker-list"><button>08</button><button>21</button></div><div class="arco-timepicker-list"><button>03</button><button>46</button></div><button id="confirm">确定</button></div>
    <script>
    dateInput.onclick=()=>setTimeout(()=>calendar.hidden=false,120);
    timeInput.onclick=()=>setTimeout(()=>clock.hidden=false,120);
    let month=12,year=2026;
    document.querySelectorAll('.arco-picker-header-icon')[2].onclick=()=>setTimeout(()=>{
      if(++month===13){month=1;year++;}
      document.querySelector('.arco-picker-header-value').textContent=year+'年'+month+'月';
    },80);
    document.querySelectorAll('.arco-picker-cell-in-view span').forEach(el=>el.onclick=()=>{dateInput.value=[year,String(month).padStart(2,'0'),el.textContent].join('-');calendar.hidden=true});
    const parts=[];
    document.querySelectorAll('.arco-timepicker-list').forEach((list,i)=>list.onclick=e=>parts[i]=e.target.textContent);
    document.getElementById('confirm').onclick=()=>{timeInput.value=parts.join(':');clock.hidden=true};
    </script>`);
  const date = page.locator("#dateInput"),
    time = page.locator("#timeInput");
  await setPicker(page, date, "2027-02-17", true);
  await setPicker(page, time, "21:46", false);
  assert.equal(await date.inputValue(), "2027-02-17");
  assert.equal(await time.inputValue(), "21:46");
});
