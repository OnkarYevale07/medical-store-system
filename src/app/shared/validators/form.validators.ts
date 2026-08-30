import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom validators for MediStore forms.
 * All validators are factory functions returning ValidatorFn.
 */

/**
 * Validates Indian mobile numbers.
 * Accepts: 10 digits, optionally starting with +91 or 0
 */
export function phoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // Let required handle empty
    const cleaned = String(control.value).replace(/[\s\-\(\)]/g, '');
    const pattern = /^(\+91|91|0)?[6-9]\d{9}$/;
    return pattern.test(cleaned) ? null : { phone: 'Enter a valid 10-digit mobile number' };
  };
}

/**
 * Validates Indian GSTIN format.
 * Format: 2-digit state code + 10-digit PAN + 1Z + 1-digit checksum
 * Example: 27AAPFU0939F1ZV
 */
export function gstValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const pattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return pattern.test(control.value.toUpperCase())
      ? null
      : { gst: 'Enter a valid GSTIN (e.g., 27AAPFU0939F1ZV)' };
  };
}

/**
 * Validates that a number is positive (> 0).
 */
export function positiveNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = Number(control.value);
    if (control.value === null || control.value === '') return null;
    return val > 0 ? null : { positiveNumber: 'Value must be greater than 0' };
  };
}

/**
 * Validates that a number is non-negative (>= 0).
 */
export function nonNegativeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = Number(control.value);
    if (control.value === null || control.value === '') return null;
    return val >= 0 ? null : { nonNegative: 'Value cannot be negative' };
  };
}

/**
 * Validates that expiry date is in the future.
 */
export function futureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const date = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today ? null : { futureDate: 'Date must be today or in the future' };
  };
}

/**
 * Validates Indian PIN code (6 digits).
 */
export function pinCodeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return /^[1-9][0-9]{5}$/.test(String(control.value))
      ? null
      : { pinCode: 'Enter a valid 6-digit PIN code' };
  };
}

/**
 * Validates that a control's value matches another control's value.
 * For password confirmation fields.
 */
export function matchValidator(matchControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const parent = control.parent;
    if (!parent) return null;
    const matchControl = parent.get(matchControlName);
    return control.value === matchControl?.value ? null : { match: 'Values do not match' };
  };
}
