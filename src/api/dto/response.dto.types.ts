import { AppError } from '@/exceptions/app-error';

export interface IResponseDto<T, E = AppError> {
  ok: boolean;
  data: T;
  error?: E;
}
