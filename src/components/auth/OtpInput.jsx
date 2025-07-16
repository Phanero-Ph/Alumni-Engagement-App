import React, { useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';

const OtpInput = ({ length = 6, value, onChange }) => {
  const inputRefs = useRef([]);

  const handleInputChange = (e, index) => {
    const target = e.target;
    let newOtp = value.split('');
    newOtp[index] = target.value.slice(-1);
    const finalOtp = newOtp.join('');
    
    onChange(finalOtp);

    if (target.value && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, length);
    onChange(pasteData);
  };
  
  const inputs = useMemo(() => Array(length).fill(0).map((_, i) => {
    return (
      <motion.div key={i} whileTap={{ scale: 0.95 }}>
        <input
          ref={(el) => (inputRefs.current[i] = el)}
          type="text"
          maxLength="1"
          pattern="[0-9]"
          inputMode="numeric"
          value={value[i] || ''}
          onChange={(e) => handleInputChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={i === 0 ? handlePaste : undefined}
          className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl sm:text-3xl font-bold bg-slate-100 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 ease-in-out"
        />
      </motion.div>
    );
  }), [length, value, handleInputChange, handleKeyDown, handlePaste]);


  return (
    <div className="flex justify-center items-center gap-2 sm:gap-4">
      {inputs}
    </div>
  );
};

export default OtpInput;