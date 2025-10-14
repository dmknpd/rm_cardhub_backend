import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function MatchPassword(validationOptions?: ValidationOptions) {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: 'matchPassword',
      target: target.constructor,
      propertyName: propertyName,
      constraints: ['password'],
      options: validationOptions,
      validator: {
        validate(value: string, args: ValidationArguments) {
          return value === args.object['password'];
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must match password`;
        },
      },
    });
  };
}
