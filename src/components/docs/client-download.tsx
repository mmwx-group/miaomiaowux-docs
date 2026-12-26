import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Apple,
  BookOpen,
  Check,
  Container,
  Copy,
  Download,
  ExternalLink,
  HardDrive,
  Laptop,
  Monitor,
  Router,
  Smartphone,
  Terminal,
  Tv,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

// ClientDownload — 「客户端下载」页的下载卡片。版本与链接不写死在文档里，而是读 R2 桶根目录的
// latest.json（由 MeowX 仓库 scripts/publish-r2.sh 在发版时上传），发版不用改文档、不用重新部署。
// Android / Windows / Linux 的条目由 meowC 仓库的 CI（scripts/publish_cdn.py）写；
// 安卓电视版（android-tv）的条目由 meowX-tv 仓库的 scripts/publish_cdn.py 写；
// OpenWrt 版的条目由 meowx-openwrt 仓库的发布工作流写（没有安装包列表，给的是软件源与一键安装命令）；
// 飞牛 NAS 版（fnos）的条目由 meowx-fnos 仓库的发布工作流写（x86_64 / arm64 两个 fpk）；
// 群晖 / 威联通 / 绿联等 NAS 的 Docker 版（docker）也由它写：x86_64 / arm64 两个离线镜像 tar + image（ghcr.io 的镜像名）。
// Rust 内核版（android-rust / windows-rust / linux-rust，另一个应用，仓库 mmwx-group/meowX-android）的条目由那个仓库的
// scripts/publish_cdn.py 写；<ClientDownload rust /> 只显示这三张卡。

const MANIFEST_URL = "https://dl.miaomiaowux.com/meowx/latest.json";

type Platform =
  | "macos"
  | "android"
  | "android-tv"
  | "windows"
  | "linux"
  | "fnos"
  | "docker"
  | "android-rust"
  | "windows-rust"
  | "linux-rust";
type FileKind =
  | "dmg"
  | "zip"
  | "apk"
  | "setup"
  | "portable"
  | "deb"
  | "appimage"
  | "fpk"
  | "image-tar";

interface ManifestFile {
  kind: FileKind;
  arch: string;
  name: string;
  url: string;
  size: number;
  sha256: string;
}
interface ManifestPlatform {
  version: string;
  build?: string;
  releasedAt: string;
  files: ManifestFile[];
  /** Docker 版：ghcr.io 上这个版本的镜像名 */
  image?: string;
}
interface ManifestOpenWrt {
  version: string;
  build?: string;
  core?: string;
  releasedAt: string;
  feed: string;
  install: string;
}
interface Manifest {
  updatedAt: string;
  platforms: Partial<Record<Platform, ManifestPlatform>> & {
    openwrt?: ManifestOpenWrt;
  };
}

