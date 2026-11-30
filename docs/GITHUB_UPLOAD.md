# 手动上传和更新 GitHub 源码

用户可以从仓库下载源码，在自己的电脑上运行。本文供需要上传或更新源码的维护者使用。

下面按账号 `HelloLiHua`、仓库名 `House_Manage` 举例。使用其他账号或仓库名时，请替换上传命令中的地址，并更新 README 和 package.json 中指向仓库的链接。

## 1. 创建空仓库

在 GitHub 登录后创建仓库：

- Repository name：`House_Manage`
- Description：`Roomly 空间预想：二维户型设计、家具布置与搬运路线碰撞检测`
- Visibility：`Public`
- 不勾选自动添加 README、.gitignore 或 License，项目已经包含这些文件。

如果同名仓库已经有内容，请先确认它就是本项目；不要强制覆盖已有提交。

## 2. 上传代码（以下两种方式任选一种）

### 方式 A：通过 Git 上传，适合后续持续更新

在项目文件夹打开 PowerShell，执行：

```powershell
git remote add origin https://github.com/HelloLiHua/House_Manage.git
git push -u origin main
```

按 Git 弹出的提示完成 GitHub 登录。上述命令使用已经准备好的本地提交，不需要再次执行 `git init`。

如果提示 `remote origin already exists`，先运行 `git remote -v` 核对地址；仅在地址确实填错时执行：

```powershell
git remote set-url origin https://github.com/HelloLiHua/House_Manage.git
git push -u origin main
```

### 方式 B：通过 GitHub 网页上传

在仓库页面选择上传现有文件，将项目的源码、文档和配置文件上传到仓库根目录。

- 必须包含 `.github` 文件夹，以及 `.gitignore`、`.gitattributes`、`.oxlintrc.json` 等以点开头的文件。
- `package.json` 和 `index.html` 应直接位于仓库根目录，不能额外套一层文件夹。
- 不要直接上传 ZIP 文件；上传的是解压后的内容。
- 使用 `main` 作为默认分支，README 的下载链接指向这个分支。
- 上传前排除依赖目录、构建产物、本地工作文件和 `.git` 历史。

## 3. 后续更新

采用方式 A 且首次上传成功后，在本地修改完成并检查通过，再执行：

```powershell
git add .
git commit -m "说明本次更新"
git push
```

更新 `main` 后，用户通过仓库的 **Code → Download ZIP** 即可下载最新版，按 [README 的本地运行步骤](../README.md#下载后在本地运行) 启动。

## 已准备的文件

| 文件 | 用途 |
| --- | --- |
| `.gitignore` | 排除依赖、构建产物、工作文件和常见本地密钥文件 |
| `.gitattributes` | 统一文本换行，标识图片文件 |
| `LICENSE` | MIT 许可，允许使用、修改和再发布 |
| `README.md` | 下载、本地运行、功能和操作说明 |
| `CONTRIBUTING.md` | 参与开发与验证说明 |
| `.github/ISSUE_TEMPLATE/bug_report.yml` | 问题反馈表单 |
