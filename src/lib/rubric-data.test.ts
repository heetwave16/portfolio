import test from "node:test";
import assert from "node:assert/strict";
import content from "../content/content.json";
import reposConfig from "../content/repos.config.json";
import { SITE_CONFIG } from "../config";
import {
  EDUCATION_RECORD,
  filterSaiPullRequests,
  findPlaceholderViolations,
  isValidExternalHttpsUrl,
  SAI_PULL_REQUESTS,
  SAI_REPOSITORY,
  SKILL_CATEGORIES,
  VERIFIED_ACHIEVEMENTS,
} from "./rubric-data";

test("Section 1 (About): single original paragraph stating degree, focus, and targets without filler or placeholders", () => {
  const paragraph = content.about.paragraph;
  const sentences = paragraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Prompt 5: About is one paragraph only
  assert.equal(
    typeof paragraph,
    "string",
    "Expected About to be a single paragraph string"
  );
  assert.ok(
    sentences.length >= 2 && sentences.length <= 5,
    `Expected a concise 2-5 sentence paragraph, got ${sentences.length}`
  );
  assert.equal(findPlaceholderViolations([paragraph]).length, 0);
  assert.match(paragraph, /B\.Tech Computer Science \(AI & Machine Learning\)/);
  assert.match(paragraph, /2026–2030/);
  assert.match(paragraph, /NST-ADYPU/);
  assert.match(paragraph, /Pune/);
  assert.match(paragraph, /AI tooling, full-stack systems, and terminal CLIs/);
  assert.match(paragraph, /internship|GSoC/i);
  // No fake stats, percentages, or invented achievements
  assert.ok(!/\d+%/.test(paragraph));
  assert.ok(!/achievement/i.test(paragraph));
});

test("Section 2 (Skills): categorized skills with at least one valid HTTPS code/PR evidence link per skill", () => {
  assert.ok(SKILL_CATEGORIES.length >= 3, "Expected at least 3 skill categories");

  for (const group of SKILL_CATEGORIES) {
    assert.ok(group.skills.length >= 3, `Category ${group.title} should have >= 3 skills`);
    for (const skill of group.skills) {
      assert.ok(skill.name.trim().length > 0);
      assert.ok(
        skill.evidence.length >= 1,
        `Skill "${skill.name}" must link to at least one project or PR`
      );
      for (const link of skill.evidence) {
        assert.equal(
          isValidExternalHttpsUrl(link.url),
          true,
          `Invalid evidence URL for ${skill.name}: ${link.url}`
        );
        assert.match(
          link.url,
          /^https:\/\/github\.com\//,
          `Skill evidence should point to GitHub code or PR: ${link.url}`
        );
      }
    }
  }
});

test("Section 3 (S&AI Open-Source Contributions): repository and all 10 PRs have valid Task IDs, URLs, modifications, and rationale", () => {
  assert.equal(SAI_REPOSITORY.name, "S-AI-Projects/awk");
  assert.equal(SAI_REPOSITORY.githubHandle, SITE_CONFIG.githubUsername);
  assert.equal(isValidExternalHttpsUrl(SAI_REPOSITORY.url), true);
  assert.equal(isValidExternalHttpsUrl(SAI_REPOSITORY.forkUrl), true);

  assert.equal(SAI_PULL_REQUESTS.length, 10, "Expected all 10 submitted S-AI-Projects/awk PRs");

  const seenTasks = new Set<string>();
  const seenPrs = new Set<number>();

  for (const pr of SAI_PULL_REQUESTS) {
    assert.match(pr.taskId, /^R06-T0(5[1-9]|60)$/);
    assert.ok(!seenTasks.has(pr.taskId), `Duplicate task ID ${pr.taskId}`);
    seenTasks.add(pr.taskId);

    assert.ok(!seenPrs.has(pr.prNumber), `Duplicate PR #${pr.prNumber}`);
    seenPrs.add(pr.prNumber);

    assert.equal(
      pr.url,
      `https://github.com/S-AI-Projects/awk/pull/${pr.prNumber}`,
      `PR URL mismatch for ${pr.taskId}`
    );
    assert.ok(pr.filesChanged.length >= 2, `Expected changed files list for ${pr.taskId}`);
    assert.ok(pr.codeModifications.length >= 40, `Modifications too brief for ${pr.taskId}`);
    assert.ok(pr.technicalRationale.length >= 40, `Rationale too brief for ${pr.taskId}`);
  }

  assert.equal(filterSaiPullRequests(SAI_PULL_REQUESTS, "All").length, 10);
  const tooling = filterSaiPullRequests(SAI_PULL_REQUESTS, "Tooling & Checks");
  const docs = filterSaiPullRequests(SAI_PULL_REQUESTS, "Docs & Analysis");
  assert.equal(tooling.length + docs.length, 10);
});

