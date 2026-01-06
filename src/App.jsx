import React, { useState } from 'react';
// Імпорт логіки шифрування з окремого файлу utils/cryptoLogic.js.
// Це дозволяє розділити візуальну частину (цей файл) та математичну логіку.
import { caesarCipher, vigenereCipher, textToDigits, digitsToText, otpProcess } from './utils/cryptoLogic';
import { Lock, Unlock, ArrowRightLeft, FileKey } from 'lucide-react';
import './App.css';

function App() {
  // Стан для перемикання між вкладками (Цезар / Віженер / Блокнот)
  const [activeTab, setActiveTab] = useState('caesar');

  return (
    <div className="container">
      <header className="app-header">
        <h1>🔐 ПЗ №1: Підстановочні Шифри</h1>
        <p>Криптографічний інструментарій (React + Vite)</p>
      </header>

      {/* Навігація між завданнями згідно методички */}
      <nav className="tabs">
        <button 
          className={activeTab === 'caesar' ? 'active' : ''} 
          onClick={() => setActiveTab('caesar')}
        >
          1. Шифр Цезаря (Завдання 1)
        </button>
        <button 
          className={activeTab === 'vigenere' ? 'active' : ''} 
          onClick={() => setActiveTab('vigenere')}
        >
          2. Шифр Віженера (Завдання 2-3)
        </button>
        <button 
          className={activeTab === 'otp' ? 'active' : ''} 
          onClick={() => setActiveTab('otp')}
        >
          3. Одноразовий Блокнот (Завдання 4-5)
        </button>
      </nav>

      <main className="content">
        {/* Умовний рендеринг компонентів залежно від обраної вкладки */}
        {activeTab === 'caesar' && <CaesarSection />}
        {activeTab === 'vigenere' && <VigenereSection />}
        {activeTab === 'otp' && <OtpSection />}
      </main>

      <footer className="footer">
        <p>Виконано для Варіанту №4</p>
      </footer>
    </div>
  );
}

// --- КОМПОНЕНТ 1: ШИФР ЦЕЗАРЯ (Завдання 1) ---
const CaesarSection = () => {
  const [input, setInput] = useState('');
  // Дефолтний зсув 19 для 4-го варіанту з Таблиці 1.1 методички.
  // Це демонструє, що ми підготувались до свого варіанту.
  const [shift, setShift] = useState(19); 
  const [output, setOutput] = useState('');

  // Обробник кнопок: decrypt=false (шифрування), decrypt=true (розшифрування)
  const handleProcess = (decrypt) => {
    // Викликаємо функцію, що реалізує формулу y = (x + k) mod n
    setOutput(caesarCipher(input, shift, decrypt));
  };

  return (
    <div className="cipher-box">
      <h2>Шифр Цезаря</h2>
      <p className="hint">Математична модель: <i>y = (x + k) mod n</i></p>
      
      <div className="control-group">
        <label>Вхідний текст:</label>
        <textarea 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Введіть текст для обробки..." 
        />
      </div>
      <div className="control-group">
        <label>Зсув (Ключ k):</label>
        <input 
          type="number" 
          value={shift} 
          onChange={(e) => setShift(Number(e.target.value))} 
        />
      </div>
      <div className="actions">
        <button className="btn encrypt" onClick={() => handleProcess(false)}>
          <Lock size={16} /> Шифрувати
        </button>
        <button className="btn decrypt" onClick={() => handleProcess(true)}>
          <Unlock size={16} /> Розшифрувати
        </button>
      </div>
      <div className="result-group">
        <label>Результат:</label>
        <div className="result-box">{output}</div>
      </div>
    </div>
  );
};

// --- КОМПОНЕНТ 2: ШИФР ВІЖЕНЕРА (Завдання 2 та 3) ---
const VigenereSection = () => {
  const [input, setInput] = useState('');
  const [key, setKey] = useState('');
  const [output, setOutput] = useState('');

  const handleProcess = (decrypt) => {
    // Шифр Віженера використовує ключове слово, яке повторюється.
    // Реалізація використовує квадрат Віженера (табулу ректа).
    setOutput(vigenereCipher(input, key, decrypt));
  };

  return (
    <div className="cipher-box">
      <h2>Шифр Віженера</h2>
      <p className="hint">Поліалфавітний шифр. Використовується для Завдань 2 і 3.</p>
      
      <div className="control-group">
        <label>Вхідний текст:</label>
        <textarea 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Текст..." 
        />
      </div>
      <div className="control-group">
        <label>Ключове слово:</label>
        <input 
          type="text" 
          value={key} 
          onChange={(e) => setKey(e.target.value)} 
          placeholder="Наприклад: KEY"
        />
      </div>
      <div className="actions">
        <button className="btn encrypt" onClick={() => handleProcess(false)}>
          <Lock size={16} /> Шифрувати
        </button>
        <button className="btn decrypt" onClick={() => handleProcess(true)}>
          <Unlock size={16} /> Розшифрувати
        </button>
      </div>
      <div className="result-group">
        <label>Результат:</label>
        <div className="result-box">{output}</div>
      </div>
    </div>
  );
};

