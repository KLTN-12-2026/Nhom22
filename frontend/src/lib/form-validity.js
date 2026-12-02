export function firstInvalidMessage(form) {
  for (const element of form.elements) {
    if (!element.willValidate || element.validity.valid) continue;
    const label = element.id ? form.querySelector(`label[for="${element.id}"]`)?.textContent?.trim() : '';
    const { validity } = element;
    let message = 'Giá trị chưa hợp lệ.';
    if (validity.valueMissing) message = element.type === 'checkbox' ? 'Bạn cần đồng ý để tiếp tục.' : `Vui lòng điền ${label ? `“${label}”` : 'ô này'}.`;
    else if (validity.typeMismatch) message = 'Email chưa đúng định dạng.';
    else if (validity.patternMismatch || validity.tooShort) message = element.title || message;
    return { element, message };
  }
  return null;
}

export function fieldA11y(error, field) {
  const invalid = !!error?.fieldErrors?.some(item => item.field === field);
  return invalid ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {};
}