const STRINGS = {
  zh: {
    loading: "正在获取最新版本…",
    error: "暂时获取不到版本信息，请稍后刷新重试。",
    notPublished: "尚未发布",
    version: "版本",
    released: "发布于",
    checksum: "SHA-256",
    platform: {
      macos: "macOS",
      android: "Android",
      "android-tv": "安卓电视",
      windows: "Windows",
      linux: "Linux",
      fnos: "飞牛 NAS",
      docker: "群晖 / 威联通 / 绿联等 NAS（Docker）",
      "android-rust": "Android · Rust 内核",
      "windows-rust": "Windows · Rust 内核",
      "linux-rust": "Linux · Rust 内核",
    },
    requirement: {
      macos: "macOS 14 及以上 · Apple Silicon",
      android: "Android 8.0 及以上 · arm64",
      "android-tv": "Android 6.0 及以上的电视 / 盒子 · 32 位与 64 位 ARM",
      windows: "Windows 10 及以上 · x64",
      linux: "Ubuntu 22.04 / Debian 12 及以上 · x64 / arm64",
      fnos: "飞牛 fnOS（带 Docker）· x86_64 / arm64 · 应用中心「手动安装」",
      docker:
        "Docker + Compose · x86_64 / arm64 · 导入离线镜像或从 ghcr.io 拉取",
      "android-rust": "Android 9 及以上 · arm64",
      "windows-rust": "Windows 10 及以上 · x64",
      "linux-rust": "Ubuntu 22.04 / Debian 12 及以上 · x64 / arm64",
    },
    kind: {
      dmg: "DMG 安装镜像",
      zip: "ZIP 压缩包",
      apk: "APK 安装包",
      setup: "安装包",
      portable: "便携版",
      deb: "DEB 安装包",
      appimage: "AppImage",
      fpk: "FPK 安装包",
      "image-tar": "离线镜像",
    },
    arch: { "arm64-v8a": "arm64", universal: "通用", amd64: "x64" } as Record<
      string,
      string
    >,
    ios: {
      badge: "已上线",
      requirement: "iOS 17 及以上 · iPhone / iPad",
      text: "iOS 版已在 App Store 上线。想提前试用新版本，可以加入 TestFlight 公测。",
      button: "App Store 下载",
      beta: "加入 TestFlight 公测",
    },
    openwrt: {
      requirement: "OpenWrt 24.10 及以上 · firewall4",
      text: "路由器版，用浏览器（LuCI）管理，给整个局域网做透明代理。SSH 登录路由器后执行：",
      pending: "即将发布，安装方式见下方「安装说明 → OpenWrt」。",
      core: "内核",
      copy: "复制",
      copied: "已复制",
      source: "源码（GitHub）",
    },
    source: "源码（GitHub）",
    docker: {
      pull: "NAS 连得上 ghcr.io 时也可以直接拉取：",
      guide: "安装与使用教程",
    },
  },
  en: {
    loading: "Fetching the latest release…",
    error:
      "Release information is unavailable right now. Please refresh later.",
    notPublished: "Not published yet",
    version: "Version",
    released: "Released",
    checksum: "SHA-256",
    platform: {
      macos: "macOS",
      android: "Android",
      "android-tv": "Android TV",
      windows: "Windows",
      linux: "Linux",
      fnos: "fnOS NAS",
      docker: "Synology / QNAP / UGREEN & other NAS (Docker)",
      "android-rust": "Android · Rust core",
      "windows-rust": "Windows · Rust core",
      "linux-rust": "Linux · Rust core",
    },
    requirement: {
      macos: "macOS 14 or later · Apple Silicon",
      android: "Android 8.0 or later · arm64",
      "android-tv":
        "TVs and boxes with Android 6.0 or later · 32-bit and 64-bit ARM",
      windows: "Windows 10 or later · x64",
      linux: "Ubuntu 22.04 / Debian 12 or later · x64 / arm64",
      fnos: "fnOS with Docker · x86_64 / arm64 · App Center “Manual install”",
      docker:
        "Docker + Compose · x86_64 / arm64 · import the offline image or pull from ghcr.io",
      "android-rust": "Android 9 or later · arm64",
      "windows-rust": "Windows 10 or later · x64",
      "linux-rust": "Ubuntu 22.04 / Debian 12 or later · x64 / arm64",
    },
    kind: {
      dmg: "DMG disk image",
      zip: "ZIP archive",
      apk: "APK package",
      setup: "Installer",
      portable: "Portable",
      deb: "DEB package",
      appimage: "AppImage",
      fpk: "FPK package",
      "image-tar": "Offline image",
    },
    arch: {
      "arm64-v8a": "arm64",
      universal: "universal",
      amd64: "x64",
    } as Record<string, string>,
    ios: {
      badge: "Released",
      requirement: "iOS 17 or later · iPhone / iPad",
      text: "The iOS app is available on the App Store. To try new versions early, join the TestFlight public beta.",
      button: "Download on the App Store",
      beta: "Join the TestFlight beta",
    },
    openwrt: {
      requirement: "OpenWrt 24.10 or later · firewall4",
      text: "The router edition, managed in the browser (LuCI), transparently proxies your whole LAN. SSH into the router and run:",
      pending: "Coming soon. See “Installation → OpenWrt” below.",
      core: "core",
      copy: "Copy",
      copied: "Copied",
      source: "Source (GitHub)",
    },
    source: "Source (GitHub)",
    docker: {
      pull: "Or pull it directly if the NAS can reach ghcr.io:",
      guide: "Installation and usage guide",
    },
  },
} as const;