test("Section 4 (Projects): at least two projects contain problem statement, architecture, tech stack, individual contribution, and working links", () => {
  const overrides = Object.entries(reposConfig.overrides);
  let fullyDocumented = 0;

  for (const [repoName, override] of overrides) {
    const typed = override as {
      problemStatement?: string;
      solutionArchitecture?: string;
      techStack?: string[];
      individualContribution?: string;
      liveUrl?: string;
    };
    if (
      typed.problemStatement &&
      typed.solutionArchitecture &&
      Array.isArray(typed.techStack) &&
      typed.techStack.length >= 2 &&
      typed.individualContribution
    ) {
      fullyDocumented += 1;
    }
    if (typed.liveUrl) {
      assert.equal(
        isValidExternalHttpsUrl(typed.liveUrl),
        true,
        `Invalid liveUrl for ${repoName}: ${typed.liveUrl}`
      );
      assert.equal(
        findPlaceholderViolations([typed.liveUrl]).length,
        0,
        `Broken or disallowed liveUrl for ${repoName}: ${typed.liveUrl}`
      );
    }
  }

  assert.ok(
    fullyDocumented >= 2,
    `Expected at least 2 projects with full rubric documentation, found ${fullyDocumented}`
  );
});

test("Section 5 (Education & Achievements): complete academic record and dated, verifiable accomplishments", () => {
  assert.ok(EDUCATION_RECORD.degree.length > 0);
  assert.ok(EDUCATION_RECORD.institution.length > 0);
  assert.ok(EDUCATION_RECORD.expectedGraduation.length > 0);
  assert.ok(VERIFIED_ACHIEVEMENTS.length >= 2);

  for (const item of VERIFIED_ACHIEVEMENTS) {
    assert.ok(item.date.trim().length > 0, `Missing date on ${item.title}`);
    assert.ok(item.verificationLinks.length >= 1, `Missing verification link on ${item.title}`);
    for (const link of item.verificationLinks) {
      assert.equal(isValidExternalHttpsUrl(link.url), true, `Invalid verification URL: ${link.url}`);
    }
  }
});

test("Section 6 (Contact) & Global Compliance: matching GitHub handle and zero placeholders anywhere", () => {
  assert.match(SITE_CONFIG.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.equal(
    SITE_CONFIG.gmailComposeUrl,
    `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE_CONFIG.email}`
  );
  assert.equal(SITE_CONFIG.githubUrl, `https://github.com/${SITE_CONFIG.githubUsername}`);
  assert.equal(SITE_CONFIG.linkedinUrl, "https://www.linkedin.com/in/heet-mehta-aab5a2417/");
  assert.equal(isValidExternalHttpsUrl(SITE_CONFIG.linkedinUrl), true);

  const allStrings: string[] = [
    JSON.stringify(content),
    JSON.stringify(reposConfig),
    JSON.stringify(SKILL_CATEGORIES),
    JSON.stringify(SAI_PULL_REQUESTS),
    JSON.stringify(EDUCATION_RECORD),
    JSON.stringify(VERIFIED_ACHIEVEMENTS),
  ];
  assert.deepEqual(findPlaceholderViolations(allStrings), []);
});
