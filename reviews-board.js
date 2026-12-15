
(() => {
  function initReviewBoard() {
    const root = document.getElementById("gdBoardRows");
    if (!root) {
      console.error("후기 게시판 영역 gdBoardRows를 찾을 수 없습니다.");
      return;
    }

    const part1 = Array.isArray(window.GD_REVIEW_PART1)
      ? window.GD_REVIEW_PART1 : [];

    const part2 = Array.isArray(window.GD_REVIEW_PART2)
      ? window.GD_REVIEW_PART2 : [];

    const items = [...part1, ...part2]
      .filter(r => Array.isArray(r) && r.length >= 5)
      .map((r, i) => ({
        title: String(r[0] ?? ""),
        body: String(r[1] ?? ""),
        author: String(r[2] ?? ""),
        date: String(r[3] ?? ""),
        views: Number(r[4]) || 0,
        num: i + 1
      }))
      .reverse();

    const search = document.getElementById("gdBoardSearch");
    const nav = document.getElementById("gdBoardPagination");
    const count = document.getElementById("gdBoardMatch");
    const total = document.getElementById("gdBoardTotal");
    const empty = document.getElementById("gdBoardEmpty");

    let page = 1;
    const size = 10;

    if (total) total.textContent = items.length;

    function el(tag, cls, value) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (value !== undefined) e.textContent = value;
      return e;
    }

    function draw() {
      const q = (search?.value || "").trim().toLocaleLowerCase();

      const filtered = items.filter(r =>
        (r.title + " " + r.body + " " + r.author)
          .toLocaleLowerCase()
          .includes(q)
      );

      if (count) count.textContent = filtered.length;
      if (empty) empty.hidden = filtered.length !== 0;

      const pages = Math.max(1, Math.ceil(filtered.length / size));
      page = Math.max(1, Math.min(page, pages));

      root.replaceChildren();

      filtered.slice((page - 1) * size, page * size).forEach(r => {
        const box = el("details", "gd-board-entry");
        const row = el("summary", "gd-board-row gd-board-item");

        row.append(el("span", "gd-board-number", r.num.toString()));

        const title = el("span", "gd-board-title", r.title);
        title.append(el("span", "gd-board-expand", "＋"));

        row.append(
          title,
          el("span", "gd-board-author", r.author),
          el("span", "gd-board-views", r.views.toLocaleString("ko-KR"))
        );

        box.append(row);

        const content = el("div", "gd-board-content");
        content.append(
          el("h3", "", r.title),
          el("p", "", r.body)
        );

        box.append(content);
        root.append(box);
      });

      if (!nav) return;

      nav.replaceChildren();

      function make(n, label, disabled, active) {
        const b = el("button", active ? "active" : "", label);
        b.type = "button";
        b.disabled = disabled;

        if (active) b.setAttribute("aria-current", "page");

        b.addEventListener("click", () => {
          page = n;
          draw();

          document.querySelector(".gd-review-board-toolbar")
            ?.scrollIntoView({
              behavior: "smooth",
              block: "start"
            });
        });

        nav.append(b);
      }

      make(Math.max(1, page - 1), "‹", page === 1, false);

      const start = Math.max(1, Math.min(page - 2, pages - 4));
      const end = Math.min(pages, start + 4);

      for (let i = start; i <= end; i++) {
        make(i, String(i), false, i === page);
      }

      make(Math.min(pages, page + 1), "›", page === pages, false);
    }

    if (search) {
      search.addEventListener("input", () => {
        page = 1;
        draw();
      });
    }

    console.log("후기 게시글 데이터:", items.length, "건");
    draw();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReviewBoard);
  } else {
    initReviewBoard();
  }
})();
