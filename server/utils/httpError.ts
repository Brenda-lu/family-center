/** 业务 HTTP 错误：code 为 400-499 的数字状态码，errorHandler 据此转成对应响应。 */
export class HttpError extends Error {
	constructor(
		public readonly code: number,
		message: string,
		public readonly data?: unknown
	) {
		super(message)
		this.name = 'HttpError'
	}
}

/** 判断任意抛出物是否为 mysql 风格的错误码字符串（如 ER_DUP_ENTRY） */
export function mysqlErrorCode(err: unknown): string | undefined {
	if (err instanceof Error) {
		const code = (err as NodeJS.ErrnoException).code
		if (typeof code === 'string') return code
	}
	return undefined
}
