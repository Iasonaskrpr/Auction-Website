import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import countries from 'i18n-iso-countries';

/* Register English locale for country validation */
countries.registerLocale(require('i18n-iso-countries/langs/en.json'));

/* Country validation constraint */
@ValidatorConstraint({ async: false })
export class IsCountryConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return false;

    let countryCode = value;

    return countries.isValid(countryCode);
  }

  defaultMessage() {
    return 'Country must be a valid ISO 3166-1 alpha-2 code';
  }
}

export function IsCountry(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsCountryConstraint,
    });
  };
}
