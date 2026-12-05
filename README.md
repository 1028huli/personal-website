# 胡立的个人网站

个人作品集，收录技术型 AI 产品经理的项目、实践成果和可下载简历。网站入口为 [ai.hututu.pw](https://ai.hututu.pw)。页面使用 HTML、CSS 和 JavaScript，图片、字体、首屏视频和简历均随站点发布。

## 本地预览

在项目目录执行以下命令，然后打开 http://127.0.0.1:8173 。

```sh
python3 -m http.server 8173 --bind 127.0.0.1
```

## 更新线上网站

在 Mac 上进入项目目录，运行发布命令，并按 SSH 提示完成登录。

```sh
./scripts/deploy.sh
```

脚本将当前工作区的网站打包，用 SCP 上传到云主机，校验 SHA-256 和首页文件后切换到新版本。上传中断时旧版继续服务。Caddy 由 systemd 管理，网页更新立即生效。服务器上的只读自检地址为 `http://127.0.0.1:8173/`。

只需生成可转交的 ZIP 时运行以下命令，产物在 `dist/huli-portfolio.zip`。

```sh
python3 scripts/package.py
```

## 维护源码

个人介绍、项目及联系方式在 `index.html`，布局在 `style.css`，动效在三个 JavaScript 文件中。网页使用的媒体放在 `assets/`。打包脚本收集根目录的 HTML、CSS、JavaScript 和 `assets/` 下的素材，并遵循 Git 的忽略规则。

修改后可以单独把源码推送到私有仓库。

```sh
git add -A
git diff --cached --stat
git commit -m "更新个人主页"
git push
```

服务器上的 Caddy 配置对应仓库内的 `deploy/Caddyfile`。站点目录为 `/srv/huli-portfolio/current`，过往发布保存在同级的 `releases/`。域名通过公网校验后由 Caddy 自动申请和续签证书。
