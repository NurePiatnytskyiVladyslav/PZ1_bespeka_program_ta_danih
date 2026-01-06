// src/utils/cryptoLogic.js

/**
 * Цей файл містить чисту бізнес-логіку криптографічних перетворень.
 * Він відділений від React-компонентів, щоб показати модульність архітектури.
 */

// Алфавіт з методички (33 літери української абетки).
// Потужність алфавіту (n) = 33.
export const UKR_ALPHABET = "АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ".split("");

// --- 1. ШИФР ЦЕЗАРЯ (Завдання 1) ---
// Реалізація математичної моделі: y = (x + k) mod n [cite: 367]
export const caesarCipher = (text, shift, decrypt = false) => {
  const n = UKR_ALPHABET.length; // Потужність алфавіту (33)
  const k = parseInt(shift) || 0; // Ключ зсуву
  
  return text.toUpperCase().split("").map(char => {
    const idx = UKR_ALPHABET.indexOf(char);
    
    // Якщо символу немає в алфавіті (пробіл, цифра, знак), залишаємо як є
    if (idx === -1) return char; 
    
    let newIdx;
    if (decrypt) {
      // Формула дешифрування: x = (y - k) mod n
      // Додаємо +n перед взяттям залишку, щоб уникнути від'ємних чисел в JS
      newIdx = (idx - k) % n;
      if (newIdx < 0) newIdx += n;
    } else {
      // Формула шифрування: y = (x + k) mod n [cite: 367]
      newIdx = (idx + k) % n;
    }
    
    return UKR_ALPHABET[newIdx];
  }).join("");
};

// --- 2. ШИФР ВІЖЕНЕРА (Завдання 2 та 3) ---
// Поліалфавітний шифр. Використовує ключове слово.
export const vigenereCipher = (text, key, decrypt = false) => {
  const n = UKR_ALPHABET.length;
  let result = "";
  let keyIndex = 0; // Індекс для циклічного проходження по ключу
  
  // Очищаємо ключ від сміття, залишаємо тільки літери
  const cleanKey = key.toUpperCase().replace(/[^А-ЯҐЄІЇ]/g, "");

  if (!cleanKey) return text;

  for (let char of text.toUpperCase()) {
    const textIdx = UKR_ALPHABET.indexOf(char);
    
    // Пропускаємо символи, яких немає в алфавіті
    if (textIdx === -1) {
      result += char;
      continue;
    }

    // Беремо поточну літеру ключа (циклічно)
    const keyChar = cleanKey[keyIndex % cleanKey.length];
    const keyIdx = UKR_ALPHABET.indexOf(keyChar);

    let newIdx;
    if (decrypt) {
      // Зворотна операція (віднімання ключа)
      newIdx = (textIdx - keyIdx + n) % n;
    } else {
      // Пряма операція (додавання ключа по квадрату Віженера)
      // Це відповідає перетину стовпця (текст) і рядка (ключ) [cite: 403]
      newIdx = (textIdx + keyIdx) % n;
    }

    result += UKR_ALPHABET[newIdx];
    
    // Зсуваємо індекс ключа тільки якщо ми зашифрували символ
    keyIndex++;
  }
  return result;
};

// --- 3. ОДНОРАЗОВИЙ БЛОКНОТ (Straddling Checkerboard) ---
// Завдання 4 та 5

// Таблиця стиснення (Straddling Checkerboard) згідно з методичкою.
// Найчастіші літери (А, И, Т, Е, С, Н, О) кодуються однією цифрою[cite: 441].
// Інші літери кодуються двома цифрами через префікси 8, 9, 0.
const CHECKERBOARD = {
  // 1-й рядок (найчастіші) -> 1 цифра
  'А': '1', 'И': '2', 'Т': '3', 'Е': '4', 'С': '5', 'Н': '6', 'О': '7',
  
  // Префікс 8 -> 2 цифри
  'Б': '81', 'В': '82', 'Г': '83', 'Ґ': '84', 'Д': '85', 'Є': '86', 'Ж': '87', 'З': '88', 'І': '89', 'Ї': '80',
  
  // Префікс 9 -> 2 цифри
  'Й': '91', 'К': '92', 'Л': '93', 'М': '94', 'П': '95', 'Р': '96', 'У': '97', 'Ф': '98', 'Х': '99', 'Ц': '90',
  
  // Префікс 0 -> 2 цифри
  'Ч': '01', 'Ш': '02', 'Щ': '03', 'Ь': '04', 'Ю': '05', 'Я': '06', 
  ' ': '07', // Пробіл згідно таблиці [cite: 488]
  '.': '08', ',': '09'
};

// Створюємо зворотну таблицю (Цифри -> Літери) для розшифровки
const REVERSE_CHECKERBOARD = Object.fromEntries(
  Object.entries(CHECKERBOARD).map(([k, v]) => [v, k])
);

// Перетворення тексту в цифри (Крок 1 алгоритму)
export const textToDigits = (text) => {
  return text.toUpperCase().split("").map(char => {
    // Якщо символ є в таблиці, замінюємо на код, інакше ігноруємо
    return CHECKERBOARD[char] || ""; 
  }).join("");
};

// Перетворення цифр в текст (Зворотний крок)
export const digitsToText = (digitsString) => {
  let result = "";
  let i = 0;
  while (i < digitsString.length) {
    // Алгоритм розбору таблиці стиснення:
    // 1. Дивимось на поточну цифру.
    let code = digitsString[i];
    
    // 2. Якщо це код з 1-го рядка (1..7), то це одна літера.
    if (REVERSE_CHECKERBOARD[code]) {
      result += REVERSE_CHECKERBOARD[code];
      i++;
    } else {
      // 3. Якщо ні (це 8, 9 або 0), беремо 2 цифри (префікс + стовпець).
      code = digitsString.slice(i, i + 2);
      if (REVERSE_CHECKERBOARD[code]) {
        result += REVERSE_CHECKERBOARD[code];
        i += 2;
      } else {
        // Захист від некоректних даних
        i++;
      }
    }
  }
  return result;
};

// Виконання гаммування (додавання/віднімання) по модулю 10
export const otpProcess = (digitText, digitKey, decrypt = false) => {
  // Якщо ключ коротший за текст, повторюємо його (для навчальних цілей) [cite: 492]
  // У реальному OTP ключ має дорівнювати довжині повідомлення.
  const cleanKey = digitKey.padEnd(digitText.length, digitKey); 
  
  let result = "";
  for (let i = 0; i < digitText.length; i++) {
    const t = parseInt(digitText[i]);
    const k = parseInt(cleanKey[i]);
    
    if (isNaN(t) || isNaN(k)) continue;

    let resDigit;
    if (decrypt) {
      // ДЕШИФРУВАННЯ: (Текст - Ключ) mod 10 [cite: 732]
      // Якщо результат від'ємний, додаємо 10 (математична особливість)
      resDigit = (t - k);
      if (resDigit < 0) resDigit += 10;
    } else {
      // ШИФРУВАННЯ: (Текст + Ключ) mod 10 [cite: 494]
      // Використовується таблиця додавання (циркулянт)
      resDigit = (t + k) % 10;
    }
    result += resDigit.toString();
  }
  return result;
};