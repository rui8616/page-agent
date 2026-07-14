// English translations (base/reference language)
const enUS = {
	ui: {
		panel: {
			ready: 'Ready',
			thinking: 'Thinking...',
			taskInput: 'Enter new task, describe steps in detail, press Enter to submit',
			userAnswerPrompt: 'Please answer the question above, press Enter to submit',
			taskTerminated: 'Task terminated',
			taskCompleted: 'Task completed',
			userAnswer: 'User answer: {{input}}',
			question: 'Question: {{question}}',
			waitingPlaceholder: 'Waiting for task to start...',
			stop: 'Stop',
			close: 'Close',
			expand: 'Expand history',
			collapse: 'Collapse history',
			step: 'Step {{number}}',
			voiceStart: 'Voice input',
			voiceStop: 'Stop listening',
			voiceListening: 'Listening...',
			voiceDenied: 'Microphone permission denied',
		},
		tools: {
			clicking: 'Clicking element [{{index}}]...',
			inputting: 'Inputting text to element [{{index}}]...',
			selecting: 'Selecting option "{{text}}"...',
			scrolling: 'Scrolling page...',
			waiting: 'Waiting {{seconds}} seconds...',
			askingUser: 'Asking user...',
			done: 'Task done',
			clicked: '🖱️ Clicked element [{{index}}]',
			inputted: '⌨️ Inputted text "{{text}}"',
			selected: '☑️ Selected option "{{text}}"',
			scrolled: '🛞 Page scrolled',
			waited: '⌛️ Wait completed',
			executing: 'Executing {{toolName}}...',
			resultSuccess: 'success',
			resultFailure: 'failed',
			resultError: 'error',
		},
		errors: {
			elementNotFound: 'No interactive element found at index {{index}}',
			taskRequired: 'Task description is required',
			executionFailed: 'Task execution failed',
			notInputElement: 'Element is not an input or textarea',
			notSelectElement: 'Element is not a select element',
			optionNotFound: 'Option "{{text}}" not found',
		},
	},
} as const

// Chinese translations (must match the structure of enUS)
const zhCN = {
	ui: {
		panel: {
			ready: '准备就绪',
			thinking: '正在思考...',
			taskInput: '输入新任务，详细描述步骤，回车提交',
			userAnswerPrompt: '请回答上面问题，回车提交',
			taskTerminated: '任务已终止',
			taskCompleted: '任务结束',
			userAnswer: '用户回答: {{input}}',
			question: '询问: {{question}}',
			waitingPlaceholder: '等待任务开始...',
			stop: '终止',
			close: '关闭',
			expand: '展开历史',
			collapse: '收起历史',
			step: '步骤 {{number}}',
			voiceStart: '语音输入',
			voiceStop: '停止录音',
			voiceListening: '正在聆听...',
			voiceDenied: '麦克风权限被拒绝',
		},
		tools: {
			clicking: '正在点击元素 [{{index}}]...',
			inputting: '正在输入文本到元素 [{{index}}]...',
			selecting: '正在选择选项 "{{text}}"...',
			scrolling: '正在滚动页面...',
			waiting: '等待 {{seconds}} 秒...',
			askingUser: '正在询问用户...',
			done: '结束任务',
			clicked: '🖱️ 已点击元素 [{{index}}]',
			inputted: '⌨️ 已输入文本 "{{text}}"',
			selected: '☑️ 已选择选项 "{{text}}"',
			scrolled: '🛞 页面滚动完成',
			waited: '⌛️ 等待完成',
			executing: '正在执行 {{toolName}}...',
			resultSuccess: '成功',
			resultFailure: '失败',
			resultError: '错误',
		},
		errors: {
			elementNotFound: '未找到索引为 {{index}} 的交互元素',
			taskRequired: '任务描述不能为空',
			executionFailed: '任务执行失败',
			notInputElement: '元素不是输入框或文本域',
			notSelectElement: '元素不是选择框',
			optionNotFound: '未找到选项 "{{text}}"',
		},
	},
} as const

// Japanese translations (must match the structure of enUS)
const jaJP = {
	ui: {
		panel: {
			ready: '準備完了',
			thinking: '思考中...',
			taskInput: '新しいタスクを入力し、手順を詳しく記述して Enter で送信',
			userAnswerPrompt: '上の質問に回答し、Enter で送信してください',
			taskTerminated: 'タスクが中断されました',
			taskCompleted: 'タスク完了',
			userAnswer: 'ユーザーの回答: {{input}}',
			question: '質問: {{question}}',
			waitingPlaceholder: 'タスクの開始を待っています...',
			stop: '停止',
			close: '閉じる',
			expand: '履歴を展開',
			collapse: '履歴を折りたたむ',
			step: 'ステップ {{number}}',
			voiceStart: '音声入力',
			voiceStop: '録音を停止',
			voiceListening: '聞き取り中...',
			voiceDenied: 'マイクの使用が許可されていません',
		},
		tools: {
			clicking: '要素 [{{index}}] をクリック中...',
			inputting: '要素 [{{index}}] にテキストを入力中...',
			selecting: 'オプション "{{text}}" を選択中...',
			scrolling: 'ページをスクロール中...',
			waiting: '{{seconds}} 秒待機中...',
			askingUser: 'ユーザーに質問中...',
			done: 'タスク終了',
			clicked: '🖱️ 要素 [{{index}}] をクリックしました',
			inputted: '⌨️ テキスト "{{text}}" を入力しました',
			selected: '☑️ オプション "{{text}}" を選択しました',
			scrolled: '🛞 ページをスクロールしました',
			waited: '⌛️ 待機完了',
			executing: '{{toolName}} を実行中...',
			resultSuccess: '成功',
			resultFailure: '失敗',
			resultError: 'エラー',
		},
		errors: {
			elementNotFound: 'インデックス {{index}} のインタラクティブ要素が見つかりません',
			taskRequired: 'タスクの説明を入力してください',
			executionFailed: 'タスクの実行に失敗しました',
			notInputElement: '要素は入力欄またはテキストエリアではありません',
			notSelectElement: '要素はセレクトボックスではありません',
			optionNotFound: 'オプション "{{text}}" が見つかりません',
		},
	},
} as const

// Type definitions generated from English base structure (but with string values)
type DeepStringify<T> = {
	[K in keyof T]: T[K] extends string ? string : T[K] extends object ? DeepStringify<T[K]> : T[K]
}

export type TranslationSchema = DeepStringify<typeof enUS>

// Utility type: Extract all nested paths from translation object
type NestedKeyOf<ObjectType extends object> = {
	[Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
		? `${Key}` | `${Key}.${NestedKeyOf<ObjectType[Key]>}`
		: `${Key}`
}[keyof ObjectType & (string | number)]

// Extract all possible key paths from translation structure
export type TranslationKey = NestedKeyOf<TranslationSchema>

// Parameterized translation types
export type TranslationParams = Record<string, string | number>

export const locales = {
	'en-US': enUS,
	'zh-CN': zhCN,
	'ja-JP': jaJP,
} as const

export type SupportedLanguage = keyof typeof locales
