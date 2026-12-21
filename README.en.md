# Build My Biz

**Build a business from scratch or find the next source of growth for an existing one.**

Build My Biz is a business development toolkit for Codex and Claude Code. It helps you choose a market, design an offer, check whether it can make money and prepare a real customer test or operational pilot.

[日本語](README.md) · [Get started](#install) · [What you can do](#goals) · [Guided workshop](#workshop) · [Deliverables](#outputs) · [Specialist skills](#team)

If you have no idea yet, start with a skill you have, a problem you understand or resources you can use. If you run a business, bring a website, a description of what you sell or a problem with growth or margins.

**You have one point of contact.** Explain what you want to achieve. The AI draws on market research, strategy, sales, operations and finance to help you decide what to sell, who might buy it, how to reach them and what to try first.

<a id="goals"></a>
## What do you want to do?

| Your goal | What Build My Biz helps you do |
| --- | --- |
| Start a business | Match your skills and resources to problems customers already pay to solve. Narrow the options. |
| Diagnose an existing business | Examine acquisition, conversion, pricing, retention, costs and labor to find the constraint worth tackling first. |
| Find new buyers | Study real businesses and competing offers to identify other uses, budget owners and ways to reach them. |
| Set a strategy | Choose a segment, explain why buyers would choose you and decide where to spend time and capital. |
| Evaluate an investment | Estimate required capital, realistic capacity, break-even volume and cash recovery. Identify what could invalidate the plan. |
| Put the plan to work | Prepare a first offer, a buyer pitch, pilot instructions, a spending limit and a way to measure results. |

<a id="workshop"></a>
## Delegate the research or work through it together

If your direction is clear, give the AI your goals and constraints and ask for a plan. If you want to explore options, **the AI can guide a workshop one question at a time**. Work on your own or share the screen with colleagues.

```text
$build-my-biz Guide me through a new business workshop.
Ask one question at a time and wait for my reply.
Pause when we have options to compare. Let me choose one before you draft a plan for the first sale.
```

| Step | The AI helps you | You decide |
| --- | --- | --- |
| Explore strengths | Identify reusable experience, assets and recurring requests | Which resources and constraints matter |
| Generate options | Research real businesses and propose different buyers and revenue models | Which ideas to keep, combine or drop |
| Narrow the choices | Challenge demand and delivery assumptions and model different prices and workloads | Which conditions justify a test |
| Prepare to act | Draft the offer, pilot steps and measurement plan | What to test, with whom and by when |

For an existing business, use the same process to isolate a costly step and choose the first improvement to try.

<picture>
  <source media="(max-width: 680px)" srcset="docs/agent-flow-mobile.png">
  <img src="docs/agent-flow.png" alt="Start with a new venture or an existing business. Find customers, shape the offer, check costs and test it with buyers and in operations.">
</picture>

## From idea to execution

### 1. Discover opportunities

Start with what you can do, what you have access to or a problem you want to solve. Investigate how customers handle it today. Look for ways that real businesses earn revenue and check what would have to be true for the same approach to work for you.

The distribution contains no company profiles or client records. Research uses sources you select for the current project and available public material. The analysis records sources and dates and separates verified facts from assumptions. Keep your inputs and outputs outside the distribution folder.

### 2. Decide where to compete and how to earn a profit

Compare options against the same constraints. Why would a customer switch? Who controls the budget? How many orders can your team deliver, including rework? If the numbers fail at realistic volumes, revisit the price, segment or scope.

### 3. Test demand and delivery

| | Customer test | Operational pilot |
| --- | --- | --- |
| Question | Will a buyer place an order on these terms? | Can you deliver on time, at the required quality and cost? |
| Preparation | Buyer criteria, quote, proposal and trial offer | Prototype or working template, steps and measurement sheet |
| Evidence | Quotes requested, orders, payments and repeat purchases | Changes in labor time, costs, rework and quality |

### 4. Use the results

Bring back buyer responses and operating data. Recalculate the economics and compare them with the original plan. Decide whether to change customers, narrow the offer, improve delivery, invest further or stop.

<a id="outputs"></a>
## What you take away

Ask the agent to read a complete article and map its business model. The agent traces claims to evidence and prepares the data. The local [diagram workflow](skills/build-my-biz/references/diagrams.md) renders four Japanese 16:9 SVGs covering the decision, full transaction map, one highlighted path in the same positions, and stakeholder incentives. A separate ledger records evidence and hypotheses.

Ask for a complete business plan or use a single capability such as market research or pricing.

| File | What it contains |
| --- | --- |
| **Business plan** · `plan.md` | Customers, pain points, offer, competition, distribution, economics, first pitch, seven-day test and 90-day action plan |
| **Interactive comparison** · `index.html` | Change price, volume, costs and labor time to see how profit and capacity change |
| **Pilot guide** · `pilot.md` | Scope, owner, deadline, budget, procedure, acceptance and stop criteria |
| **Measurement sheet** · `measurements.csv` | Empty fields for recording the baseline and trial in comparable units |
| **Project file** · `case.json` | Assumptions, sources, options and decision history for the next session |

Pilot files are generated for projects that include an operational experiment. The built-in calculator covers monthly service economics in yen. For capital investments, ask the agent to model debt and cash recovery separately. The packaged interface and report headings are Japanese. Ask the agent to discuss the project and write the analysis in English.

<a id="install"></a>
## Get started

Use [Codex](https://developers.openai.com/codex/skills/) or [Claude Code](https://code.claude.com/docs/en/skills) with Node.js 18+. Build My Biz requires no separate API key, account or additional npm packages.

**Ask your agent to install it** by pasting this request.

```text
Fetch https://github.com/appleparklab/build-my-biz and review README.en.md
and install.mjs. Install Build My Biz and all its specialist skills for this host.
Preserve existing edits and tell me how to start a new session.
```

<details>
<summary>Manual installation and upgrades</summary>

```sh
git clone https://github.com/appleparklab/build-my-biz.git
cd build-my-biz
node install.mjs codex
```

If you [download the ZIP](https://github.com/appleparklab/build-my-biz/archive/refs/heads/main.zip), extract it and run only the last command from the folder containing `install.mjs`. Substitute `claude` for Claude Code or `both` for both hosts.

- Default destinations are `.agents/skills` and `.claude/skills` under your home directory. Add `--project` to install in the current project.
- To upgrade from a prior release, run `node install.mjs codex --upgrade` from the latest checkout. The installer backs up supported, unmodified releases and prints the backup path. Backups may retain earlier datasets. Keep them out of distributions. Local edits are protected.

</details>

### Start with your own goal

In a fresh chat use **`$build-my-biz` in Codex** or **`/build-my-biz` in Claude Code**. Start with the name alone for a guided conversation or add what you want to accomplish. You do not need to learn the individual skill names.

**Starting from scratch**

```text
$build-my-biz I want to build a business around my experience.
Ask one question at a time to help me discover what I can sell.
Research real businesses and help me prepare an offer for my first buyer.
```

**Improving an existing business**

```text
$build-my-biz Review my current business from a strategy and operations perspective.
Prioritize changes that could improve profit. Prepare instructions and a measurement
sheet for the first improvement I should try.
```

**To resume**, use 保存して再開 (save and resume) in the browser. Attach the latest `build-my-biz.json` and any completed `measurements.csv` to the next chat. The browser does not automatically send edits to your AI.

<a id="team"></a>
## How the specialists work together

[Build My Biz](skills/build-my-biz/SKILL.md) coordinates [nine specialist skills](skills). Buyer research informs the offer. Time measured during the pilot feeds back into costs and pricing.

<picture>
  <source media="(max-width: 680px)" srcset="docs/first-workshop-mobile.png">
  <img src="docs/first-workshop.png" alt="Nine specialties cover opportunity discovery, research, strategy, sales, operations, finance, challenge, customer validation and field testing.">
</picture>

| Skill | Responsibility |
| --- | --- |
| [Discovery](skills/bmb-discovery/SKILL.md) | Identify customer value in existing skills and resources. |
| [Market research](skills/bmb-research/SKILL.md) | Check real companies, competitors, prices and alternatives. |
| [Strategy](skills/bmb-strategy/SKILL.md) | Diagnose the business, choose where to compete and prioritize investment. |
| [Sales](skills/bmb-offer/SKILL.md) | Identify the buyer and design the offer, price and channel. |
| [Operations](skills/bmb-operations/SKILL.md) | Map fulfillment, staffing and delivery capacity. |
| [Finance](skills/bmb-finance/SKILL.md) | Estimate margins, break-even points and cash recovery. |
| [Challenge](skills/bmb-challenge/SKILL.md) | Find the key assumption that could invalidate the plan. |
| [Customer validation](skills/bmb-validation/SKILL.md) | Design a small test of willingness to pay. |
| [Field testing](skills/bmb-experiment/SKILL.md) | Prepare a pilot and use actual results to improve delivery. |

Use a guided workshop to narrow your choices or compare competing recommendations. By default, one host agent follows the relevant specialist instructions in sequence. You can also invoke a skill directly with `$bmb-strategy` or `$bmb-experiment`.

You control outreach, orders, field work and investment decisions. Keep private projects outside public repositories. Your host’s data policies and charges apply to AI sessions and web searches.

[Implementation](skills/build-my-biz/scripts) · [Tests](tests/check.mjs) · [ApplePark Lab](https://github.com/appleparklab) · [MIT](LICENSE)
