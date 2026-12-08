const STATUS_TEXT = {
  400: 'Bad Request',
  404: 'Not Found',
  405: 'Method Not Allowed',
  415: 'Unsupported Media Type',
  500: 'Internal Server Error',
};

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function sendError(res, status, message) {
  res.status(status).json({
    status,
    error: STATUS_TEXT[status] ?? 'Error',
    message,
  });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return sendError(res, err.status, err.message);
  }
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Файл завеликий: максимальний розмір фото 5 МБ.'
      : 'Фото потрібно передавати одним файлом у полі "photo".';
    return sendError(res, 400, message);
  }
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Тіло запиту містить некоректний JSON.');
  }
  console.error(err);
  sendError(res, 500, 'Внутрішня помилка сервера.');
}
export function methodNotAllowed(allowedMethods) {
  const allow = allowedMethods.join(', ');
  return (req, res) => {
    res.set('Allow', allow);
    sendError(res, 405, `Метод ${req.method} не підтримується для ${req.originalUrl}. Дозволено: ${allow}.`);
  };
}