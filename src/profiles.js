import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import lockfile from "proper-lockfile";

export const profileCommandSpecs = {
  "account list": ["json"],
  "account current": ["json"],
  "account use": ["json"],
  "books current": ["json"],
  "books use": ["headless", "json"],
};

const defaultAccount = "default";
const validName = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} _.\-]{0,63}$/u;

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function validBook(book) {
  return (
    book === null ||
    (typeof book?.id === "string" &&
      /^[1-9]\d*$/.test(book.id) &&
      typeof book.title === "string" &&
      !!book.title.trim())
  );
}

async function readState(file) {
  let raw;
  try {
    raw = await readFile(file, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return {
      account: defaultAccount,
      accounts: [{ name: defaultAccount, currentBook: null }],
    };
  }
  const state = JSON.parse(raw);
  if (
    !Array.isArray(state?.accounts) ||
    !state.accounts.every(
      (entry) =>
        typeof entry?.name === "string" &&
        validName.test(entry.name) &&
        validBook(entry.currentBook),
    ) ||
    new Set(state.accounts.map((entry) => entry.name)).size !==
      state.accounts.length ||
    !state.accounts.some(({ name }) => name === state.account)
  )
    throw Error("账号配置文件格式错误，请检查 " + file);
  return state;
}

// Use the original browser directory for default so existing logins stay valid.
export async function getProfileContext(settings) {
  const dir = join(
    dirname(settings.profile),
    "accounts",
    digest(settings.origin),
  );
  const profileStateFile = join(dir, "accounts.json");
  const { account, accounts } = await readState(profileStateFile);
  const { currentBook } = accounts.find(({ name }) => name === account);
  const profile =
    account === defaultAccount
      ? settings.profile
      : join(dir, digest(account), basename(settings.profile));
  return { ...settings, profile, account, currentBook, profileStateFile };
}

async function changeState(file, change) {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const release = await lockfile.lock(file, {
    realpath: false,
    retries: { retries: 20, minTimeout: 15, maxTimeout: 200 },
  });
  const temp = file + "." + randomUUID() + ".tmp";
  try {
    const state = await readState(file);
    const result = change(state);
    await writeFile(temp, JSON.stringify(state, null, 2) + "\n", {
      mode: 0o600,
      flag: "wx",
    });
    await rename(temp, file);
    return result;
  } finally {
    try {
      await rm(temp, { force: true });
    } finally {
      await release();
    }
  }
}

function bookFromList(books, target) {
  const byId = books.find(({ id }) => id === target);
  if (byId) return byId;
  const matches = books.filter(({ title }) => title === target);
  if (matches.length > 1) throw Error("当前账号有多本同名作品，请使用作品 ID");
  if (!matches.length) throw Error("当前账号没有该作品：" + target);
  return matches[0];
}

export async function runProfileCommand(cmd, value, config, listBooks) {
  const { profileStateFile, account, currentBook } = config;
  if (cmd === "account list") return readState(profileStateFile);
  if (cmd === "account current" || cmd === "books current")
    return { account, currentBook };
  if (cmd === "account use") {
    const name = value?.normalize("NFC");
    if (!name || name.trim() !== name || !validName.test(name))
      throw Error(
        "账号别名需以文字或数字开头，最多 64 字，可包含空格、点、下划线和短横线",
      );
    return changeState(profileStateFile, (state) => {
      let entry = state.accounts.find((item) => item.name === name);
      if (!entry) {
        entry = { name, currentBook: null };
        state.accounts.push(entry);
      }
      state.account = name;
      return { account: name, currentBook: entry.currentBook };
    });
  }
  if (cmd === "books use") {
    if (!value?.trim()) throw Error("请提供作品 ID 或完整书名");
    const book = bookFromList(await listBooks(), value);
    return changeState(profileStateFile, (state) => {
      if (state.account !== account)
        throw Error("读取作品期间已切换账号，请重新选择作品");
      state.accounts.find((entry) => entry.name === account).currentBook = book;
      return { account, currentBook: book };
    });
  }
  return null;
}

function bookLabel(book) {
  return book ? "《" + book.title + "》（" + book.id + "）" : "未选择";
}

export function formatProfileResult(cmd, result) {
  if (cmd === "account list") {
    return result.accounts
      .map(
        ({ name, currentBook }) =>
          (name === result.account ? "* " : "  ") +
          "本地账号别名 " +
          name +
          "　当前作品 " +
          bookLabel(currentBook),
      )
      .join("\n");
  }
  return (
    "本地账号别名 " +
    result.account +
    "　当前作品 " +
    bookLabel(result.currentBook)
  );
}