const APP_STORE_URL = "https://apps.apple.com/app/meowx/id6839475949";
const TESTFLIGHT_URL = "https://testflight.apple.com/join/1dt3c2vU";
const OPENWRT_REPO_URL = "https://github.com/mmwx-group/meowx-openwrt";
// 有源码仓库的平台在卡片底部给源码链接（同 OpenWrt 卡）
const SOURCE_URL: Partial<Record<Platform, string>> = {
  "android-tv": "https://github.com/mmwx-group/meowX-tv",
  fnos: "https://github.com/mmwx-group/meowx-fnos",
  docker: "https://github.com/mmwx-group/meowx-fnos",
};
// 有单独教程页的平台：卡片里给入口
const GUIDE_URL: Partial<Record<Platform, Record<"zh" | "en", string>>> = {
  docker: { zh: "/docs/client-nas-docker", en: "/docs/en/client-nas-docker" },
  "android-tv": {
    zh: "/docs/client-android-tv",
    en: "/docs/en/client-android-tv",
  },
};

const PLATFORMS: { id: Platform; Icon: typeof Laptop }[] = [
  { id: "macos", Icon: Laptop },
  { id: "android", Icon: Smartphone },
  { id: "android-tv", Icon: Tv },
  { id: "windows", Icon: Monitor },
  { id: "linux", Icon: Terminal },
  { id: "fnos", Icon: HardDrive },
  { id: "docker", Icon: Container },
];
const RUST_PLATFORMS: { id: Platform; Icon: typeof Laptop }[] = [
  { id: "android-rust", Icon: Smartphone },
  { id: "windows-rust", Icon: Monitor },
  { id: "linux-rust", Icon: Terminal },
];

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024 * 1024)
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(iso: string, lang: "zh" | "en") {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// 一行可复制的命令（OpenWrt 一键安装、Docker 拉镜像）
function CopyCommand({ text, lang }: { text: string; lang: "zh" | "en" }) {
  const t = STRINGS[lang];
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className="flex items-start gap-2 rounded-md border bg-muted/50 p-2">
      <code className="flex-1 break-all font-mono text-xs">{text}</code>
      <Button
        size="sm"
        variant="ghost"
        className="h-7 shrink-0 px-2"
        onClick={copy}
        title={t.openwrt.copy}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        <span className="text-xs">
          {copied ? t.openwrt.copied : t.openwrt.copy}
        </span>
      </Button>
    </div>
  );
}

