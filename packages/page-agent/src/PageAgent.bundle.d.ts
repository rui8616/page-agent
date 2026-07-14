/**
 * Copyright (C) 2025 Alibaba Group Holding Limited
 * Copyright (C) 2026 SimonLuvRamen
 * All rights reserved.
 */
/**
 * Hand-maintained public API declaration for the self-contained bundle build
 * (vite.bundle.config.js / `npm run build:bundle`).
 *
 * unplugin-dts's bundleTypes step (@microsoft/api-extractor) cannot roll up
 * declarations across workspace-symlinked @page-agent/* packages, so this
 * file is authored by hand from the source in packages/core, packages/llms,
 * packages/page-controller and packages/ui, and copied verbatim to
 * dist/bundle/PageAgent.d.ts by the build:bundle script.
 *
 * When the public API of PageAgent.ts / core/types.ts / core/tools/index.ts /
 * llms/types.ts / page-controller/PageController.ts / ui/panel/Panel.ts
 * changes, update this file to match.
 */
import type * as z from 'zod/v4'

// ---------------------------------------------------------------------------
// @page-agent/llms — LLMConfig
// ---------------------------------------------------------------------------

export interface LLMConfig {
	baseURL: string
	model: string
	apiKey?: string

	/**
	 * @deprecated No longer a standard parameter; many models reject it outright.
	 * Use `transformRequestBody` to set it only for models you've verified.
	 */
	temperature?: number

	maxRetries?: number

	/**
	 * Transform the final request body before sending it to the provider.
	 * Use this to implement provider-specific request tweaks such as caching hints or custom flags.
	 *
	 * Return a new object, or mutate the input object and return undefined.
	 */
	transformRequestBody?: (
		requestBody: Record<string, unknown>
	) => Record<string, unknown> | undefined

	/**
	 * remove the tool_choice field from the request.
	 * @note fix "Invalid tool_choice type: 'object'" for some LLMs.
	 */
	disableNamedToolChoice?: boolean

	/**
	 * Custom fetch function for LLM API requests.
	 * Use this to customize headers, credentials, proxy, etc.
	 * The response should follow OpenAI API format.
	 */
	customFetch?: typeof globalThis.fetch
}

// ---------------------------------------------------------------------------
// @page-agent/core — types.ts
// ---------------------------------------------------------------------------

/** Supported UI languages */
export type SupportedLanguage = 'en-US' | 'zh-CN' | 'ja-JP'

export interface AgentConfig extends LLMConfig {
	language?: SupportedLanguage

	/** Maximum number of steps the agent can take per task. @default 40 */
	maxSteps?: number

	/**
	 * Custom tools to extend PageAgent capabilities.
	 * Override or remove internal tools by using the same name (set to `null` to remove).
	 */
	customTools?: Record<string, PageAgentTool | null>

	/** Instructions to guide the agent's behavior */
	instructions?: {
		/** Global system-level instructions, applied to all tasks */
		system?: string
		/**
		 * Dynamic page-level instructions callback, called before each step.
		 * @param url - Current page URL (window.location.href)
		 * @returns Instructions string, or undefined/null to skip
		 */
		getPageInstructions?: (url: string) => string | undefined | null
	}

	/** Called before each step execution. @experimental */
	onBeforeStep?: (agent: PageAgentCore, stepCount: number) => Promise<void> | void
	/** Called after each step execution. @experimental */
	onAfterStep?: (agent: PageAgentCore, history: HistoricalEvent[]) => Promise<void> | void
	/** Called before task execution starts. @experimental */
	onBeforeTask?: (agent: PageAgentCore) => Promise<void> | void
	/** Called after task execution completes (success or failure). @experimental */
	onAfterTask?: (agent: PageAgentCore, result: ExecutionResult) => Promise<void> | void
	/** Called when the agent is disposed. @experimental */
	onDispose?: (agent: PageAgentCore, reason?: string) => void

	/**
	 * @experimental Enable the experimental script execution tool.
	 * @note Can cause unpredictable side effects and may bypass data-masking mechanisms.
	 */
	experimentalScriptExecutionTool?: boolean

	/**
	 * @experimental Fetch /llms.txt from current site origin and include as context.
	 * @default false
	 */
	experimentalLlmsTxt?: boolean

	/**
	 * Transform page content before sending to LLM (e.g. mask sensitive data).
	 * @param content - Simplified page content that will be sent to LLM
	 */
	transformPageContent?: (content: string) => Promise<string> | string

	/**
	 * Completely override the default system prompt.
	 * @experimental Use with caution.
	 */
	customSystemPrompt?: string

	/** Delay between steps in seconds. @default 0.4 */
	stepDelay?: number
}

export interface AgentReflection {
	evaluation_previous_goal: string
	memory: string
	next_goal: string
}

export interface MacroToolInput extends Partial<AgentReflection> {
	action: Record<string, any>
}

export interface MacroToolResult {
	input: MacroToolInput
	output: string
}

export interface AgentStepEvent {
	type: 'step'
	stepIndex: number
	reflection: Partial<AgentReflection>
	action: {
		name: string
		input: any
		output: string
	}
	usage: {
		promptTokens: number
		completionTokens: number
		totalTokens: number
		cachedTokens?: number
		reasoningTokens?: number
	}
	/** Raw LLM response for debugging */
	rawResponse?: unknown
	/** Raw LLM request for debugging */
	rawRequest?: unknown
}

export interface ObservationEvent {
	type: 'observation'
	content: string
}

export interface UserTakeoverEvent {
	type: 'user_takeover'
}

export interface RetryEvent {
	type: 'retry'
	message: string
	attempt: number
	maxAttempts: number
}

