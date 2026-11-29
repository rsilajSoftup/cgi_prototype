/** @vitest-environment jsdom */

import axe from "axe-core";
import { describe, expect, it } from "vitest";

describe("automated accessibility (axe-core)", () => {
  it("finds no WCAG 2.2 AA violations in representative claim markup", async () => {
    document.documentElement.lang = "en";
    document.title = "Health Claim Service";
    document.body.innerHTML = `
      <a href="#main-content">Skip to main content</a>
      <header>
        <nav aria-label="Main">
          <a href="/">Home</a>
          <a href="/claim/insurance">Start a claim</a>
        </nav>
        <button type="button" aria-expanded="false" aria-haspopup="dialog">Accessibility</button>
      </header>
      <main id="main-content">
        <h1>Claim and insurance information</h1>
        <p>Step 1 of 8: Insurance</p>
        <div
          role="progressbar"
          aria-valuenow="13"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Step 1 of 8: Insurance"
        ></div>
        <ol>
          <li>
            <span data-step-state="current">1</span>
            <span>Insurance. Current step</span>
          </li>
          <li>
            <span data-step-state="todo">2</span>
            <span>Claimant. Not started</span>
          </li>
        </ol>
        <form>
          <div>
            <label for="policyNumber">Policy number (required)</label>
            <p id="policyNumber-hint">Use the number on your insurance card.</p>
            <input id="policyNumber" type="text" aria-required="true" aria-describedby="policyNumber-hint" />
          </div>
          <div>
            <label for="country">Country of treatment (optional)</label>
            <select id="country">
              <option value="">Select an option</option>
              <option value="FI">Finland</option>
            </select>
          </div>
          <p role="alert">Some information still needs to be completed. Check the messages below.</p>
          <button type="submit">Continue to Claimant</button>
          <button type="button">Continue without completing this step</button>
        </form>
        <label for="upload">Choose a file</label>
        <input id="upload" type="file" accept=".pdf,.jpg,.png" />
      </main>
    `;

    const results = await axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });

    expect(results.violations).toEqual([]);
  });
});
