(function () {

  console.log("✅ 接口监听模块已启动（增强版）");

  /* =========================
     1️⃣ 监听接口列表
  ========================== */
  const API_LIST = [
    // "/api/v1/getShoporderrecordList",
    // "/api/v1/getShopOrderStatusList",
    // "/api/v1/user/info",
    "/api/order/searchlist", // 订单列表
    "/api/order/getOrderLogistics", // 物流信息
    "/v1/aftersale/pc/detail",  // 售后详情
  ];

  function matchUrl(url) {
    return API_LIST.some(api => url.includes(api));
  }

  function sendToContent(data) {
    window.postMessage({
      type: "API_LISTEN",
      payload: data
    }, "*");
  }

  /* =========================
     2️⃣ 统一 requestBody 解析
  ========================== */
  function parseRequestBody(body) {

    if (!body) return null;

    if (typeof body === "string") {
      try {
        return JSON.parse(body);
      } catch {
        const params = new URLSearchParams(body);
        const obj = {};
        for (const [key, value] of params.entries()) {
          obj[key] = value;
        }
        return obj;
      }
    }

    if (body instanceof FormData) {
      const obj = {};
      body.forEach((value, key) => {
        obj[key] = value;
      });
      return obj;
    }

    if (body instanceof URLSearchParams) {
      const obj = {};
      body.forEach((value, key) => {
        obj[key] = value;
      });
      return obj;
    }

    if (typeof body === "object") {
      return body;
    }

    return body;
  }

  /* =========================
     3️⃣ 提取 fetch headers
  ========================== */
  function extractFetchHeaders(request, options) {

    let headersObj = {};

    // Request 对象
    if (request instanceof Request) {
      request.headers.forEach((value, key) => {
        headersObj[key] = value;
      });
    }

    // options.headers
    if (options.headers) {
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => {
          headersObj[key] = value;
        });
      } else if (typeof options.headers === "object") {
        headersObj = {
          ...headersObj,
          ...options.headers
        };
      }
    }

    return headersObj;
  }

  /* =========================
     4️⃣ Hook Fetch
  ========================== */
  const oldFetch = window.fetch;

  window.fetch = async function (...args) {

    const request = args[0];
    const options = args[1] || {};

    const response = await oldFetch.apply(this, args);

    const url = typeof request === "string" ? request : request.url;
    const method = options.method || "GET";
    const requestBody = parseRequestBody(options.body || null);
    const requestHeaders = extractFetchHeaders(request, options);

    if (url && matchUrl(url)) {

      try {

        const cloned = response.clone();
        const contentType = cloned.headers.get("content-type") || "";

        let responseData;

        if (contentType.includes("application/json")) {
          responseData = await cloned.json();
        } else if (contentType.includes("text/")) {
          responseData = await cloned.text();
        } else {
          responseData = "[非JSON响应]";
        }

        sendToContent({
          source: "fetch",
          url,
          method,
          requestHeaders,
          requestBody,
          response: responseData,
          responseHeaders: Object.fromEntries(cloned.headers.entries()),
          contentType,
          time: Date.now()
        });

      } catch (e) {
        console.log("⚠ fetch 响应解析失败", e);
      }
    }

    return response;
  };

  /* =========================
     5️⃣ Hook XHR
  ========================== */
  const oldOpen = XMLHttpRequest.prototype.open;
  const oldSend = XMLHttpRequest.prototype.send;
  const oldSetHeader = XMLHttpRequest.prototype.setRequestHeader;

  XMLHttpRequest.prototype.open = function (method, url) {
    this._url = url;
    this._method = method;
    this._headers = {};
    return oldOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.setRequestHeader = function (key, value) {
    if (!this._headers) {
      this._headers = {};
    }
    this._headers[key] = value;
    return oldSetHeader.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function (body) {

    this._body = parseRequestBody(body);

    this.addEventListener("load", function () {

      if (!this._url || !matchUrl(this._url)) return;

      try {

        const contentType = this.getResponseHeader("content-type") || "";
        let responseData;

        if (contentType.includes("application/json")) {
          responseData = JSON.parse(this.responseText);
        } else {
          responseData = this.responseText;
        }

        // 获取所有响应头
        const rawHeaders = this.getAllResponseHeaders();
        const responseHeaders = {};

        rawHeaders.trim().split(/[\r\n]+/).forEach(line => {
          const parts = line.split(": ");
          const header = parts.shift();
          const value = parts.join(": ");
          responseHeaders[header] = value;
        });

        sendToContent({
          source: "xhr",
          url: this._url,
          method: this._method,
          requestHeaders: this._headers || {},
          requestBody: this._body,
          response: responseData,
          responseHeaders,
          contentType,
          time: Date.now()
        });

      } catch (e) {
        console.log("⚠ xhr 响应解析失败", e);
      }

    });

    return oldSend.apply(this, arguments);
  };


})();