export interface AgentErrorEvent {
	type: 'error'
	message: string
	rawResponse?: unknown
}

export type HistoricalEvent =
	AgentStepEvent | ObservationEvent | UserTakeoverEvent | RetryEvent | AgentErrorEvent

export type AgentStatus = 'idle' | 'running' | 'completed' | 'error' | 'stopped'

export type AgentActivity =
	| { type: 'thinking' }
	| { type: 'executing'; tool: string; input: unknown }
	| { type: 'executed'; tool: string; input: unknown; output: string; duration: number }
	| { type: 'retrying'; attempt: number; maxAttempts: number }
	| { type: 'error'; message: string }

export interface ExecutionResult {
	success: boolean
	data: string
	history: HistoricalEvent[]
}

// ---------------------------------------------------------------------------
// @page-agent/core — tools/index.ts
// ---------------------------------------------------------------------------

/** Per-invocation context passed to every tool execution. Tools MUST honor `signal`. */
export interface ToolContext {
	signal: AbortSignal
}

/** Internal tool definition that has access to PageAgentCore `this` context. */
export interface PageAgentTool<TParams = any> {
	description: string
	inputSchema: z.ZodType<TParams>
	execute: (this: PageAgentCore, args: TParams, ctx: ToolContext) => Promise<string>
}

export declare function tool<TParams>(options: PageAgentTool<TParams>): PageAgentTool<TParams>

// ---------------------------------------------------------------------------
// @page-agent/page-controller — PageController.ts / dom/index.ts (opaque)
// ---------------------------------------------------------------------------

export interface DomConfig {
	viewportExpansion?: number
	interactiveBlacklist?: (Element | (() => Element))[]
	interactiveWhitelist?: (Element | (() => Element))[]
	includeAttributes?: string[]
	highlightOpacity?: number
	highlightLabelOpacity?: number
	/**
	 * Preserve semantic landmark tags in dehydrated output even if not interactive.
	 * @note maybe confusing for LLM combining with page scrolling, use with caution
	 */
	keepSemanticTags?: boolean
}

export interface PageControllerConfig extends DomConfig {
	/** Enable visual mask overlay during operations (default: false) */
	enableMask?: boolean
}

/** Opaque — consumers interact with it only via PageAgent/PageAgentCore, never construct it directly. */
export declare class PageController extends EventTarget {
	private constructor()
}

// ---------------------------------------------------------------------------
// @page-agent/ui — panel/Panel.ts (opaque, consumers only read `agent.panel`)
// ---------------------------------------------------------------------------

export interface PanelConfig {
	language?: SupportedLanguage
	/** Whether to prompt for next task after task completion. @default true */
	promptForNextTask?: boolean
	/**
	 * Enable voice input (Web Speech API) in the panel.
	 * `true` uses the panel UI language for recognition;
	 * pass `{ lang: 'ja-JP' }` (any BCP-47 tag) to override.
	 * Silently disabled on unsupported browsers (e.g. Firefox).
	 * @default false
	 */
	voiceInput?: boolean | { lang?: string }
}

export declare class Panel {
	private constructor()
	readonly wrapper: HTMLElement
	show(): void
	hide(): void
	reset(): void
	expand(): void
	collapse(): void
	dispose(): void
}

// ---------------------------------------------------------------------------
// @page-agent/core — PageAgentCore.ts
// ---------------------------------------------------------------------------

export type PageAgentCoreConfig = AgentConfig & { pageController: PageController }

/**
 * AI agent for browser automation (re-act loop: observe → think → act).
 *
 * Events (via EventTarget):
 * - `statuschange` - Agent status transitions (idle → running → completed/error/stopped)
 * - `historychange` - History events updated (persistent, part of agent memory)
 * - `activity` - Real-time activity feedback (transient, for UI only; `CustomEvent<AgentActivity>`)
 * - `dispose` - Agent cleanup triggered
 */
export declare class PageAgentCore extends EventTarget {
	readonly id: string
	readonly config: PageAgentCoreConfig & { maxSteps: number }
	readonly tools: Map<string, PageAgentTool>
	/** PageController for DOM operations */
	readonly pageController: PageController

	task: string
	taskId: string
	/** History events */
	history: HistoricalEvent[]
	/** Whether this agent has been disposed */
	disposed: boolean

	/**
	 * Called when the agent needs to ask the user questions.
	 * If unset, the `ask_user` tool will be disabled.
	 * @example onAskUser: (q) => window.prompt(q) || ''
	 */
	onAskUser?: (question: string, options?: { signal: AbortSignal }) => Promise<string>

	constructor(config: PageAgentCoreConfig)

	/** Current agent status */
	get status(): AgentStatus
	/** Result of the most recent run, or `null` before the first run completes. */
	get lastResult(): ExecutionResult | null

	/**
	 * Push an observation message to the history event stream.
	 * @experimental @internal
	 */
	pushObservation(content: string): void

	/** Stop the current task and wait until the run has fully settled. */
	stop(): Promise<void>

	/**
	 * Execute a task. External errors (pre-checks/config/hooks) throw;
	 * agent errors are caught and added to history, returning a failed result.
	 */
	execute(task: string): Promise<ExecutionResult>

	dispose(): void
}

// ---------------------------------------------------------------------------
// page-agent — PageAgent.ts
// ---------------------------------------------------------------------------

export type PageAgentConfig = AgentConfig & PageControllerConfig & Omit<PanelConfig, 'language'>

export declare class PageAgent extends PageAgentCore {
	panel: Panel
	constructor(config: PageAgentConfig)
}
