import http from "node:http";

const newBookId = "7288888888888888889";

const groups = [
  {
    id: "selectRow",
    field: "readingTags",
    label: "阅读标签",
    sections: [
      ["category", "主分类", ["女频悬疑", "现代言情"]],
      ["theme", "主题", ["悬疑", "都市"]],
      ["role", "角色", ["医生"]],
      ["plot", "情节", ["推理"]],
    ],
  },
  {
    id: "activitySelectRow",
    field: "contentTags",
    label: "内容标签",
    sections: [
      ["plot", "情节", ["推理", "悬疑"]],
      ["character", "人设", ["医生"]],
    ],
  },
];

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

function bookForm(spec = {}, bookId) {
  const radios = (name, options, value) =>
    options
      .map(
        ([key, label, inputValue]) =>
          `<label><input type="radio" name="${name}" value="${inputValue ?? key}" data-key="${key}" ${key === value ? "checked" : ""}>${label}</label>`,
      )
      .join("");
  const tagRows = groups
    .map(({ id, label, field, sections }) => {
      const selected = Object.values(spec[field] ?? {}).flat();
      const sectionsHtml = sections
        .map(([key, name, choices]) => {
          const entries = choices
            .map(
              (tag) =>
                `<button class="category-choose-item ${selected.includes(tag) ? "active" : ""}" onclick="this.classList.toggle('active')"><span class="category-choose-item-title">${tag}</span></button>`,
            )
            .join("");
          return `<div class="category-choose-section" data-key="${key}"><div class="category-choose-section-title">${name}</div>${entries}</div>`;
        })
        .join("");
      return `<div id="${id}"><button class="select-view" onclick="this.parentElement.nextElementSibling.hidden=false">${selected.map((s) => "<span>" + s + "</span>").join("") || "请选择"}</button></div>
      <div class="arco-modal" data-field="${field}" hidden><h2 class="arco-modal-title"><span>${label}</span></h2>${sectionsHtml}
      <button onclick="confirmTags(this.parentElement)">确认</button></div>`;
    })
    .join("");
  const source = spec.cover ? "data:image/png;base64," + spec.cover : "";
  return `<h1>${bookId ? "作品信息" : "创建作品"}</h1>
    ${bookId ? '<button onclick="fields.hidden=false;this.hidden=true">修改</button>' : ""}
    <div id="fields" ${bookId ? "hidden" : ""}>
    ${radios(
      "signPattern",
      [
        ["serial", "连载模式", "0"],
        ["completed", "完本模式", "1"],
      ],
      spec.contractMode,
    )}
    ${radios(
      "pindao",
      [
        ["male", "男频"],
        ["female", "女频"],
      ],
      spec.channel,
    )}
    <input id="bookTitle" placeholder="请输入作品名称" value="${escapeHtml(spec.title)}">
    <input id="lead" placeholder="请输入主角名1" value="${escapeHtml(spec.protagonist)}">
    <input id="second" placeholder="请输入主角名2" value="${escapeHtml(spec.protagonist2)}">
    <textarea>${escapeHtml(spec.synopsis)}</textarea>
    <div class="cover-image"><img alt="cover" ${source ? 'src="' + source + '"' : ""}></div>
    <button onclick="coverDialog.hidden=false">选择封面</button>
    <div id="coverDialog" class="arco-modal cover-modal" hidden>
      <div class="cover-modal-upload"><input id="coverInput" type="file" accept="image/png,image/jpeg" onchange="readCover()"></div>
      <img id="coverPreview" alt="预览">
      <button id="applyCover" disabled onclick="document.querySelector('.cover-image img').src=coverPreview.src;coverDialog.hidden=true">确定</button>
    </div>
    ${tagRows}<button onclick="saveBook()">${bookId ? "立即修改" : "立即创建"}</button></div>
    <script>
    function confirmTags(modal) {
      modal.hidden=true;
      const row=modal.previousElementSibling.querySelector('.select-view');
      row.replaceChildren(...Array.from(modal.querySelectorAll('.active span'), span => span.cloneNode(true)));
    }
    function readCover() {
      const reader=new FileReader();
      reader.onload=()=>{coverPreview.src=reader.result;applyCover.disabled=false;};
      reader.readAsDataURL(coverInput.files[0]);
    }
    async function saveBook() {
      const data={
        title:bookTitle.value, protagonist:lead.value, protagonist2:second.value,
        synopsis:document.querySelector('textarea').value,
        cover:(document.querySelector('.cover-image img').getAttribute('src') || '').split(',')[1],
        contractMode:document.querySelector('[name=signPattern]:checked')?.dataset.key,
        channel:document.querySelector('[name=pindao]:checked')?.dataset.key,
      };
      for(const modal of document.querySelectorAll('[data-field]')) {
        const tags={};
        for(const section of modal.querySelectorAll('.category-choose-section')){
          const active=Array.from(section.querySelectorAll('.active'), el=>el.textContent);
          tags[section.dataset.key]=section.dataset.key==='category'?active[0]:active;
        }
        data[modal.dataset.field]=tags;
      }
      const bookId=${JSON.stringify(bookId ?? null)};
      await fetch(bookId ? '/api/author/book/modify_book/v0/' : '/api/author/book/create/v0/', {
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({book_id:bookId,metadata:data}),
      });
    }</script>`;
}

