export const validateSpace = /^\S*$/; // a string consisting only of non-whitespaces

export const validateUserName = userName => {
  const re = /^([a-zA-Z]+\s?)*$/; //NOSONAR
  return re.test(userName);
};

export const validateFirstName = (firstName) => {
  const re = /^[\p{L}'-]{2,50}$/u;
  return re.test(String(firstName).trim());
};

export const validateLastName = (name) => {
  const re = /^[\p{L}]+(?:[ '-][\p{L}]+)*$/u;
  return re.test(String(name).trim()) && name.length >= 2 && name.length <= 50;
};


// export const validatePhoneNumber = phoneNumber => {
//     const re = /^([4-9][0-9]{9})*$/; //NOSONAR
//     return re.test(phoneNumber);
// };
export const validatePhoneNumber = (code, phoneNumber) => {
  const cleaned = phoneNumber?.replace(/^0+/, '');

  switch (code) {
    case '+966': // Saudi Arabia
      return /^[5][0-9]{8}$/.test(cleaned) && cleaned.length === 9;

    case '+971': // UAE
      return /^[5][0-9]{8}$/.test(cleaned) && cleaned.length === 9;

    case '+33': // France
      return /^[67][0-9]{8}$/.test(cleaned) && cleaned.length === 9;

    case '+91': // India
      return /^[6-9][0-9]{9}$/.test(cleaned) && cleaned.length === 10;

    case '+49': // Germany
      return /^1[5-7][0-9]{7,8}$/.test(cleaned) && cleaned.length >= 9 && cleaned.length <= 11;

    case '+44': // UK
      return /^7[0-9]{9}$/.test(cleaned) && cleaned.length === 10;

    default:
      return cleaned?.length >= 6 && cleaned?.length <= 12;
  }
};

export const validatePin = pin => {
  const re = /^([1-9]{1}[0-9]{5}|[1-9]{1}[0-9]{3}\\s[0-9]{3})*$/; //NOSONAR
  return re.test(pin);
};


export const validateEmail = email => {
  const re =
    /^(([^<>()[\]\\.,;:!\s@\"]+(\.[^<>()[\]\\.,;:!\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/; //NOSONAR
  return re.test(String(email).toLowerCase());
};
export const validateSiren = siren => {
  const cleaned = String(siren).replace(/\s+/g, '');

  // Must be exactly 9 digits
  const re = /^\d{9}$/;
  if (!re.test(cleaned)) return false;

  // Luhn algorithm check
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let digit = parseInt(cleaned.charAt(i), 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
};

export const validateNationalIDOrIqama = id => {
  if (!id) return false;

  const cleaned = String(id).trim().replace(/[^a-zA-Z0-9]/g, '');

  // Saudi Iqama check: 10 digits, starts with 1 or 2
  if (/^[12]\d{9}$/.test(cleaned)) return true;

  // General National ID: 6–20 alphanumeric characters
  if (/^[A-Z0-9]{6,20}$/i.test(cleaned)) return true;

  return false;
};


export const validatePassword = password => {
  const re = /^(?=.{8,})(?=.*[a-z])(?=.*[A-Z])(?=.*[.@#$%^&+=]).*$/; //NOSONAR
  return re.test(password);
};


export const isTrimmed = s => {
  return !/(^\s)|(\s$)/.test(s); //NOSONAR
};

export const arrayValidator = productItems => {
  let isArray =
    productItems && Array.isArray(productItems) && productItems.length > 0;
  return isArray;
};

export const htmlparse = /(<[^>]+>)|(&amp;|&lt;|&gt;|&quot;|&apos;)/gi;



