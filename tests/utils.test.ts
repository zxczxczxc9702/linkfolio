import assert from "node:assert/strict";
import test from "node:test";

import {
  extractStorageObjectPath,
  formatPublicUrl,
  getRequestHostname,
  isPrimarySiteHostname,
  moveListItem,
  normalizeCustomDomain
} from "../lib/utils.js";

test("normalizeCustomDomain strips protocol, casing, ports, and paths", () => {
  assert.equal(
    normalizeCustomDomain("HTTPS://Portfolio.Example.com:443/work"),
    "portfolio.example.com"
  );
});

test("formatPublicUrl prefers a configured custom domain", () => {
  const previousSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = "https://linkfolio.app";

  try {
    assert.equal(formatPublicUrl("john"), "https://linkfolio.app/john");
    assert.equal(formatPublicUrl("john", "portfolio.example.com"), "https://portfolio.example.com");
  } finally {
    process.env.NEXT_PUBLIC_SITE_URL = previousSiteUrl;
  }
});

test("extractStorageObjectPath only returns owned Supabase public asset paths", () => {
  const previousSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co";

  try {
    assert.equal(
      extractStorageObjectPath(
        "https://demo.supabase.co/storage/v1/object/public/projects/user-123/shipboard.png",
        "projects",
        "user-123"
      ),
      "user-123/shipboard.png"
    );
    assert.equal(
      extractStorageObjectPath(
        "https://demo.supabase.co/storage/v1/object/public/projects/other-user/shipboard.png",
        "projects",
        "user-123"
      ),
      null
    );
    assert.equal(
      extractStorageObjectPath("https://example.com/shipboard.png", "projects", "user-123"),
      null
    );
  } finally {
    process.env.NEXT_PUBLIC_SUPABASE_URL = previousSupabaseUrl;
  }
});

test("getRequestHostname prefers the forwarded host header", () => {
  const headersLike = {
    get(name: string) {
      if (name === "x-forwarded-host") {
        return "portfolio.example.com:443";
      }

      if (name === "host") {
        return "linkfolio.app";
      }

      return null;
    }
  };

  assert.equal(getRequestHostname(headersLike), "portfolio.example.com");
});

test("isPrimarySiteHostname treats the main host and localhost as reserved", () => {
  const previousSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = "https://linkfolio.app";

  try {
    assert.equal(isPrimarySiteHostname("linkfolio.app"), true);
    assert.equal(isPrimarySiteHostname("localhost:3000"), true);
    assert.equal(isPrimarySiteHostname("portfolio.example.com"), false);
  } finally {
    process.env.NEXT_PUBLIC_SITE_URL = previousSiteUrl;
  }
});

test("moveListItem returns a reordered copy without mutating the input array", () => {
  const input = ["a", "b", "c"];
  const result = moveListItem(input, 2, 0);

  assert.deepEqual(result, ["c", "a", "b"]);
  assert.deepEqual(input, ["a", "b", "c"]);
});
