(function () {
  "use strict";

  var DATA_URL = "data/v3_beta.json";

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      var d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleString("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return iso;
    }
  }

  function formatPct(n) {
    if (n == null || Number.isNaN(n)) return "—";
    return Number(n).toFixed(1) + "%";
  }

  function formatPillar(n) {
    if (n == null || Number.isNaN(n)) return "—";
    return Number(n).toFixed(1);
  }

  function formatPrice(n) {
    if (n == null || Number.isNaN(n)) return "—";
    return "$" + Number(n).toFixed(n % 1 === 0 ? 0 : 2);
  }

  /** コスパ順: 採点済みを total_percent_v3 降順（帯タブ・字母順ソートなし） */
  function comparePlansCospa(a, b) {
    var pendingA = a.v3_status === "pending";
    var pendingB = b.v3_status === "pending";
    if (pendingA && !pendingB) return 1;
    if (!pendingA && pendingB) return -1;
    if (pendingA && pendingB) {
      return (a.plan_name || "").localeCompare(b.plan_name || "", "ja");
    }
    var pa = a.total_percent_v3 != null ? a.total_percent_v3 : -1;
    var pb = b.total_percent_v3 != null ? b.total_percent_v3 : -1;
    if (pa !== pb) return pb - pa;
    return (a.plan_id || "").localeCompare(b.plan_id || "", "en");
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function rankBadge(rank, status) {
    if (status === "pending") {
      return el("span", "rank-badge rank-badge--pending", "未評価");
    }
    var r = rank || "—";
    var span = el("span", "rank-badge rank-badge--" + r, r);
    return span;
  }

  function formatV3Status(status) {
    if (status === "scored") return "採点済み";
    if (status === "pending") return "保留（未採点）";
    if (status === "insufficient_inputs") return "入力不足";
    return status || "—";
  }

  var X_SUBSCRIPTION_IDS = { "cursor-plus": true, "cursor-premium": true };

  function displayProvider(plan) {
    var pid = plan.plan_id;
    if (pid === "cursor-pro") {
      return "Anysphere / Cursor IDE（Legacy・参考）";
    }
    if (X_SUBSCRIPTION_IDS[pid]) {
      return plan.provider || "X / Grok";
    }
    return plan.provider || "—";
  }

  function buildDetailPanel(plan, idSuffix) {
    var panel = el("div", "detail-panel");
    panel.dataset.open = "false";
    panel.id = "detail-" + idSuffix;

    var dl = document.createElement("dl");
    var rows = [
      ["評価状況", formatV3Status(plan.v3_status)],
      ["能力・価格（柱A）", formatPillar(plan.pillar_a)],
      ["持続性・枠（柱B）", formatPillar(plan.pillar_b)],
      ["月額契約（柱C）", formatPillar(plan.pillar_c)],
      [
        "不足している入力",
        plan.missing_inputs && plan.missing_inputs.length
          ? plan.missing_inputs.join(", ")
          : "なし",
      ],
    ];
    if (plan.v3_status === "pending") {
      rows.splice(1, 0, [
        "未採点の理由",
        "公式情報不足のため v2 / v3 未採点",
      ]);
    }
    if (plan.plan_id === "cursor-pro") {
      rows.splice(1, 0, [
        "プランの位置づけ",
        "Cursor IDE の旧プラン（The X Subscription とは別製品）",
      ]);
    }
    rows.forEach(function (pair) {
      var dt = el("dt", null, pair[0]);
      var dd = el("dd", null, pair[1]);
      dl.appendChild(dt);
      dl.appendChild(dd);
    });
    panel.appendChild(dl);

    if (plan.evidence_note) {
      var note = el("p", "evidence-note", plan.evidence_note);
      panel.appendChild(note);
    }
    return panel;
  }

  function renderTable(plans) {
    var host = document.getElementById("table-host");
    if (!host) return;
    host.textContent = "";

    var table = el("table", "rank-table");
    table.setAttribute("aria-label", "v3コスパ番付（参考）");

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    ["プラン", "提供元", "月額", "総合%", "ランク", "詳細"].forEach(function (h) {
      headRow.appendChild(el("th", null, h));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement("tbody");
    var scoredPlans = plans.filter(function (p) {
      return p.v3_status !== "pending";
    });
    var pendingPlans = plans.filter(function (p) {
      return p.v3_status === "pending";
    });
    var rowIndex = 0;
    var zebraIdx = 0;

    function appendPlanRow(plan) {
      var tr = document.createElement("tr");
      var zebraClass = zebraIdx % 2 === 0 ? "row--zebra-even" : "row--zebra-odd";
      zebraIdx += 1;
      tr.className = zebraClass;
      if (plan.v3_status === "pending") {
        tr.classList.add("row--pending");
      }
      var nameCell = el("td", "col-name");
      nameCell.appendChild(el("strong", null, plan.plan_name || plan.plan_id));
      if (X_SUBSCRIPTION_IDS[plan.plan_id]) {
        nameCell.appendChild(
          el("span", "plan-sub-label", "Grok / X Subscription")
        );
      }
      tr.appendChild(nameCell);
      tr.appendChild(el("td", null, displayProvider(plan)));
      tr.appendChild(el("td", null, formatPrice(plan.price_usd)));
      tr.appendChild(
        el(
          "td",
          null,
          plan.v3_status === "pending" ? "—" : formatPct(plan.total_percent_v3)
        )
      );
      var rankCell = el("td", null);
      rankCell.appendChild(rankBadge(plan.rank_v3, plan.v3_status));
      tr.appendChild(rankCell);

      var detailCell = el("td", null);
      var panel = buildDetailPanel(plan, String(rowIndex));
      rowIndex += 1;
      if (window.matchMedia("(min-width: 641px)").matches) {
        panel.dataset.open = "true";
      }

      var btn = el("button", "detail-toggle", "詳細を表示");
      btn.type = "button";
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", panel.id);
      btn.addEventListener("click", function () {
        var open = panel.dataset.open === "true";
        panel.dataset.open = open ? "false" : "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        btn.textContent = open ? "詳細を表示" : "詳細を閉じる";
      });

      detailCell.appendChild(btn);
      detailCell.appendChild(panel);
      tr.appendChild(detailCell);

      tbody.appendChild(tr);
    }

    scoredPlans.forEach(appendPlanRow);

    if (pendingPlans.length > 0) {
      var sep = document.createElement("tr");
      sep.className = "pending-section-label";
      var sepCell = el(
        "td",
        "pending-section-label__cell",
        "以下は未評価（Legacy / 公式情報不足）"
      );
      sepCell.colSpan = 6;
      sep.appendChild(sepCell);
      tbody.appendChild(sep);
      pendingPlans.forEach(appendPlanRow);
    }

    table.appendChild(tbody);
    host.appendChild(table);
  }

  function setMeta(data) {
    var updated = document.getElementById("meta-updated");
    var counts = document.getElementById("meta-counts");
    var profile = document.getElementById("meta-profile");
    if (updated) updated.textContent = formatDate(data.generated_at);
    if (counts && data.summary) {
      counts.textContent =
        "採点済み " +
        data.summary.v3_scored_count +
        " / 未評価 " +
        data.summary.pending_plan_count +
        "（全 " +
        data.summary.plan_count +
        "）";
    }
    if (profile) {
      var ps = data.profile_status;
      profile.textContent =
        ps === "provisional"
          ? "暫定（provisional）— 境界・重みは確定版ではありません"
          : ps || "—";
    }
  }

  function showError(msg) {
    var host = document.getElementById("table-host");
    if (host) {
      host.textContent = "";
      host.appendChild(el("p", "error", msg));
    }
    console.error(msg);
  }

  fetch(DATA_URL)
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status + " loading " + DATA_URL);
      return res.json();
    })
    .then(function (data) {
      if (!data || !Array.isArray(data.plans)) {
        throw new Error("Invalid v3_beta.json shape");
      }
      setMeta(data);
      var sorted = data.plans.slice().sort(comparePlansCospa);
      renderTable(sorted);
    })
    .catch(function (err) {
      showError("データの読み込みに失敗しました: " + err.message);
    });
})();