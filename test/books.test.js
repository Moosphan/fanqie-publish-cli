import assert from "node:assert/strict";
import test from "node:test";
import { listBooks } from "../src/books.js";

const origin = "https://example.test";
function list(...responses) {
  const page = {
    goto: async () => {},
    url: () => origin + "/main/writer/book-manage",
    evaluate: async () => ({ status: 200, text: responses.shift() }),
  };
  return listBooks(page, origin);
}

test("book list preserves numeric IDs and follows a short page with more records", async () => {
  const books = await list(
    '{"code":0,"data":{"book_list":[{"book_id":7288888888888888889,"book_name":"钟楼"}],"has_more":1}}',
    '{"code":0,"data":{"book_list":[{"book_id":"8","book_name":"信"}],"has_more":0}}',
  );
  assert.deepEqual(books, [
    { id: "7288888888888888889", title: "钟楼" },
    { id: "8", title: "信" },
  ]);
});

test("book list rejects unrecognized, inconsistent and repeating pages", async () => {
  await assert.rejects(list('{"code":0,"data":{}}'), /格式/);
  await assert.rejects(
    list('{"code":0,"data":{"total_count":2,"book_list":[]}}'),
    /不完整/,
  );
  const repeated =
    '{"code":0,"data":{"has_more":true,"book_list":[{"book_id":"1","book_name":"钟楼"}]}}';
  await assert.rejects(list(repeated, repeated), /重叠/);
});
