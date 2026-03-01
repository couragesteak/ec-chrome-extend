/* =========================================
   通用网络请求函数（content_script专用）
========================================= */

async function httpRequest(options) {

  const {
    url,
    method = "GET",
    data = null,
    headers = {},
    timeout = 10000
  } = options;

  if (!url) {
    throw new Error("url 必填");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {

    const config = {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers
      },
      signal: controller.signal
    };

    if (data && method !== "GET") {
      config.body = typeof data === "string"
        ? data
        : JSON.stringify(data);
    }

    const response = await fetch(url, config);

    clearTimeout(timer);

    let result;

    try {
      result = await response.json();
    } catch {
      result = await response.text();
    }

    if (!response.ok) {
      throw new Error(`HTTP错误 ${response.status}`);
    }

    return {
      success: true,
      status: response.status,
      data: result
    };

  } catch (error) {

    if (error.name === "AbortError") {
      return {
        success: false,
        status: 0,
        error: "请求超时"
      };
    }

    return {
      success: false,
      status: 0,
      error: error.message
    };
  }
}

// httpRequest({
//   url: "https://f.couragesteak.com/api/v1/getShopCommodityList",
//   method: "POST",
//   data: {
//     name: "测试",
//     time: Date.now()
//   }
// }).then(res => {
//   console.log("POST脚本结果：", res);
// });
//
//
// httpRequest({
//   url: "https://f.couragesteak.com/api/v1/testjson"
// }).then(res => {
//   console.log("GET脚本结果：", res);
// });