// --- КОМПОНЕНТ 3: ОДНОРАЗОВИЙ БЛОКНОТ (Завдання 4 та 5) ---
const OtpSection = () => {
  // mode перемикає інтерфейс між розшифруванням (Завдання 4) та шифруванням (Завдання 5)
  const [mode, setMode] = useState('decrypt'); 
  const [inputText, setInputText] = useState(''); 
  const [keyText, setKeyText] = useState('два'); // Ключ "два" для варіанту 4 (Таблиця 1.4)
  
  // Проміжні стани для демонстрації роботи алгоритму (важливо для захисту!)
  const [digitText, setDigitText] = useState('');
  const [digitKey, setDigitKey] = useState('');
  const [digitResult, setDigitResult] = useState('');
  const [finalResult, setFinalResult] = useState('');

  const runOtp = () => {
    let dText = '';
    let dKey = '';

    // ЕТАП 1: Перетворення в цифри (Таблиця стиснення)
    if (mode === 'encrypt') {
      // Для Завдання 5: текст (букви) -> цифри
      dText = textToDigits(inputText);
      dKey = textToDigits(keyText); 
    } else {
      // Для Завдання 4: вхід вже є цифрами, просто чистимо від сміття
      dText = inputText.replace(/\D/g, ''); 
      // Ключ у завданні 4 подано словом ("два"), його треба перевести в цифри
      dKey = textToDigits(keyText); 
    }

    setDigitText(dText);
    setDigitKey(dKey);

    // ЕТАП 2: Математична операція (Гаммування по модулю 10)
    // decrypt=true -> віднімання по модулю 10 (Стовпчик - Рядок в циркулянті)
    // decrypt=false -> додавання по модулю 10
    const dRes = otpProcess(dText, dKey, mode === 'decrypt');
    setDigitResult(dRes);

    // ЕТАП 3: Фінальне перетворення
    if (mode === 'encrypt') {
      // Результат шифрування залишається цифрами
      setFinalResult(dRes); 
    } else {
      // Результат дешифрування переводимо назад у букви (Завдання 4)
      setFinalResult(digitsToText(dRes));
    }
  };

  return (
    <div className="cipher-box">
      <h2>Одноразовий Блокнот (Гаммування)</h2>
      <p className="hint">Використовує таблицю стиснення та додавання за модулем 10.</p>
      
      {/* Перемикач режимів для різних завдань */}
      <div className="mode-switch">
        <button 
          className={mode === 'decrypt' ? 'active-mode' : ''} 
          onClick={() => setMode('decrypt')}
        >
          <Unlock size={14}/> Розшифрувати (Завдання 4)
        </button>
        <button 
          className={mode === 'encrypt' ? 'active-mode' : ''} 
          onClick={() => setMode('encrypt')}
        >
          <Lock size={14}/> Шифрувати (Завдання 5)
        </button>
      </div>

      <div className="otp-grid">
        <div className="control-group">
          <label>{mode === 'encrypt' ? 'Текст (Літери):' : 'Шифротекст (Цифри):'}</label>
          <textarea 
            value={inputText} 
            onChange={(e) => setInputText(e.target.value)} 
            // Підказка з шифротекстом для 4 варіанту (з Таблиці 1.4)
            placeholder={mode === 'encrypt' ? "Ваш текст..." : "795078..."}
          />
        </div>

        <div className="control-group">
          <label>Ключ (Слово):</label>
          <input 
            type="text" 
            value={keyText} 
            onChange={(e) => setKeyText(e.target.value)} 
            placeholder="Напр: два"
          />
          <small>Ключ автоматично перетворюється в цифри за таблицею стиснення.</small>
        </div>
      </div>

      <button className="btn primary" onClick={runOtp} style={{width: '100%', marginTop: '10px'}}>
        <FileKey size={16} /> Виконати операцію
      </button>

      {/* Панель налагодження: показує викладачу, що ми розуміємо проміжні кроки */}
      <div className="debug-panel">
        <h3>Процес виконання:</h3>
        <p><strong>1. Текст у цифрах (T):</strong> {digitText || "..."}</p>
        <p><strong>2. Ключ у цифрах (K):</strong> {digitKey || "..."}</p>
        <p><strong>3. {mode === 'encrypt' ? '(T + K)' : '(T - K)'} mod 10:</strong> {digitResult || "..."}</p>
      </div>

      <div className="result-group highlight">
        <label>Фінальний Результат:</label>
        <div className="result-box large">{finalResult || "..."}</div>
      </div>
    </div>
  );
};

export default App;