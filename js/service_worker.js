chrome.runtime.onMessage.addListener((msg) => {

  console.log("🎯 监听到接口:");
  console.log(msg.data);

  // if (msg.type === "ORDER_DATA") {
  //
  //   console.log("🎯 后台收到订单 JSON:");
  //   console.log(msg.data);
  //
  //   // 在这里你可以：
  //   // - 存储到 storage
  //   // - 发到服务器
  //   // - 自动处理订单
  // }
});
