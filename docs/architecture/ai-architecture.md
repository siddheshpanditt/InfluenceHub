# AI & Creator Intelligence Architecture

InfluenceHub's AI layer is implemented in `backend/app/routers/influencers.py` and `backend/app/routers/ai.py`. Its core engineering principle is **grounded intelligence**: recommendations, risk assessments, and Copilot answers compute directly from persisted MongoDB documents and clearly separate verified dataset observations from estimates.

---

## 1. AI Influencer Recommendation Pipeline (`/api/influencers/recommend`)

```mermaid
flowchart LR
    Brief["Brand Campaign Brief<br/>(goals, budget_inr, platform_focus, country)"] --> Query["Fetch Creators from MongoDB"]
    Query --> Score["Multi-Factor Deterministic Scoring Engine"]
    Score --> Rank["Sort Descending by match_score"]
    Rank --> Out["Return Ranked Creators +<br/>expected_reach, estimated_cost_inr,<br/>risk_score, match_explanation, is_estimate: true"]
```

### Exact Scoring Weights (from `backend/app/routers/influencers.py`)
- **Content Relevance (`25%`)**: Niche keyword overlap between campaign prompt/goals and creator `niche`.
- **Engagement Score (`20%`)**: Normalized creator `engagement_rate`.
- **Audience Compatibility (`20%`)**: Audience quality & category alignment baseline.
- **Budget Compatibility (`13%`)**: Proximity of creator `estimated_cost_inr` against brand campaign `budget_inr`.
- **Location Match (`12%`)**: Region/city/country match against campaign targeting.
- **Platform Performance (`10%`)**: Direct match (`95.0`) if creator primary platform is in `platform_focus`, else `55.0`.

---

## 2. Evidence-Based Fraud & Authenticity Engine (`/api/ai/fraud-detect`)

```mermaid
flowchart TD
    In["Input: @username / creator name"] --> Lookup{"Found in MongoDB<br/>influencers collection?"}
    Lookup -- Yes --> Check1["Check Engagement-to-Follower Scale"]
    Check1 --> Check2["Compute Recent Post Engagement Variance (max/min spread)"]
    Check2 --> Score1["Blend authenticity_score + Risk Signals<br/>Confidence: 91% | Source: MongoDB Creator Intelligence"]
    Lookup -- No --> Unverified["Explicit Unverified Handle Warning<br/>No fabricated fake-follower accusation<br/>Confidence: Low | Prompt to connect official API"]
```

---

## 3. DB-Connected AI Copilot (`/api/ai/copilot`)

Rather than returning static hardcoded strings, `POST /api/ai/copilot` parses user intent (`find/discover`, `compare`, `best campaign / performance`, `budget / roi`, `generate / draft proposal`, or general summary) and:
1. Queries live MongoDB collections (`influencers`, `campaigns`, `invoices`) to ground every figure.
2. Returns structured payload cards (`creators`, `campaigns`, `roi_summary`, or `draft_proposal`) alongside natural-language reasoning.
3. For write actions (e.g., creating a campaign draft from a chat instruction), returns a `pending_confirmation` action object requiring explicit user confirmation via `confirm_action` before mutating MongoDB.

---

## 4. Content, Budget & Listening Modules (`/api/ai/*`)

- **Content & Hashtag Intelligence**: `/api/ai/content-generator`, `/api/ai/hashtag-generator`, `/api/ai/message-generator`.
- **ROI & Optimization**: `/api/ai/roi-calculator`, `/api/ai/audience-analyzer`, `/api/ai/competitor-analyzer`, `/api/ai/trend-analyzer`, `/api/ai/performance-optimizer`.
- **Social Listening**: `/api/ai/social-listening` (`GET`/`POST`) backed by the `social_listening` MongoDB collection.
- **Optional External LLM Extension**: Supports `OPENAI_API_KEY` environment configuration in `backend/app/config.py`; operates deterministically without external LLM keys so zero silent failures occur.
