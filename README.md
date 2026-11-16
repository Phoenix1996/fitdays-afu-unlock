# Fitdays 阿福体脂秤适配（实验性）

针对蚂蚁阿福 `AFU-WL-TZ` 系列体脂秤在 iPhone Fitdays App 中的首次发现与绑定问题，提供 Quantumult X 重写脚本。

> **状态：未完成真实设备验证。** 当前仅根据 2026-11-16 用户提供的 Fitdays `/api/app/getConfig` 响应结构开发。脚本可能无法使设备被发现或绑定，不保证体脂指标准确。

## 当前发现

- 旧社区方案针对 `https://online.fitdays.cn/api/device/getConfigs` 响应中的 `data.bluetooth_block_list`。
- 新观察到的配置接口为 `https://cn-api.fitdays.com/api/app/getConfig`。
- 新响应中，`data.modules.deviceScan.bluetooth.filters` 含 `AFU-WL-TZ`、`AFU-WL-TZ-A1`、`AFU-WL-TZ-A2`。
- `type: 1`、`match: 1` 的行为语义尚未确认，**不能确定过滤列表是黑名单**。脚本仅供可撤销的 A/B 测试。

## 文件

- [scripts/fitdays-config-v2.js](scripts/fitdays-config-v2.js)：针对新 JSON 结构移除 `AFU-WL-TZ*` 条目。
- [scripts/fitdays-bind.js](scripts/fitdays-bind.js)：旧接口请求体设备名称替换脚本，尚未确认新服务的绑定接口。
- [quantumultx.conf](quantumultx.conf)：Quantumult X 规则示例。

## Quantumult X 配置

**重要：Quantumult X 在某些版本要求重写脚本保存在本地**，不能直接用远程 URL 作为脚本路径。

1. 下载 `scripts/fitdays-config-v2.js`，保存到 iPhone「文件 → 我的 iPhone → Quantumult X → Scripts」。
2. 在 Quantumult X 本地重写中添加：

   ```text
   ^https://cn-api\\.fitdays\\.com/api/app/getConfig(?:\\?.*)?$ url script-response-body fitdays-config-v2.js
   ```

3. MitM 主机名仅添加 `cn-api.fitdays.com`，使用自己生成并由 iOS 信任的 CA 证书。
4. 开启圈 X，重启 Fitdays，并在体脂秤亮屏时进入设备搜索页。
5. 先比较禁用和启用脚本时的搜索结果。如果 App 报网络错误，立即禁用规则与 MitM。

如需一起测试绑定阶段，可以再添加以下**未验证**规则（务必先保存 `scripts/fitdays-bind.js` 到本地 Scripts 文件夹）：

```text
^https://cn-api\\.fitdays\\.com/api/device/bind(?:\\?.*)?$ url script-request-body fitdays-bind.js
```

注意：目前没有抓到新的真实绑定请求路径；该规则沿用旧版路径，仅当 Fitdays 实际请求匹配时才执行。由于当前设备仍未出现在 Fitdays 搜索列表，Bind 规则不会解决扫描阶段的问题。

## 隐私与安全

- 脚本不发送额外请求，不保存账号数据，不记录请求或响应正文。
- MitM 可读取选定域名的 HTTPS 明文；仅限首次绑定时使用，结束后关闭。
- 不公开上传抓包完整数据、Token、Cookie、账号及设备识别信息。
- 不建议在未经验证时向他人保证兼容或发布为正式破解方案。

## 参考

- [HikariXYoung/fitdays-shadowrocket-fix](https://github.com/HikariXYoung/fitdays-shadowrocket-fix)：原有 Shadowrocket 方案及双脚本思路。
