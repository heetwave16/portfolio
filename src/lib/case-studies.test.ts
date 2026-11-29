import test from "node:test";
import assert from "node:assert/strict";
import {
  CASE_STUDIES,
  countCaseStudyBodyWords,
  getAllCaseStudySlugs,
  getCaseStudyByRepoName,
  getCaseStudyBySlug,
} from "./case-studies";

test("CASE_STUDIES exposes only the two flagship case studies with valid static OG paths", () => {
  assert.deepEqual(getAllCaseStudySlugs(), ["hackstack", "slate-vision-cli"]);

  for (const study of CASE_STUDIES) {
    assert.equal(getCaseStudyBySlug(study.slug)?.name, study.name);
    assert.equal(getCaseStudyByRepoName(study.repoName)?.slug, study.slug);
    assert.match(study.ogImage, /^\/og\/[a-z0-9-]+\.png$/);
    assert.match(study.liveUrl, /^https:\/\//);
    assert.match(study.githubUrl, /^https:\/\/github\.com\/heetwave16\//);
    assert.equal(study.decisions.length, 2);

    const words = countCaseStudyBodyWords(study);
    assert.ok(
      words >= 300 && words <= 400,
      `Expected concise 300-400 word target for ${study.slug}, got ${words}`
    );
  }
});
