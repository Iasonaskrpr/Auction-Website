import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import countries from 'i18n-iso-countries';

countries.registerLocale(require('i18n-iso-countries/langs/en.json'));

@ValidatorConstraint({ async: false })
export class IsCountryConstraint implements ValidatorConstraintInterface {
  validate(countryCode: string) {
    if (!countryCode) return false;
    return countries.isValid(countryCode.toUpperCase());
  }

  defaultMessage() {
    return 'Country must be a valid ISO 3166-1 alpha-2 code';
  }
}

export function IsCountry(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsCountryConstraint,
    });
  };
}