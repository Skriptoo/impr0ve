export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = new.target.name;
    this.status = status;
  }
}

export class EmailTakenError extends HttpError {
  constructor() {
    super(409, 'Email already registered');
  }
}

export class InvalidCredentialsError extends HttpError {
  constructor() {
    super(401, 'Invalid email or password');
  }
}

export class UnauthorizedError extends HttpError {
  constructor() {
    super(401, 'Unauthorized');
  }
}

export class AiUnavailableError extends HttpError {
  constructor() {
    super(503, 'AI service is temporarily unavailable, please try again shortly');
  }
}

export class AiRateLimitError extends HttpError {
  constructor() {
    super(429, 'AI rate limit reached, please try again shortly');
  }
}

export class QuestionNotFoundError extends HttpError {
  constructor() {
    super(404, 'Question not found');
  }
}

export class AiResponseError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AiResponseError';
  }
}
