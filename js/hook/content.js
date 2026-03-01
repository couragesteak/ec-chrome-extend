// 注入页面脚本
const script = document.createElement("script");
script.src = chrome.runtime.getURL("js/hook/api_listen.js");
script.onload = function () {
  this.remove();
};
(document.head || document.documentElement).appendChild(script);

console.log("✅ 页面注入脚本已启动");
