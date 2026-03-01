const serverInput = document.getElementById("serverUrl");
const tokenInput = document.getElementById("token");
const statusDiv = document.getElementById("status");
const toggleBtn = document.getElementById("toggleBtn");

let enabled = false;

/* =========================
   初始化读取配置
========================= */
chrome.storage.local.get(["serverUrl", "token", "enabled"], (res) => {
  if (res.serverUrl) serverInput.value = res.serverUrl;
  if (res.token) tokenInput.value = res.token;
  enabled = res.enabled || false;
  toggleBtn.textContent = enabled ? "关闭同步" : "开启同步";
});

/* =========================
   保存配置
========================= */
document.getElementById("saveBtn").onclick = () => {

  chrome.storage.local.set({
    serverUrl: serverInput.value.trim(),
    token: tokenInput.value.trim()
  }, () => {
    statusDiv.innerText = "✅ 配置已保存";
  });
};

/* =========================
   开关同步
========================= */
toggleBtn.onclick = () => {

  enabled = !enabled;

  chrome.storage.local.set({enabled}, () => {
    toggleBtn.textContent = enabled ? "关闭同步" : "开启同步";
    statusDiv.innerText = enabled ? "🚀 已开启数据同步" : "⛔ 已关闭同步";
  });
};

/* =========================
   测试连接
========================= */
document.getElementById("testBtn").onclick = () => {

  chrome.storage.local.get(["serverUrl", "token"], async (res) => {

    if (!res.serverUrl || !res.token) {
      statusDiv.innerText = "⚠ 请填写完整配置";
      return;
    }

    try {
      const resp = await fetch(res.serverUrl + "/ping", {
        headers: {
          "Authorization": "Bearer " + res.token
        }
      });

      if (resp.ok) {
        statusDiv.innerText = "✅ 连接成功";
      } else {
        statusDiv.innerText = "❌ 认证失败";
      }

    } catch (e) {
      statusDiv.innerText = "❌ 无法连接服务器";
    }

  });
};
