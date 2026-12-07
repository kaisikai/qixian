// 右側進度條（工藝、傳承頁共用）
// 用法：
//   捲動容器加 data-progress-scroll（停在 section 頂端）
//   或 data-progress-scroll="center"（停在 section 置中）
//   每個要出現節點的 section 加 data-label="名稱"
//   頁面放一個 .page-progress（內含 .progress-fill、.progress-nodes）

const progressScroll = document.querySelector("[data-progress-scroll]");
const progressFill = document.querySelector(".page-progress .progress-fill");
const progressNodes = document.querySelector(".page-progress .progress-nodes");
const progressTrack = document.querySelector(".page-progress .progress-track");

if (progressScroll && progressFill && progressNodes && progressTrack) {

    const alignCenter = progressScroll.dataset.progressScroll === "center";
    const sections = [...progressScroll.querySelectorAll("section[data-label]")];

    // 捲到這個 section 時容器的 scrollTop
    function targetOf(section) {

        const max = progressScroll.scrollHeight - progressScroll.clientHeight;
        let top = section.offsetTop;

        if (alignCenter) {
            top += (section.offsetHeight - progressScroll.clientHeight) / 2;
        }

        return Math.min(Math.max(top, 0), max);

    }

    const nodes = sections.map((section) => {

        const node = document.createElement("button");
        node.className = "progress-node";
        node.type = "button";
        node.innerHTML = `<span class="node-label">${section.dataset.label}</span>`;
        node.setAttribute("aria-label", section.dataset.label);

        node.addEventListener("click", () => {
            progressScroll.scrollTo({ top: targetOf(section), behavior: "smooth" });
        });

        progressNodes.appendChild(node);
        return node;

    });

    // 最後一個節點的位置（0~1），線條只畫到這裡
    let lastRatio = 1;

    // 節點放在 section 實際對應的進度位置
    function placeNodes() {

        const max = progressScroll.scrollHeight - progressScroll.clientHeight;

        sections.forEach((section, i) => {
            const ratio = max > 0 ? targetOf(section) / max : 0;
            nodes[i].style.top = `${ratio * 100}%`;
            if (i === sections.length - 1) lastRatio = ratio || 1;
        });

        progressTrack.style.bottom = `${(1 - lastRatio) * 100}%`;

    }

    function updateProgress() {

        const max = progressScroll.scrollHeight - progressScroll.clientHeight;
        const scrollTop = progressScroll.scrollTop;

        const ratio = max > 0 ? scrollTop / max : 0;
        progressFill.style.height = `${Math.min(ratio / lastRatio, 1) * 100}%`;

        // 目前所在：最後一個已捲到（含些許誤差）的 section
        let current = 0;

        sections.forEach((section, i) => {
            if (scrollTop >= targetOf(section) - 40) current = i;
        });

        nodes.forEach((node, i) => {
            node.classList.toggle("passed", i <= current);
            node.classList.toggle("active", i === current);
        });

    }

    function refresh() {
        placeNodes();
        updateProgress();
    }

    // section 淡入動畫的位移會改變可捲動高度，所以捲動時也重排節點
    progressScroll.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
    window.addEventListener("load", refresh);

    // 圖片載入後高度會變，重新計算節點位置
    progressScroll.querySelectorAll("img").forEach((img) => {
        if (!img.complete) img.addEventListener("load", refresh);
    });

    refresh();

}