// OpenWrt：没有安装包可点，给一键安装命令（带复制按钮）与源码地址
function OpenWrtCard({
  lang,
  entry,
  loaded,
}: {
  lang: "zh" | "en";
  entry?: ManifestOpenWrt;
  loaded: boolean;
}) {
  const t = STRINGS[lang];
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (!entry) return;
    navigator.clipboard?.writeText(entry.install).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <Card className="gap-3 py-4">
      <CardContent className="flex flex-col gap-3 px-4">
        <div className="flex items-center gap-2">
          <Router className="size-5" />
          <span className="text-base font-semibold">OpenWrt</span>
          {entry ? (
            <Badge variant="secondary" className="ml-auto font-mono">
              v{entry.version}
            </Badge>
          ) : (
            <Badge variant="outline" className="ml-auto">
              {loaded ? t.notPublished : "—"}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {t.openwrt.requirement}
          {entry?.core ? ` · ${t.openwrt.core} ${entry.core}` : ""}
        </p>
        {entry ? (
          <>
            <p className="text-xs text-muted-foreground">
              {t.released} {formatDate(entry.releasedAt, lang)}
            </p>
            <p className="text-sm">{t.openwrt.text}</p>
            <div className="flex items-start gap-2 rounded-md border bg-muted/50 p-2">
              <code className="flex-1 break-all font-mono text-xs">
                {entry.install}
              </code>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 shrink-0 px-2"
                onClick={copy}
                title={t.openwrt.copy}
              >
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                <span className="text-xs">
                  {copied ? t.openwrt.copied : t.openwrt.copy}
                </span>
              </Button>
            </div>
          </>
        ) : (
          loaded && <p className="text-sm">{t.openwrt.pending}</p>
        )}
        <Button asChild variant="outline">
          <a href={OPENWRT_REPO_URL} target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" />
            <span>{t.openwrt.source}</span>
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}

export function ClientDownload({
  lang = "zh",
  rust = false,
}: {
  lang?: "zh" | "en";
  rust?: boolean;
}) {
  const t = STRINGS[lang];
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(MANIFEST_URL, { cache: "no-store" })
      .then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
      )
      .then((m: Manifest) => {
        if (!cancelled) setManifest(m);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="not-content mmwx-doc-demo">
      {failed && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
          <AlertTriangle className="size-4 shrink-0 text-amber-500" />
          <span>{t.error}</span>
        </div>
      )}
      {!failed && !manifest && (
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          <span>{t.loading}</span>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {(rust ? RUST_PLATFORMS : PLATFORMS).map(({ id, Icon }) => {
          const p = manifest?.platforms?.[id];
          return (
            <Card key={id} className="gap-3 py-4">
              <CardContent className="flex flex-col gap-3 px-4">
                <div className="flex items-center gap-2">
                  <Icon className="size-5" />
                  <span className="text-base font-semibold">
                    {t.platform[id]}
                  </span>
                  {p ? (
                    <Badge variant="secondary" className="ml-auto font-mono">
                      v{p.version}
                      {p.build ? ` (${p.build})` : ""}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="ml-auto">
                      {manifest ? t.notPublished : "—"}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t.requirement[id]}
                </p>
                {p && (
                  <>
                    <p className="text-xs text-muted-foreground">
                      {t.released} {formatDate(p.releasedAt, lang)}
                    </p>
                    <div className="flex flex-col gap-2">
                      {p.files.map((f) => (
                        <Button
                          key={f.name}
                          asChild
                          variant={
                            f.kind === "zip" ||
                            f.kind === "portable" ||
                            f.kind === "appimage" ||
                            // 只有一个包时它就是主按钮（安卓电视版）
                            (f.arch === "universal" && p.files.length > 1)
                              ? "outline"
                              : "default"
                          }
                        >
                          <a href={f.url} download title={f.name}>
                            <Download className="size-4" />
                            <span className="truncate">
                              {t.kind[f.kind] ?? f.kind}
                              {/* 同一平台有多个同类包（Android 的 arm64 / 通用、Linux 的 x64 / arm64）时标出架构，否则几个按钮一模一样 */}
                              {p.files.filter((o) => o.kind === f.kind).length >
                                1 && ` · ${t.arch[f.arch] ?? f.arch}`}
                            </span>
                            <span className="ml-auto text-xs opacity-75">
                              {formatSize(f.size)}
                            </span>
                          </a>
                        </Button>
                      ))}
                    </div>
                    <details className="text-xs text-muted-foreground">
                      <summary className="cursor-pointer select-none">
                        {t.checksum}
                      </summary>
                      <ul className="mt-1 space-y-1">
                        {p.files.map((f) => (
                          <li key={f.name} className="break-all font-mono">
                            <span className="text-foreground">{f.name}</span>
                            <br />
                            {f.sha256}
                          </li>
                        ))}
                      </ul>
                    </details>
                    {p.image && (
                      <>
                        <p className="text-xs text-muted-foreground">
                          {t.docker.pull}
                        </p>
                        <CopyCommand
                          text={`docker pull ${p.image}`}
                          lang={lang}
                        />
                      </>
                    )}
                  </>
                )}
                {GUIDE_URL[id] && (
                  <Button asChild variant="outline">
                    <a href={GUIDE_URL[id][lang]}>
                      <BookOpen className="size-4" />
                      <span>{t.docker.guide}</span>
                    </a>
                  </Button>
                )}
                {SOURCE_URL[id] && (
                  <Button asChild variant="outline">
                    <a href={SOURCE_URL[id]} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-4" />
                      <span>{t.source}</span>
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
        {!rust && (
          <OpenWrtCard
            lang={lang}
            entry={manifest?.platforms?.openwrt}
            loaded={manifest !== null}
          />
        )}
        {/* iOS：App Store 上架 + TestFlight 公测，不走 latest.json */}
        {!rust && (
          <Card className="gap-3 py-4">
            <CardContent className="flex flex-col gap-3 px-4">
              <div className="flex items-center gap-2">
                <Apple className="size-5" />
                <span className="text-base font-semibold">iOS</span>
                <Badge variant="outline" className="ml-auto">
                  {t.ios.badge}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {t.ios.requirement}
              </p>
              <p className="text-sm">{t.ios.text}</p>
              <Button asChild>
                <a href={APP_STORE_URL} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-4" />
                  <span>{t.ios.button}</span>
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={TESTFLIGHT_URL} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-4" />
                  <span>{t.ios.beta}</span>
                </a>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
