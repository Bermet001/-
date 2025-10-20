import React, { useState, useMemo } from "react";
import apiData from "../constants/index";

const LongDivision = () => {
  // Текущий шаг в процессе деления
  const [currentStep, setCurrentStep] = useState(0);
  
  // Достаем данные из API
  const { Steps, Numbers } = apiData.question;
  const [dividend, divisor] = Numbers.map(String);
  const dividendDigits = dividend.split(""); // делимое по цифрам
  const stepData = Steps[currentStep]; // данные текущего шага

  // Формируем массив цифр частного и строки вычислений
  const { quotientDigits, calculationRows } = useMemo(() => {
    const quotient = []; // цифры результата (частное)
    const rows = []; // строки с промежуточными вычислениями
    const isLastStep = currentStep === Steps.length - 1;

    // Проходим по всем шагам до текущего
    for (let i = 0; i <= currentStep; i++) {
      const step = Steps[i];
      
      // Если шаг справа - это цифра частного
      if (step.Side === "right") {
        quotient.push(String(step.Sum));
      } 
      // Если слева - это вычисления
      else if (step.Side === "left") {
        const hint = step.Hint;
        
        // Умножение делителя
        if (hint.startsWith("Умножь")) {
          rows.push({ 
            type: "multiply", 
            value: String(step.Sum), 
            stepId: step.Id 
          });
        } 
        // Вычитание
        else if (hint.startsWith("Вычти из")) {
          rows.push({ 
            type: "subtract", 
            value: String(step.Sum), 
            stepId: step.Id 
          });
        } 
        // Опускание цифры вниз
        else if (hint.startsWith("Спусти")) {
          // Последний остаток показываем только на последнем шаге
          if (i === Steps.length - 1 && !isLastStep) {
            continue;
          }
          
          const lastIdx = rows.length - 1;
          // Заменяем последнюю строку на остаток
          if (lastIdx >= 0) {
            rows[lastIdx] = { 
              type: "remainder", 
              value: String(step.Sum), 
              stepId: step.Id 
            };
          } else {
            rows.push({ 
              type: "remainder", 
              value: String(step.Sum), 
              stepId: step.Id 
            });
          }
        }
      }
    }
    
    return { quotientDigits: quotient, calculationRows: rows };
  }, [currentStep, Steps]);

  // Определяем какая ячейка должна подсвечиваться
  const activeCell = useMemo(() => {
    if (!stepData) return null;
    
    // Если пишем цифру в частное
    if (stepData.Side === "right") {
      return { 
        type: "quotient", 
        index: quotientDigits.length 
      };
    }
    
    // Если делаем вычисления
    const hint = stepData.Hint;
    if (hint.startsWith("Умножь") || hint.startsWith("Вычти из") || hint.startsWith("Спусти")) {
      return { 
        type: "calculation", 
        stepId: stepData.Id 
      };
    }
    
    return null;
  }, [stepData, quotientDigits.length]);

  // Компонент одной ячейки с цифрой
  const Cell = ({ digit, isActive }) => (
    <div className={`ld-cell ${isActive ? "ld-cell-active" : ""}`}>
      {digit}
    </div>
  );

  return (
    <div className="ld-container">
      {/* Заголовок */}
      <h1 className="ld-title">{apiData.questionText}</h1>
      <p className="ld-level">Уровень сложности: {apiData.level}</p>

      {/* Сетка с делением в столбик */}
      <div className="ld-grid-wrapper">
        <div className="ld-grid">
          
          {/* Левая часть: делимое и вычисления */}
          <div className="ld-left-section">
            {/* Строка с делимым */}
            <div className="ld-dividend-row">
              {dividendDigits.map((digit, i) => (
                <Cell key={`dividend-${i}`} digit={digit} isActive={false} />
              ))}
            </div>

            {/* Горизонтальная линия под делимым */}
            <div className="ld-separator" style={{ width: `${dividendDigits.length * 45}px` }} />

            {/* Строки с промежуточными вычислениями */}
            {calculationRows.map((row) => {
              const digits = row.value.split("");
              const isRowActive = activeCell?.type === "calculation" && activeCell?.stepId === row.stepId;
              
              return (
                <React.Fragment key={`calc-row-${row.stepId}`}>
                  {/* Строка с цифрами */}
                  <div className="ld-calc-row">
                    {digits.map((digit, i) => (
                      <Cell key={`digit-${row.stepId}-${i}`} digit={digit} isActive={isRowActive} />
                    ))}
                  </div>
                  
                  {/* Линия под умножением */}
                  {row.type === "multiply" && (
                    <div className="ld-multiply-line" style={{ width: `${digits.length * 45}px` }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Правая часть: делитель и частное */}
          <div className="ld-right-section">
            {/* Делитель */}
            <div className="ld-divisor">
              <span>{divisor}</span>
            </div>

            {/* Линия под делителем */}
            <div className="ld-divisor-separator" />

            {/* Строка с частным (результат) */}
            <div className="ld-quotient-row">
              {Array(apiData.question.ResultDigitCount).fill(null).map((_, i) => (
                <Cell
                  key={`quotient-${i}`}
                  digit={quotientDigits[i] || ""}
                  isActive={activeCell?.type === "quotient" && activeCell?.index === i}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Подсказка что делать на этом шаге */}
      <div className="ld-hint-box">
        <p className="ld-hint-text">💡 {stepData.Hint}</p>
      </div>

      {/* Кнопки навигации */}
      <div className="ld-controls">
        <button
          onClick={() => setCurrentStep(prev => prev - 1)}
          disabled={currentStep === 0}
          className="ld-btn ld-btn-prev"
        >
          ◀ Назад
        </button>

        <div className="ld-step-counter">
          Шаг {currentStep + 1} из {Steps.length}
        </div>

        <button
          onClick={() => setCurrentStep(prev => prev + 1)}
          disabled={currentStep === Steps.length - 1}
          className="ld-btn ld-btn-next"
        >
          Далее ▶
        </button>
      </div>
    </div>
  );
};

export default LongDivision;