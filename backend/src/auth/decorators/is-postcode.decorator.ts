import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import validator from 'validator';

/* Postal code validation */
export function IsValidPostCode(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'IsValidPostCode',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const country = (args.object as any).country;
          if (!country || !value) return false;

          /* Check if the country is supported and return it if it is*/
          return validator.isPostalCode(value, country.toUpperCase());
        },
        defaultMessage(args: ValidationArguments) {
          return `Invalid postal code for country ${(args.object as any).country}`;
        },
      },
    });
  };
}
