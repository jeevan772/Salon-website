import fs from "fs/promises";
import path from "path";
import bundledJson from "../../data/salon-content.json";
import { salonContentSchema } from "./content-schema";
import type { SalonContent, StorageMeta } from "./types";

const DEFAULT_REPO = "jeevan772/Salon-website";
const DEFAULT_BRANCH = "main";
const CONTENT_FILE_PATH = "data/salon-content.json";

function getRepoConfig() {
  const rawRepo = (process.env.GITHUB_REPO || DEFAULT_REPO).trim();
  const repo = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(rawRepo)
    ? rawRepo
    : DEFAULT_REPO;
  const branch = (process.env.GITHUB_BRANCH || DEFAULT_BRANCH).trim() || DEFAULT_BRANCH;
  const token = (process.env.GITHUB_TOKEN || "").trim();
  return { repo, branch, token, path: CONTENT_FILE_PATH };
}

export function getStorageMeta(): StorageMeta {
  const cfg = getRepoConfig();
  const mode: StorageMeta["mode"] = cfg.token
    ? "github"
    : process.env.VERCEL
    ? "unconfigured"
    : "local";
  return {
    mode,
    repo: cfg.repo,
    branch: cfg.branch,
    path: cfg.path,
    githubConfigured: Boolean(cfg.token),
  };
}

function parseSafeContent(raw: unknown): SalonContent {
  const parsed = salonContentSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data as SalonContent;
  }
  console.error("Invalid salon content JSON, falling back to bundled defaults:", parsed.error.issues);
  return salonContentSchema.parse(bundledJson) as SalonContent;
}

function getBundledContent(): SalonContent {
  return salonContentSchema.parse(bundledJson) as SalonContent;
}

function buildGitHubHeaders(token: string, accept: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "the-Sandeep Kamboj-salon-cms",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function loadSalonContent(): Promise<SalonContent> {
  const cfg = getRepoConfig();

  if (cfg.token) {
    try {
      const apiUrl = `https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}?ref=${encodeURIComponent(
        cfg.branch
      )}`;
      const res = await fetch(apiUrl, {
        headers: buildGitHubHeaders(cfg.token, "application/vnd.github.raw+json"),
        cache: "no-store",
        signal: AbortSignal.timeout(5500),
      });
      if (res.ok) {
        const json = await res.json();
        return parseSafeContent(json);
      }
      console.error(`GitHub content read returned ${res.status}; using bundled fallback.`);
    } catch (err) {
      console.error("GitHub content read failed; using bundled fallback:", err);
    }
  }

  if (!process.env.VERCEL) {
    try {
      const diskPath = path.join(process.cwd(), cfg.path);
      const text = await fs.readFile(diskPath, "utf8");
      return parseSafeContent(JSON.parse(text));
    } catch {
      // Fall through to bundled import
    }
  }

  return getBundledContent();
}

export class StorageConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageConfigError";
  }
}

interface GitHubFileMeta {
  sha?: string;
}

async function fetchGitHubFileSha(cfg: ReturnType<typeof getRepoConfig>): Promise<GitHubFileMeta> {
  const apiUrl = `https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}?ref=${encodeURIComponent(
    cfg.branch
  )}`;
  const res = await fetch(apiUrl, {
    headers: buildGitHubHeaders(cfg.token, "application/vnd.github+json"),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (res.status === 404) return {};
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`GitHub read failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { sha?: string };
  return { sha: data.sha };
}

export async function saveSalonContent(
  nextContent: SalonContent,
  commitMessage = "Update salon content from Admin Panel"
): Promise<{
  content: SalonContent;
  storage: StorageMeta;
  commitUrl?: string;
  sha?: string;
}> {
  const validated = salonContentSchema.parse({
    ...nextContent,
    updatedAt: new Date().toISOString(),
  }) as SalonContent;

  const serialized = JSON.stringify(validated, null, 2) + "\n";
  const cfg = getRepoConfig();
  const storage = getStorageMeta();

  if (cfg.token) {
    const putUrl = `https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}`;
    const contentBase64 = Buffer.from(serialized, "utf8").toString("base64");
    const safeMsg = commitMessage.replace(/[\r\n]+/g, " ").trim().slice(0, 120) ||
      "Update salon content from Admin Panel";

    for (let attempt = 0; attempt < 2; attempt++) {
      const { sha } = await fetchGitHubFileSha(cfg);
      const putRes = await fetch(putUrl, {
        method: "PUT",
        headers: {
          ...buildGitHubHeaders(cfg.token, "application/vnd.github+json"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: safeMsg,
          content: contentBase64,
          branch: cfg.branch,
          ...(sha ? { sha } : {}),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(9000),
      });

      if (putRes.status === 409 && attempt === 0) {
        continue;
      }

      if (!putRes.ok) {
        const errBody = await putRes.text().catch(() => "");
        if (putRes.status === 401 || putRes.status === 403) {
          throw new Error(
            "GITHUB_TOKEN does not have Contents Read & Write permission for this repo."
          );
        }
        throw new Error(`GitHub save failed (${putRes.status}): ${errBody.slice(0, 200)}`);
      }

      const result = (await putRes.json()) as {
        content?: { sha?: string };
        commit?: { html_url?: string };
      };
      return {
        content: validated,
        storage,
        commitUrl: result.commit?.html_url,
        sha: result.content?.sha,
      };
    }
    throw new Error("Could not save due to concurrent edit. Please try again.");
  }

  if (!process.env.VERCEL) {
    const diskPath = path.join(process.cwd(), cfg.path);
    await fs.mkdir(path.dirname(diskPath), { recursive: true });
    await fs.writeFile(diskPath, serialized, "utf8");
    return { content: validated, storage };
  }

  throw new StorageConfigError(
    "GITHUB_TOKEN is not set on Vercel yet. Add a free GitHub Fine-grained token (Contents: Read and write) in Vercel Settings -> Environment Variables so Admin saves go live for everyone."
  );
}
