(function () {
  let CONFIG = {
    serverUrl: null,
    token: null,
    enabled: false
  };
  // 2️⃣ 从扩展读取配置
  chrome.storage.local.get(["serverUrl", "token", "enabled"], (res) => {
    console.log("🔐 配置信息:", res);
    console.log(res.serverUrl);
    CONFIG = res;
    console.log(CONFIG);
  });

  // ===============================
  // 右上角提示函数
  // ===============================
  function showSuccessFlag(path) {
    const containerId = "__api_listen_flag_container__";

    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement("div");
      container.id = containerId;
      container.style.position = "fixed";
      container.style.top = "20px";
      container.style.right = "20px";
      container.style.zIndex = "999999";
      container.style.display = "flex";
      container.style.flexDirection = "column";
      container.style.gap = "10px";
      document.body.appendChild(container);
    }

    const flag = document.createElement("div");

    const now = new Date().toLocaleTimeString();

    flag.innerHTML = `
    <div style="font-weight:bold;">✔ 接口监听成功</div>
    <div style="margin-top:4px;font-size:13px;">${ path }</div>
    <div style="margin-top:4px;font-size:12px;opacity:0.8;">${ now }</div>
  `;

    flag.style.background = "#16a34a";
    flag.style.color = "#fff";
    flag.style.padding = "12px 16px";
    flag.style.borderRadius = "10px";
    flag.style.boxShadow = "0 6px 16px rgba(0,0,0,0.2)";
    flag.style.fontSize = "14px";
    flag.style.maxWidth = "360px";
    flag.style.wordBreak = "break-all";

    container.appendChild(flag);

    setTimeout(() => {
      flag.style.opacity = "0";
      flag.style.transition = "opacity 0.4s";
      setTimeout(() => flag.remove(), 400);
    }, 4000);
  }

  function notifyShowSuccessFlag(fullUrl) {
    console.log("监听到接口 ", fullUrl);
    try {
      // 解析 URL
      // const urlObj = new URL(fullUrl);
      // const path = urlObj.pathname; // 只取路径，不要参数
      // console.log("监听到接口 path：", path);
      showSuccessFlag(fullUrl);
    } catch (err) {
      console.warn("URL 解析失败:", fullUrl);
      showSuccessFlag(fullUrl);
    }

    // 解析 URL
    // console.log(">>>>>> 通知");
    // const urlObj = new URL(fullUrl);
    // const path = urlObj.pathname; // 只取路径，不要参数
    // console.log("监听到接口 path：", path);

  }


  // =========================
  // 1️⃣  抖店 订单列表添加右侧固定标记
  // =========================
  // =========================
// 1️⃣  抖店 订单列表添加右侧固定标记（异步优化版）
// =========================

// 查询订单是否已录入
  async function checkOrderExist(real_order_id) {
    try {
      const res = await httpRequest({
        url: "https://tool.1798box.com/api/v1/getEcOrderInfoScript",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "token": CONFIG.token,
        },
        data: {
          platform_id: real_order_id
        }
      });

      console.log("查询订单结果:", real_order_id, res);
      console.log(res?.data?.data);

      return res?.data?.data?.is_exist === true;

    } catch (err) {
      console.error("查询失败:", real_order_id, err);
      return false; // 失败默认未录入
    }
  }


  // 添加标记
  function addRecordFlag(row, order_id, is_exist) {
    if (!order_id) return;

    const tds = row.querySelectorAll("td");
    if (tds.length < 2) return;

    const secondTd = tds[1];

    // 防止重复插入
    if (secondTd.querySelector(".custom-record-flag")) return;

    const flag = document.createElement("span");
    flag.className = "custom-record-flag";
    flag.style.marginLeft = "8px";
    flag.style.fontWeight = "bold";

    if (is_exist) {
      flag.innerText = "✅ 已录入";
      flag.style.color = "#16a34a";
    } else {
      flag.innerText = "❌ 未录入";
      flag.style.color = "#dc2626";
    }

    secondTd.appendChild(flag);
  }


// 主执行函数（异步）
  async function runAddRecordFlag() {

    const table = document.querySelector("#order-list > div:nth-child(3) table");
    if (!table) return;

    const rows = table.querySelectorAll("tbody tr[data-row-key]");

    for (const row of rows) {

      const order_id = row.getAttribute("data-row-key");
      if (!order_id) continue;

      if (!order_id.startsWith("child")) {
        console.log("这是主订单行");
        continue;
      }

      console.log("这是子订单行:", order_id);

      // 删除前缀
      const real_order_id = order_id.replace(/^child/, "");

      // 查询接口
      const is_exist = await checkOrderExist(real_order_id);

      // 添加标记
      addRecordFlag(row, real_order_id, is_exist);
    }

    console.log("全部处理完成");
  }

  // 接收页面传回的数据
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;

    if (event.data?.type === "API_LISTEN") {
      console.log("====== 监听到接口请求 ======");
      console.log("📦 收到订单数据:", event.data.payload);
      console.log(event.data.payload.url);
      console.log(event.data.payload.requestBody);
      console.log(event.data.payload.response.data);

      const fullUrl = event.data?.payload?.url;

      // 标记订单状态
      if (fullUrl.startsWith("/api/order/searchlist")) {
        console.log("匹配成功");
        runAddRecordFlag();
      }
      // 监听成功同志
      notifyShowSuccessFlag(fullUrl);

      httpRequest({
        url: "https://tool.1798box.com/api/v1/pushEcOrderByScript",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "token": CONFIG.token,
        },
        data: {
          name: "测试",
          time: Date.now(),
          url: event.data.payload.url,
          response_data: event.data.payload.response,
          version: 2,
        }
      }).then(res => {
        console.log("POST脚本结果：", res);
      });


      // chrome.runtime.sendMessage({
      //   type: "ORDER_DATA",
      //   data: event.data.payload
      // });
    }

  });


})();
