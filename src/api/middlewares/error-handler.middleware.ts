import { ExpressErrorMiddlewareInterface, HttpError, Middleware } from 'routing-controllers';
import { Service } from 'typedi';

import { AppError } from '@/exceptions/app-error';
import { Logger } from '@/lib/logger';

import type { NextFunction, Request, Response } from 'express';
import { IResponseDto } from '../dto/response.dto.types';

/**
 * @description Global error handler. Catches all errors thrown from controllers/services.
 *  Only error formatting + logging + Sentry integration.
 */
@Service()
@Middleware({ type: 'after' })
export class ErrorHandlerMiddleware implements ExpressErrorMiddlewareInterface {
  private readonly log = new Logger(ErrorHandlerMiddleware.name);

  error(error: Error, _req: Request, res: Response, _next: NextFunction): void {
    // routing-controllers HttpError (e.g. from @Authorized() rejection)
    if (error instanceof HttpError) {
      const rawErrors = 'errors' in error ? (error as any).errors : [];

      const errors = this.formatErrors(rawErrors);
      this.log.error(`HttpError: ${JSON.stringify(error, null, 2)}`);
      res.status(error.httpCode).json({
        success: false,
        error: {
          status: error.httpCode,
          message: error.message,
          errors,
        },
      });
      return;
    }

    if (error instanceof AppError) {
      this.log.error(`AppError: ${JSON.stringify(error, null, 2)}`);
      const responseDto = this.toErrorResponseDto(error);
      res.status(error.statusCode).json(responseDto);
      return;
    }

    // Unexpected error - log full stack and return generic 500
    this.log.error(`Unhandled error: ${error.message}`, error);
    const responseDto = this.toErrorResponseDto(new AppError('Internal server error', 500));
    res.status(500).json(responseDto);
  }

  private formatErrors(errors: any): Record<string, string> {
    return errors.map((err: { property: string; constraints?: Record<string, string> }) => ({
      [err.property]: err.constraints ? Object.values(err.constraints).join(', ') : 'Invalid value',
    }));
  }

  private toErrorResponseDto(error: AppError): IResponseDto<null, AppError> {
    return { ok: false, data: null, error: error };
  }
}
