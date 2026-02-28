import Joi from 'joi';

export const databaseSchema = {
  DATABASE_URL: Joi.string().required(),
};
