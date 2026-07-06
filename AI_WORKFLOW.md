# AI Integration & Workflows

TaskMind AI leverages LLM capabilities to automate planning and priority coordination. This document details the infrastructure, retry engines, prompts, and processing workflows.

---

## 🔌 OpenRouter Integration

The AI engine connects to OpenRouter to query the **Qwen** instruction model family (`qwen/qwen-2.5-72b-instruct`).

### 1. Reusable Client Wrapper
Defined in `backend/app/services/ai/provider.py`, the `OpenRouterClient` features:
* **Mock Mode Fallback**: Automatically activates if `OPENROUTER_API_KEY` is missing or placeholder, returning pre-formatted simulations to enable local development without live LLM costs.
* **Network Timeout Protection**: 30-second execution caps using `httpx`.
* **Robust Resilience (Retries)**: 3-attempt exponential backoff retry loop on transient errors (timeouts or rate limits).

---

## 🗃️ Centralized Prompt Registry

Prompts are versioned and stored inside `backend/app/services/ai/prompts.py`. This decouples text templates from code services.

* **`task_breakdown` (v1)**: Directs the LLM to output a JSON array of subtask strings.
* **`priority_recommendation` (v2)**: Feeds task metrics (status, description, priority, due date) and requests a JSON object specifying priority rank and reason.
* **`daily_plan` (v1)**: Combines analytics totals (total counts, completion rates) and task statuses to create a structured list of schedule blocks.

---

## 🔄 Core AI Workflows

### 1. AI Task Breakdown Workflow
```
[User Click] -> [POST /breakdown] -> [Fetch Task Description]
                     |
                     v
   [Clean JSON Parser/Fallback Regex] <- [Request Qwen Completion]
                     |
                     v
  [Upsert JSONB task_breakdowns] -> [Return Subtasks Array]
```

### 2. AI Priority Advisory Workflow
* **Input**: Current priority, due date, completion status, and task description.
* **LLM Directive**: Output a recommended rank (`low`, `medium`, or `high`) and a reason.
* **Robust Parsing**:
  * Attempts structured JSON extraction (`json.loads`).
  * If parsing fails, executes a regex key-value extraction scanner looking for `priority:` and `reason:` parameters.
  * Caches results in the `task_priorities` table.
  * Allows the user to click "Apply" to save the recommendation directly to the main `tasks` table.

### 3. AI Daily Planner Workflow
* **Data Compilation**: Fetches user tasks, active breakdown subtasks, cached priority reasoning, and dashboard statistics in a single pass.
* **Context Assembly**: Generates a detailed breakdown of current workloads.
* **Formatting Constraint**: Instructs the LLM to schedule a realistic day, outputting structured objects containing `time_block`, `task`, and `reason`.
* **Caching**: Stores/overwrites today's plan in the `daily_plans` table using upsert configurations.
