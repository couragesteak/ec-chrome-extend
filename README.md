## 1️⃣ `manifest_version`

```
"manifest_version": 3
```

### 作用：

指定扩展使用的 Manifest 版本。

### 说明：

- 当前是 **Manifest V3**
- V3 是新版标准（替代 V2）
- 强制使用 `service_worker` 作为后台脚本
- 更安全、性能更好

⚠️ 现在 Chrome 已经基本不支持 V2。

------

## 2️⃣ `name`

```
"name": "谷歌扩展demo"
```

### 作用：

扩展的名称

### 说明：

- 会显示在：
  - 扩展管理页面
  - Chrome 工具栏提示
  - Chrome Web Store（发布时）

------

## 3️⃣ `version`

```
"version": "1.0"
```

### 作用：

扩展版本号

### 规则：

- 必须是数字格式
- 常见格式：
  - `1.0`
  - `1.0.1`
  - `1.2.3`

用于升级检测。

------

## 4️⃣ `description`

```
"description": "谷歌扩展demo 原生开发"
```

### 作用：

扩展描述信息

显示在：

- 扩展管理页面
- Web Store 页面

------

# 二、图标配置

------

## 5️⃣ `icons`

```
"icons": {
  "128": "img/logo.png",
  "48": "img/logo.png",
  "32": "img/logo.png",
  "16": "img/logo.png"
}
```

### 作用：

定义不同尺寸的扩展图标

### 常见尺寸：

| 尺寸 | 用途           |
| ---- | -------------- |
| 128  | Web Store 展示 |
| 48   | 扩展管理页     |
| 32   | 某些系统       |
| 16   | 浏览器工具栏   |

------

# 三、工具栏按钮配置

------

## 6️⃣ `action`

```
"action": {
  "default_icon": "img/logo.png",
  "default_popup": "popup.html"
}
```

### 作用：

定义浏览器右上角扩展图标行为

### 字段说明：

### 🔹 `default_icon`

工具栏图标

### 🔹 `default_popup`

点击扩展图标时弹出的页面

👉 这里是：

```
popup.html
```

点击插件 → 打开 popup.html 页面

------

# 四、权限配置

------

## 7️⃣ `permissions`

```
"permissions": [
  "storage",
  "notifications",
  "contextMenus",
  "webRequest",
  "downloads"
]
```

### 作用：

声明扩展需要的浏览器权限

------

### 🔹 `storage`

使用：

```
chrome.storage.local
chrome.storage.sync
```

用于存储数据。

------

### 🔹 `notifications`

允许调用：

```
chrome.notifications.create()
```

显示系统通知。

------

### 🔹 `contextMenus`

允许添加右键菜单：

```
chrome.contextMenus.create()
```

------

### 🔹 `webRequest`

监听网络请求：

```
chrome.webRequest.onBeforeRequest
```

⚠️ 在 Manifest V3 中功能受限（推荐使用 declarativeNetRequest）

------

### 🔹 `downloads`

允许下载文件：

```
chrome.downloads.download()
```

------

# 五、网页可访问资源

------

## 8️⃣ `web_accessible_resources`

```
"web_accessible_resources": [
  {
    "resources": [
      "img/*.png",
      "img/*.jpg"
    ],
    "matches": [
      "<all_urls>"
    ]
  }
]
```

### 作用：

允许网页访问扩展内部资源

默认情况下：

❌ 网页不能访问扩展文件

必须通过这个字段开放。

------

### 🔹 `resources`

允许被访问的资源文件

```
"img/*.png"
"img/*.jpg"
```

------

### 🔹 `matches`

允许哪些网页访问

```
"<all_urls>"
```

表示：

所有网站都可以访问这些资源。

------

### 使用场景：

content script 注入页面中：

```
chrome.runtime.getURL("img/logo.png")
```

------

# 六、后台脚本

------

## 9️⃣ `background`

```
"background": {
  "service_worker": "js/service_worker.js"
}
```

### 作用：

后台脚本（核心控制层）

### Manifest V3 特点：

- 使用 `service_worker`
- 不是常驻
- 事件驱动
- 空闲自动销毁

------

### 适合做：

- 监听消息
- 监听下载
- 监听网络
- 右键菜单
- 通知

------

# 七、内容脚本

------

## 🔟 `content_scripts`

```
"content_scripts": [
  {
    "matches": [
      "https://f.couragesteak.com/*"
    ],
    "js": [
      "js/common/jquery-2.2.0.min.js",
      "js/barrage.js",
      "js/content.js",
      "js/overdetection.js"
    ]
  }
]
```

### 作用：

向指定网站自动注入 JS

------

### 🔹 `matches`

指定匹配网址：

```
"https://f.couragesteak.com/*"
```

表示：

当访问该网站时自动注入脚本。

------

### 🔹 `js`

按顺序注入脚本：

1. jQuery
2. barrage.js
3. content.js
4. overdetection.js

顺序很重要。

------

## Content Script 特点

- 可以操作网页 DOM
- 可以监听网页
- 不能直接访问 Chrome API（部分除外）
- 不能访问页面 JS 变量（沙盒隔离）

------

# 八、整体架构图

你的扩展结构是：

```
用户访问网站
       ↓
content_scripts 注入
       ↓
操作网页 DOM
       ↓
需要系统能力时
       ↓
发送消息给 service_worker
       ↓
调用 Chrome API
```

------

# 九、总结结构

| 模块                     | 作用                |
| ------------------------ | ------------------- |
| manifest_version         | 扩展规范版本        |
| name                     | 扩展名称            |
| version                  | 版本号              |
| description              | 描述                |
| icons                    | 图标                |
| action                   | 工具栏按钮          |
| permissions              | 权限                |
| web_accessible_resources | 允许网页访问的资源  |
| background               | 后台 service_worker |
| content_scripts          | 页面注入脚本        |

------

# 十、进阶建议

你这个配置已经是标准 MV3 架构。

如果要进一步优化，可以：

- 加入 `host_permissions`
- 使用 `declarativeNetRequest`
- 增加 `commands` 快捷键
- 使用 `options_page`

------

如果你愿意，我可以帮你：

- 画一张 **Chrome 扩展架构图**
- 或写一份可以直接发公众号的完整教程版本
- 或帮你改造成生产级插件结构

你现在这个扩展是用来做什么业务的？我可以按你业务方向给你优化建议。