export async function startMock({
  requireLogin = false,
  separateDrafts = false,
  hideCommitted = false,
} = {}) {
  const records = [];
  const books = [];
  const metadata = new Map();
  let requests = 0;
  let updateCount = 0;
  let approve = false;
  let loginChecks = 0;
  let sessionValid = false;
  const server = http.createServer(async (req, res) => {
    requests++;
    if (requireLogin && req.url === "/login-check") {
      loginChecks++;
      if (!approve) {
        res.statusCode = 403;
        return res.end();
      }
      approve = false;
      sessionValid = true;
      res.setHeader(
        "Set-Cookie",
        "session=mock-author; Max-Age=3600; Path=/; HttpOnly; SameSite=Strict",
      );
      return res.end("ok");
    }
    if (
      requireLogin &&
      !(
        sessionValid &&
        req.headers.cookie?.split("; ").includes("session=mock-author")
      )
    ) {
      res.writeHead(401, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(`<h1>请登录</h1><script>
        async function check() {
          const response = await fetch('/login-check');
          if (response.ok) location.reload();
          else setTimeout(check, 100);
        }
        check();
      </script>`);
    }
    if (req.url === "/record") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      records.push(JSON.parse(raw));
      return res.end("ok");
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/main/writer/book-manage")
      return res.end(
        '<h1>作品管理</h1><a href="/main/writer/create">创建作品</a>',
      );
    if (url.pathname === "/api/author/book/book_list/v0/") {
      const index = Number(url.searchParams.get("page_index"));
      const size = Number(url.searchParams.get("page_count"));
      res.setHeader("Content-Type", "application/json");
      return res.end(
        JSON.stringify({
          code: 0,
          data: {
            book_list: books.slice(index * size, (index + 1) * size),
            total_count: books.length,
          },
        }),
      );
    }
    if (url.pathname === "/main/writer/create") return res.end(bookForm());
    const info = url.pathname.match(/^\/main\/writer\/book-info\/(\d+)$/);
    if (info) {
      const spec = metadata.get(info[1]);
      if (!spec) res.statusCode = 404;
      return res.end(spec ? bookForm(spec, info[1]) : "<h1>作品不存在</h1>");
    }
    const create = url.pathname === "/api/author/book/create/v0/";
    const update = url.pathname === "/api/author/book/modify_book/v0/";
    if ((create || update) && req.method === "POST") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      const { book_id: id, metadata: spec } = JSON.parse(raw);
      res.setHeader("Content-Type", "application/json");
      if (create) {
        books.push({ book_id: newBookId, book_name: spec.title });
        metadata.set(newBookId, spec);
        // The live create response can encode the 64-bit ID as a JSON number.
        return res.end('{"code":0,"data":{"book_id":' + newBookId + "}}");
      }
      const book = books.find((item) => item.book_id === id);
      if (!book) return res.end('{"code":404}');
      book.book_name = spec.title;
      metadata.set(id, spec);
      updateCount++;
      return res.end(JSON.stringify({ code: 0, data: { book_id: id } }));
    }
    const escape = (s) =>
      String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
    const visibleRecords = hideCommitted ? [] : records;
    const management = url.pathname.match(
      /^\/main\/writer\/chapter-manage\/(\d+)$/,
    );
    if (management) {
      const rows = (items) =>
        items.length
          ? "<table>" +
            items
              .map(
                (r) =>
                  "<tr><td>第" +
                  r.number +
                  "章 " +
                  escape(r.title) +
                  "</td><td>" +
                  (separateDrafts && r.status === "草稿" ? "" : r.status) +
                  "</td><td>" +
                  (r.scheduledAt || "") +
                  "</td></tr>",
              )
              .join("") +
            "</table>"
          : "<div>暂无章节</div>";
      const published = separateDrafts
        ? visibleRecords.filter((r) => r.status !== "草稿")
        : visibleRecords;
      const draftTab = separateDrafts
        ? `<button role="tab" aria-selected="false" onclick="this.setAttribute('aria-selected','true');pub.hidden=true;drafts.hidden=false">草稿箱</button><div role="tabpanel" id="drafts" hidden>${rows(visibleRecords.filter((r) => r.status === "草稿"))}</div>`
        : "";
      return res.end(
        '<script>history.replaceState(null,"",location.pathname+"&测试作品")</script><h1>章节管理</h1><a href="/main/writer/' +
          management[1] +
          '/publish/?enter_from=newchapter">新建章节</a>' +
          draftTab +
          '<div role="tabpanel" id="pub">' +
          rows(published) +
          "</div>",
      );
    }
    res.end(
      `<div class="left-input"><input id="num"></div>
      <input id="titleField" placeholder="请输入标题"><div class="ProseMirror" contenteditable="true"></div>
      <button onclick="detect.hidden=false">下一步</button>
      <div hidden class="arco-modal" id="detect">请选择内容检测方式<button onclick="detect.hidden=true;typo.hidden=false">仅基础检测</button></div>
      <div hidden class="arco-modal" id="typo">错别字提示<button onclick="typo.hidden=true;dlg.hidden=false">继续</button></div>
      <div hidden id="dlg" class="arco-modal publish-confirm-container-new"><label><input type="radio" name="ai">是</label><label><input type="radio" name="ai">否</label><button class="arco-switch" aria-checked="false" onclick="this.setAttribute('aria-checked',this.getAttribute('aria-checked')==='false')">定时发布</button><div class="arco-picker"><input value="2026-12-02"><input value="10:00"></div>
      <button onclick="save('草稿')">取消</button><button onclick="save(document.querySelector('.arco-switch').getAttribute('aria-checked')==='true'?'定时发布':'审核中')">确认发布</button></div>
      <script>async function save(status){await fetch('/record',{method:'POST',body:JSON.stringify({number:num.value,title:titleField.value,body:document.querySelector('.ProseMirror').innerText,ai:document.querySelector('input[name=ai]:checked')?.parentElement.textContent==='是'?'yes':'no',scheduledAt:status==='定时发布'?Array.from(document.querySelectorAll('.arco-picker input'),i=>i.value).join(' '):null,status})});location.href='/main/writer/chapter-manage/'+location.pathname.split('/')[3]}</script>`,
    );
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    records,
    books,
    metadata,
    get requests() {
      return requests;
    },
    get updateCount() {
      return updateCount;
    },
    get loginChecks() {
      return loginChecks;
    },
    approveLogin() {
      approve = true;
    },
    expireSession() {
      sessionValid = false;
    },
    origin: "http://127.0.0.1:" + server.address().port,
    close: () =>
      new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      }),
  };
}
